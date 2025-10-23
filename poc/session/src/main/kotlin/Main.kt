import fs.FileManager
import session.ApertureJson.json
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import io.ktor.server.websocket.*
import io.ktor.websocket.*
import kotlinx.coroutines.channels.consumeEach
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.launch
import session.ErrorResponse
import session.GenericResponse
import session.Request
import session.Response
import session.Session
import java.lang.Exception
import kotlin.time.Duration.Companion.seconds

fun main() {
    val messageResponseFlow = MutableSharedFlow<Response>()
    val sharedFlow = messageResponseFlow.asSharedFlow()
    val fileManager = FileManager()
    val authorisedClients = HashSet<Long>()
    val session = Session(fileManager, authorisedClients)

    val server = embeddedServer(Netty, port = 8080) {
        install(WebSockets) {
            // todo: collect config from toml.
            pingPeriod = 15.seconds
            timeout = 15.seconds
            maxFrameSize = Long.MAX_VALUE
            masking = false
        }

        routing {
            get("/") {
                call.respondText("pong")
            }

            webSocket("/session") {
                // send("You are connected to WebSocket!")

                val job = launch {
                    sharedFlow.collect { message ->
                        when (message) {
                            is GenericResponse -> send(json.encodeToString<GenericResponse>(message))
                            is ErrorResponse -> send(json.encodeToString<ErrorResponse>(message))
                        }
                    }
                }

                val savingJob = launch {
                    try {
                        while (true) {
                            delay(2.5.seconds)
                            session.fileManager.commitActiveFiles()
                        }
                    } catch (e: Exception) {}
                }

                runCatching {
                    incoming.consumeEach { frame ->
                        if (frame is Frame.Text) {
                            println("received ${frame.readText()}")
                            val request = json.decodeFromString<Request>(frame.readText())
                            val response = session.processRequest(request)
                            messageResponseFlow.emit(response)
                        }
                    }
                }.onFailure { exception ->
                    println("WebSocket exception: ${exception.localizedMessage}")
                }.also {
                    job.cancel()
                    savingJob.cancel()
                }
            }
        }
    }

    server.start(true)
}
