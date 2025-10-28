package lsp

import kotlinx.serialization.Serializable

@Serializable
internal data class LspResponse(
    val jsonrpc: String,
    val id: Int,
)
