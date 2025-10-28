package lsp

import BASE_FOLDER
import fs.FileManager
import fs.toRelPath
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.MissingFieldException
import session.ApertureJson
import session.GenericResponse
import session.LspDefinitionRequest
import session.LspRequest
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger


@OptIn(ExperimentalSerializationApi::class)
internal class JavaScriptLS(scope: CoroutineScope, override val fileManager: FileManager): LspPort {
    val lspProcess: Process = ProcessBuilder("npx", "typescript-language-server", "--stdio")
        .redirectErrorStream(true)
        .start()
    private val writer = OutputStreamWriter(lspProcess.outputStream)
    private val reader = InputStreamReader(lspProcess.inputStream)
    private val idGen: AtomicInteger = AtomicInteger(0)
    private val requests = ConcurrentHashMap<Int, CompletableDeferred<String>>()

    init {
        scope.launch {
            val buffered = BufferedReader(reader)
            while (true) {
                var contentLength = 0
                var line: String
                while (true) {
                    line = buffered.readLine() ?: return@launch
                    if (line.isEmpty()) break
                    if (line.startsWith("Content-Length:"))
                        contentLength = line.substringAfter(":").trim().toInt()
                }
                if (contentLength == 0) continue

                val body = CharArray(contentLength)
                buffered.read(body, 0, contentLength)
                val json = String(body)

                println("LSP JSON: $json")
                try {
                    val lspResponse = ApertureJson.json.decodeFromString<LspResponse>(json)
                    requests[lspResponse.id]?.complete(json)
                } catch (e: MissingFieldException) {
                    println("Ignoring LSP notification. Panic if this json has id and this is still printed: $json")
                } catch (e: Exception) {
                    println("Exception during parsing of lsp response or something: $e")
                }
            }
        }
        // language=json
        sendToWriter("""
        { 
          "jsonrpc": "2.0",
          "id": ${idGen.incrementAndGet()},
          "method": "initialize",
          "params": {
            "processId": null,
            "rootUri": "$BASE_FOLDER",
            "capabilities": {}
          }
        }
        """.trimIndent())
    }

    private fun sendToWriter(jsonString: String) {
        val msg = "Content-Length: ${jsonString.toByteArray().size}\r\n\r\n$jsonString"
        writer.write(msg)
        writer.flush()
        println("just sent $msg to writer")
    }

    private suspend fun request(method: String): String {
        val id = idGen.incrementAndGet()
        val deferred = CompletableDeferred<String>()
        requests[id] = deferred

        val json = """
            {
              "jsonrpc": "2.0",
              "id": $id,
              $method
            }
        """.trimIndent()

        sendToWriter(json)

        return deferred.await()
    }

    override suspend fun handle(request: LspRequest): GenericResponse = when (request) {
        is LspDefinitionRequest -> with(request) {
            println("LSP DEFINITION REQUEST RECEIVED: $request")
            val path = toRelPath(request.path)

            // language=json
            sendToWriter("""
            {
              "jsonrpc": "2.0",
              "method": "textDocument/didOpen",
              "params": {
                "textDocument": {
                  "uri": "file://$path",
                  "languageId": "javascript",
                  "version": 1
                }
              }
            }
            """.trimIndent())

            // language=json
            val method = """
            "method": "textDocument/definition",
            "params": {
                "textDocument": { "uri": "file://$path" },
                "position": { "line": $line, "character": $character }
            }
            """.trimIndent()
            val resp = request(method)
            println("response received from lsp: $resp")

            return@with GenericResponse(request.seq, resp)
        }
    }
}
