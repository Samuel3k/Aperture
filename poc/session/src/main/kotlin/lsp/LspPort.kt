package lsp

import fs.FileManager
import plugin.Plugin
import session.GenericResponse
import session.LspRequest

internal interface LspPort : Plugin {
    val fileManager: FileManager
    suspend fun handle (request: LspRequest): GenericResponse
}
