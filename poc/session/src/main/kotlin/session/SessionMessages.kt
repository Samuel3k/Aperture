package session

import fs.FileManager
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
internal sealed interface Request {}


@SerialName("lsp")
@Serializable
internal sealed interface LspRequest : Request {
    val seq: Int
    val isVirtualFile: Boolean
    val path: String
}

@SerialName("lsp.definition")
@Serializable
internal data class LspDefinitionRequest(
    override val seq: Int,
    override val isVirtualFile: Boolean = false,
    override val path: String,
    val line: Int,
    val character: Int
) : LspRequest

@SerialName("attach")
@Serializable
internal data class AttachRequest(
    val client_id: Long,
    val sat: Long,
) : Request

/*
 *
 * EXECUTE
 *
 *
 */
@SerialName("execute")
@Serializable
internal sealed interface ExecuteRequest : Request {
    val seq: Int
}

@SerialName("execute.command")
@Serializable
internal data class ExecuteCommandRequest(
    override val seq: Int,
    val command: String
) : ExecuteRequest

/*
 *
 * FILE
 *
 */
@SerialName("file")
@Serializable
internal sealed interface FileRequest : Request {
    val seq: Int
}

@SerialName("file.add")
@Serializable
internal data class AddInFileRequest(
    val path: String,
    override val seq: Int,
    val offset: Int,
    val content: String,
    val client_id: Long
) : FileRequest

@SerialName("file.remove")
@Serializable
internal data class RemoveFromFile(
    val path: String,
    override val seq: Int,
    val startOffset: Int,
    val endOffset: Int,
    val client_id: Long
) : FileRequest

@SerialName("file.create")
@Serializable
internal data class CreateFileRequest(
    override val seq: Int,
    val path: String,
    val initContent: String,
    val virtual: Boolean = false
) : FileRequest

@SerialName("file.create.dir")
@Serializable
internal data class CreateDirRequest(
    override val seq: Int,
    val path: String,
) : FileRequest

@SerialName("file.delete")
@Serializable
internal data class DeleteFileRequest(
    override val seq: Int,
    val path: String,
) : FileRequest

@SerialName("file.system.sync")
@Serializable
internal data class FSSync(
    override val seq: Int,
) : FileRequest

@SerialName("file.open")
@Serializable
internal data class OpenFileRequest(
    val path: String,
    override val seq: Int,
) : FileRequest

@SerialName("file.close")
@Serializable
internal data class CloseFileRequest(
    val path: String,
    override val seq: Int,
) : FileRequest

@SerialName("file.sync")
@Serializable
internal data class FileSyncRequest(
    val path: String,
    override val seq: Int,
): FileRequest

/*
 *
 * Responses
 *
 */

@Serializable
internal sealed interface Response {}

@SerialName("generic")
@Serializable
internal data class GenericResponse(
    val seq: Int,
    val content: String
) : Response

@SerialName("error")
@Serializable
internal data class ErrorResponse(
    val seq: Int,
    val code: String,
    val message: String
) : Response

@SerialName("terminal.out")
@Serializable
internal data class TerminalOutResponse(
    val content: String
) : Response

@SerialName("server.message")
@Serializable
internal data class ServerMessage(
    val message: String
) : Response

@SerialName("server.file_structure_update")
@Serializable
internal data class ServerFSUpdate(
    val fileSystemNode: FileManager.FileSystemNode
) : Response

@SerialName("file.update.append")
@Serializable
internal data class FileAppendUpdate(
    val seq: Int,
    val path: String,
    val content: String,
    val position: Int
) : Response

@SerialName("file.update.delete")
@Serializable
internal data class FileDeleteUpdate(
    val seq: Int,
    val path: String,
    val start: Int,
    val end: Int
) : Response
