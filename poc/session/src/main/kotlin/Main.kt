import fs.FileManager
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import io.ktor.server.websocket.*
import io.ktor.websocket.*
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.supervisorScope
import session.ApertureJson.json
import session.ErrorResponse
import session.GenericResponse
import session.Request
import session.Response
import session.ServerFSUpdate
import session.TerminalOutResponse
import session.FileAppendUpdate
import session.FileDeleteUpdate
import session.ServerMessage
import session.Session
import java.io.File
import kotlin.time.Duration.Companion.seconds

internal const val BASE_FOLDER = "aperture-project"

fun main() {
    val messageResponseFlow = MutableSharedFlow<Response>()
    val sharedFlow = messageResponseFlow.asSharedFlow()
    val fileManager = FileManager()
    val authorisedClients = HashSet<Long>()
    val session = Session(fileManager, authorisedClients)

    val folder = File(BASE_FOLDER)

    println("folder check")
    if (!folder.exists()) if (folder.mkdirs()) println("created base folder") else println("failed")
    else println("already exists")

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

                supervisorScope {
                    val job = launch {
                        sharedFlow.collect { message ->
                            when (message) {
                                is GenericResponse -> send(json.encodeToString<GenericResponse>(message))
                                is ErrorResponse -> send(json.encodeToString<ErrorResponse>(message))
                                is ServerMessage -> send(json.encodeToString<ServerMessage>(message))
                                is ServerFSUpdate -> send(json.encodeToString<ServerFSUpdate>(message))
                                is TerminalOutResponse -> send(json.encodeToString<TerminalOutResponse>(message))
                                is FileAppendUpdate -> send(json.encodeToString<FileAppendUpdate>(message))
                                is FileDeleteUpdate -> send(json.encodeToString<FileDeleteUpdate>(message))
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

                    try {
                        for (frame in incoming) {
                            if (frame is Frame.Text) {
                                val request = json.decodeFromString<Request>(frame.readText())
                                val response = session.processRequest(request, this@webSocket)
                                messageResponseFlow.emit(response)
                            }
                        }
                    } catch (e: Exception) {
                        println("WebSocket exception: ${e.localizedMessage}")
                    } finally {
                        job.cancelAndJoin()
                        savingJob.cancelAndJoin()
                    }
                }
            }
        }
    }

    server.start(true)
}
