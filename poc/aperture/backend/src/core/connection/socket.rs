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
use tracing::warn;

use crate::core::connection;
use crate::core::connection::ConnectErrorMessage;

pub async fn socket_task<Outbound, Inbound>(
    settings: watch::Receiver<connection::Settings>,
    mut outbound_rx: mpsc::Receiver<Outbound>,
    inbound_tx: mpsc::Sender<Inbound>,
    mut shutdown_rx: watch::Receiver<bool>,
    should_run: watch::Receiver<bool>,
) where
    Outbound: Serialize,
    Inbound: DeserializeOwned + ConnectErrorMessage,
{
    let mut backoff = 1u64;
    'outer: loop {
        while !*should_run.borrow() {
            sleep(Duration::from_millis(500)).await;
        }
        if *shutdown_rx.borrow() {
            break;
        }
        let current_url = settings.borrow().url.clone();
        if current_url.is_empty() {
            error!("socket signaled to connect on empty url");
            sleep(Duration::from_millis(2000)).await;
            continue 'outer;
        }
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
        let shutdown_r = shutdown_rx.clone();
        let read = async move {
            'read: while let Some(msg) = stream.next().await {
                match msg {
                    Ok(Message::Text(t)) => {
                        match serde_json::from_str::<Inbound>(t.as_str()) {
                            Ok(msg) => tx.send(msg).await.okay(),
                            Err(e) => error!("failed to deserialize server message: {e:?}"),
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
                if *shutdown_r.borrow() {
                    break;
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
                        heartbeat = Duration::from_millis(settings_w.borrow().heartbeat);
                        debug!("settings changed, heartbeat now {heartbeat:?}");
                    }
                }
            }
        };

        // if any of these finish, its because of `break 'inner`,
        // indicating an error occured and the connection is dead anyway,
        tokio::select! {
          _ = read => {},
          _ = write => {},
          _ = shutdown_rx.changed() => {},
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
