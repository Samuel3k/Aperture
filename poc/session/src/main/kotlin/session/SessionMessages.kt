package session

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
internal sealed interface Request {}


@SerialName("lsp")
@Serializable
internal sealed interface LspRequest : Request {
    val seq: Int
    val language: String
    val isVirtualFile: Boolean
}

@SerialName("lsp.definition")
@Serializable
internal data class LspDefinitionRequest(
    override val seq: Int,
    override val language: String,
    override val isVirtualFile: Boolean,
    val varName: String,
    val path: String,
) : LspRequest

@SerialName("attach")
@Serializable
internal data class AttachRequest(
    val client_id: Long,
    val sat: Long,
) : Request


/*
 *
 * FILE
 *
 */
@SerialName("file")
@Serializable
internal sealed interface FileRequest : Request {
    val seq: Int
    val path : String
}

@SerialName("file.add")
@Serializable
internal data class AddInFileRequest(
    override val path: String,
    override val seq: Int,
    val offset: Int,
    val content: String
) : FileRequest

@SerialName("file.remove")
@Serializable
internal data class RemoveFromFile(
    override val path: String,
    override val seq: Int,
    val startOffset: Int,
    val endOffset: Int
) : FileRequest

@SerialName("file.create")
@Serializable
internal data class CreateFileRequest(
    override val seq: Int,
    override val path: String = "./",
    val name: String,
    val initContent: String,
    val virtual: Boolean = false
) : FileRequest

@SerialName("file.open")
@Serializable
internal data class OpenFileRequest(
    override val path: String,
    override val seq: Int,
) : FileRequest

@SerialName("file.close")
@Serializable
internal data class CloseFileRequest(
    override val path: String,
    override val seq: Int,
) : FileRequest

@SerialName("file.sync")
@Serializable
internal data class FileSyncRequest(
    override val path: String,
    override val seq: Int,
): FileRequest

/*
 *
 * Responses
 *
 */

@Serializable
internal sealed interface Response {
    val seq: Int
}

@SerialName("generic")
@Serializable
internal data class GenericResponse(
    override val seq: Int,
    val content: String
) : Response {
    val t = "generic"
}

@SerialName("error")
@Serializable
internal data class ErrorResponse(
    override val seq: Int,
    val code: String,
    val message: String
) : Response {
    val t = "error"
}
