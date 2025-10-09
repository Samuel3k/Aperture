package org.aperture.session

internal interface Request {
    val seq: Int
}

internal interface LSPRequest : Request {
    val lspVersion: Int
}

internal data class LSPDefinitionRequest(
    override val lspVersion: Int,
    override val seq: Int,
) : LSPRequest



/*
 *
 * FILE
 *
 */
internal interface FileRequest : Request {
    val path : String
}

internal data class AddInFile(
    override val path: String,
    override val seq: Int,
    val offest: Int,
    val content: String
) : FileRequest

internal data class RemoveFromFile(
    override val path: String,
    override val seq: Int,
    val startOffest: Int,
    val endOffset: Int
) : FileRequest

internal data class CreateFileRequest(
    override val path: String,
    override val seq: Int,
    val name: String
) : FileRequest

/*
 *
 * Responses
 *
 */
internal interface Response {
    val seq: Int
}

internal data class GenericResponse(
    override val seq: Int,
    val content: String
) : Response
