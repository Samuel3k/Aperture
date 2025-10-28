package lsp

import BASE_FOLDER
import fs.FileManager
import fs.toRelPath
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.intellij.lang.annotations.Language
import session.GenericResponse
import session.LspDefinitionRequest
import session.LspRequest
import java.io.BufferedReader
import java.io.File
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import kotlin.time.Duration.Companion.milliseconds


internal class JavaScriptLS(scope: CoroutineScope, override val fileManager: FileManager): LspPort {
    val lspProcess: Process = ProcessBuilder("npx", "typescript-language-server", "--stdio")
        .redirectErrorStream(true)
        .start()
    private val writer = OutputStreamWriter(lspProcess.outputStream)
    private val reader = InputStreamReader(lspProcess.inputStream)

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
                // TODO: parse JSON and forward to user
            }
        }
        // language=json
        sendToWriter("""
        { 
          "jsonrpc": "2.0",
          "id": 1,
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
    }

    override suspend fun handle(request: LspRequest): GenericResponse = when (request) {
        is LspDefinitionRequest -> with(request) {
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
            sendToWriter("""
            {
              "jsonrpc": "2.0",
              "id": 3,
              "method": "textDocument/definition",
              "params": {
                "textDocument": { "uri": "file://$path" },
                "position": { "line": $line, "character": $character }
              }
            }
            """.trimIndent())
            return@with GenericResponse(1, "sent textDocument/definition")
        }
    }
}
