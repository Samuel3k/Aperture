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
import session.Request
import session.Response
import session.Session
import java.io.File
import kotlin.time.Duration.Companion.seconds

internal const val BASE_FOLDER = "/home/runner/workspace"
internal const val NIX_CONFIG = "shell.nix"

fun main() {
    val nixShell = File("$BASE_FOLDER/$NIX_CONFIG")
    var nixConfig = System.getenv("APERTURE_NIX")?.toString() ?: ""

    if (nixConfig.startsWith("\"")) nixConfig = nixConfig.drop(1)
    if (nixConfig.endsWith("\"")) nixConfig = nixConfig.dropLast(1)
    println(nixConfig)

    if (nixConfig.isBlank()) {
        nixShell.writeText("let pkgs = import <nixpkgs> { };  libraries = with pkgs;[]; packages = with pkgs; [ ]; in pkgs.mkShell { buildInputs = packages; }")
    } else nixShell.writeText(nixConfig)

    println(nixConfig)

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

                println("SESSION ESTABLISHED")
                supervisorScope {
                    val job = launch {
                        sharedFlow.collect { message ->
                            send(json.encodeToString(Response.serializer(), message))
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
                                val string = frame.readText()
                                println("incoming frame with text: $string")
                                val request = json.decodeFromString<Request>(string)
                                val response = session.processRequest(request, this@webSocket)
                                messageResponseFlow.emit(response)
                            }
                        }
                    } catch (e: Exception) {
                        println("WebSocket exception: ${e.localizedMessage}")
                    } finally {
                        println("stopping the session")
                        job.cancelAndJoin()
                        savingJob.cancelAndJoin()
                    }
                }
            }
        }
    }

    server.start(true)
}
