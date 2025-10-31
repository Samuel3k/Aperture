//! handle I/O with orchestrating server

use std::time::Duration;

use aperture_lib::DiscardResult;
use futures::SinkExt;
use futures::StreamExt;
use serde::de::DeserializeOwned;
use serde::Serialize;
use tokio::sync::mpsc;
use tokio::sync::watch;
use tokio::time::sleep;
use tokio::time::Instant;
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::Message;
use tracing::debug;
use tracing::error;
use tracing::info;
use tracing::warn;

use crate::core::connection;
use crate::core::connection::ConnectErrorMessage;

pub async fn socket_task<Outbound, Inbound>(
    settings: watch::Receiver<connection::Settings>,
    mut outbound_rx: mpsc::Receiver<Outbound>,
    inbound_tx: mpsc::Sender<Inbound>,
    shutdown_rx: watch::Receiver<bool>,
    should_run: watch::Receiver<bool>,
) where
    Outbound: Serialize,
    Inbound: DeserializeOwned + ConnectErrorMessage,
{
    let mut backoff = 1u64;
    'outer: loop {
        while !*should_run.borrow() {
            let _ = should_run.clone().changed().await; // wake on toggle to true
            if *shutdown_rx.borrow() {
                break;
            }
        }
        if *shutdown_rx.borrow() {
            info!("socket shutdown");
            break;
        }
        let current_url = settings.borrow().url.clone();
        if current_url.is_empty() {
            error!("socket signaled to connect on empty url");
            sleep(Duration::from_millis(2000)).await;
            continue 'outer;
        }
        debug!("connecting to {current_url:?}");
        let connect_attempt = connect_async(&current_url).await;
        let Ok((ws, _)) = connect_attempt else {
            // funky syntax to prevent additional nesting if using `match` instead
            let Err(e) = connect_attempt else {
                unreachable!()
            };
            error!("connect_async failed: {e:?}");
            inbound_tx
                .send(Inbound::connect_error(e.to_string()))
                .await
                .okay();
            sleep(Duration::from_secs(backoff.min(30))).await;
            backoff = (backoff * 2).min(30);
            // if the pattern match `Ok((ws,_))` failed,
            // that means `connect_async` returned `Err`.
            continue 'outer;
        };
        backoff = 1;
        let (mut sink, mut stream) = ws.split();

        // Reader
        let tx = inbound_tx.clone();
        let read = async move {
            'read: while let Some(msg) = stream.next().await {
                match msg {
                    Ok(Message::Text(t)) => {
                        match serde_json::from_str::<Inbound>(t.as_str()) {
                            Ok(msg) => tx.send(msg).await.okay(),
                            Err(e) => {
                                error!("failed to deserialize server message: {e:?}");
                                error!("original message:");
                                error!("{:?}", t.to_string());
                            }
                        }
                    }
                    Ok(Message::Binary(_)) => {
                        unimplemented!()
                    }
                    Ok(Message::Pong(_)) => {
                        // ignore
                    }
                    Ok(Message::Close(_)) => {
                        warn!("connection closed by server");
                        break 'read;
                    }
                    Err(e) => {
                        error!("error reading from server socket: {e:?}");
                        break 'read;
                    }
                    _ => { /* Message::Frame and Message::Ping can never be "received" */ }
                }
            }
        };

        // Writer
        let mut heartbeat = Duration::from_millis(settings.borrow().heartbeat);
        let shutdown_w = shutdown_rx.clone();
        let mut settings_w = settings.clone();
        #[rustfmt::skip] // rustfmt has trouble with the select! macro, dont remove this line
        let write = async {
            let idle = sleep(heartbeat);
            tokio::pin!(idle);

            'write: loop {
                tokio::select! {
                    Some(m) = outbound_rx.recv() => {
                        if *shutdown_w.borrow() {
                            sink.send(Message::Close(None)).await.okay();
                            break 'write;
                        }
                        let frame = serde_json::to_string(&m).unwrap();
                        if sink.send(Message::Text(frame.into())).await.is_err() {
                            break 'write;
                        }
                    }
                    // idle timer -> send heartbeat
                    _ = &mut idle => {
                        if sink.send(Message::Ping(Vec::new().into())).await.is_err() {
                            break 'write;
                        }
                        idle.as_mut().reset(Instant::now() + heartbeat );
                    }
                    set = settings_w.changed() => {
                        if set.is_err() {
                            break 'write; // sender dropped
                        }
                        // todo: make this shorter, and convince myself it won't panic
                        // when doing Instant arithmetic
                        let old_heartbeat: Duration = heartbeat;
                        heartbeat = Duration::from_millis(settings_w.borrow().heartbeat);
                        let deadline = idle.as_ref().deadline();
                        let new_deadline = deadline
                            .checked_add(heartbeat.checked_sub(old_heartbeat).unwrap_or(Duration::ZERO))
                            .or_else(||
                                    deadline.checked_sub(
                                        old_heartbeat.checked_sub(heartbeat)
                                            .unwrap_or(Duration::ZERO)))
                            .unwrap_or(deadline);

                        idle.as_mut().reset(new_deadline);
                        debug!("settings changed, heartbeat now {heartbeat:?}");
                    }
                }
            }
        };

        // disconnect
        let mut should_run_rx = should_run.clone();
        let disconnect = async {
            loop {
                // wait until someone sends a new value
                // Err => sender dropped
                if should_run_rx.changed().await.is_err() {
                    break;
                }
                // read the latest value
                if !*should_run_rx.borrow() {
                    break;
                }
            }
        };

        // if any of these finish, its because of `break 'inner`,
        // indicating an error occured and the connection is dead anyway,
        tokio::select! {
            _ = read => {},
            _ = write => {},
            _ = disconnect => {
                debug!("ignore next errors, disconnect was called for {current_url}");
            },
            // _ = shutdown_rx.changed() => {},
        }

        debug!("socket task(s) finished :<");
        // ...or that a shutdown was ordered by the frontend
        if *shutdown_rx.borrow() {
            debug!("socket task shutdown triggered");

            // in which case, close this task
            break 'outer;
        }

        // ...but if the connection just died,
        // wait for shutdown / close messages / resource free
        // and try to reconnect
        debug!("socket task: connection died, reconnecting");
        sleep(Duration::from_millis(300)).await;
    }
}
