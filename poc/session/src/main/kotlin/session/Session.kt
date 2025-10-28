package session

import fs.FileManager
import io.ktor.server.websocket.*
import io.ktor.websocket.Frame
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import lsp.JavaScriptLS
import lsp.LspPort
import plugin.Plugin
import terminal.TerminalChild
import java.util.*

internal class Session(
    val fileManager: FileManager,
    val authorisedClients: MutableSet<Long>
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val plugins = mutableListOf<Plugin>()
    private val supportedLSPs = mutableMapOf<String, LspPort>()
    val connections: MutableList<Connection> = Collections.synchronizedList(ArrayList())
    val terminalChild = TerminalChild(scope)

    init {
        supportedLSPs.run {
            // val jsls = JavaScriptLS(scope, fileManager)
            // set("js", jsls)
            // set("cjs", jsls)
            // set("mjs", jsls)
            // set("ts", jsls)
            // set("mts", jsls)
            // set("cts", jsls)
        }
        terminalChild.onOutput { line ->
            connections.forEach { connection ->
                if (!connection.session.isActive) return@forEach
                scope.launch {
                    connection.session.send(Frame.Text(ApertureJson.json.encodeToString(Response.serializer(), TerminalOutResponse(line))))
                }
            }
        }
    }

    suspend fun processRequest(request: Request, session: WebSocketServerSession): Response {
        println("processing request $request")
        when (request) {
            is FileRequest -> return fileManager.handle(request, connections)
            is ExecuteCommandRequest -> {
                println("EXECUTING COMMAND REQUEST")
                terminalChild.sendCommand(request.command)
                return GenericResponse(request.seq, "scheduled for execution")
            }
            is LspRequest -> {
                println("LSP REQUEST")
                val ext = request.path.substringAfterLast(".", "")
                return supportedLSPs[ext]?.handle(request) ?:
                    GenericResponse(request.seq, "Language not supported")
            }
            is AttachRequest -> {
                println("ATTACH REQUEST")
                val envSat: Long = System.getenv("SESSION_SAT").toLongOrNull() ?: 69L
                if (request.sat != envSat) {
                    return ErrorResponse(0, "UNAUTHORISED", "sat token mismatch")
                } else {
                    authorisedClients.add(request.client_id)
                    println("authorised client ${request.client_id}")
                    connections.add(Connection(session, request.client_id))
                    return GenericResponse(0, "authorised")
                }
            }
        }
    }

    fun stop() {
        fileManager.dispose()
    }
}
