package fs

import io.ktor.server.websocket.WebSocketServerSession
import io.ktor.websocket.Frame
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.serialization.json.Json
import session.*
import java.io.File

internal class FileManager(private val fileOpDelay: Long = 0) {
    private val openedFiles = mutableMapOf<String, ApertureFile>()

    /**
     * Handle a File Request.
     */
    suspend fun handle(request: FileRequest, connections: List<WebSocketServerSession>): GenericResponse {
        try {
            when (request) {
                is AddInFileRequest -> with(request) {
                    val activeFile = openedFiles[path] ?: return GenericResponse(seq, "File not found")
                    activeFile.addOperation(ApertureFile.Insertion(offset, content))
                    connections.forEach {
                        it.send(Frame.Text(ApertureJson.json.encodeToString(GenericResponse(-1, activeFile.content))))
                    }
                    return GenericResponse(request.seq, activeFile.content)
                }
                is RemoveFromFile -> with(request) {
                    val activeFile = openedFiles[path] ?: return GenericResponse(seq, "File not found")
                    activeFile.addOperation(ApertureFile.Deletion(startOffset, endOffset))
                    connections.forEach {
                        it.send(Frame.Text(ApertureJson.json.encodeToString(GenericResponse(-1, activeFile.content))))
                    }
                    return GenericResponse(
                        request.seq,
                        "Text range [$startOffset, $endOffset] removed"
                    )
                }
                is CreateFileRequest -> with(request) {
                    println("creating file")
                    if (virtual) {
                        createVirtualFile("$path/$name", initContent)
                        println("Virtual file created")
                        println("Existing files")
                        openedFiles.forEach {
                            println("${it.key}: ${it.value.path}")
                        }
                        return GenericResponse(seq, "Virtual file created")
                    }

                    val response = if (createFsFile(path, name)) "File created" else "File already exists"
                    println(response)
                    println("Existing files")
                    openedFiles.forEach {
                        println("${it.key}: ${it.value.path}")
                    }
                    return GenericResponse(seq, response)
                }
                is OpenFileRequest -> with(request) {
                    println("opening file")
                    openFsFile(path)
                    return GenericResponse(seq, "File opened")
                }
                is CloseFileRequest -> with(request) {
                    println("closing file")
                    closeFile(path)
                    return GenericResponse(seq, "File closed")
                }
                is FileSyncRequest -> with(request) {
                    println("reading file")
                    val fileInQuestion = openedFiles[request.path] ?: return GenericResponse(seq, "File not opened")
                    return GenericResponse(seq, fileInQuestion.content)
                }
            }
        } catch (e: Exception) {
            return GenericResponse(request.seq, "Something failed: ${e.localizedMessage}")
        }
    }

    fun readOpenedFile(path: String, isVirtualFile: Boolean = false): String? =
        if (isVirtualFile) openedFiles["$VIRT_PSEUDO_ROOT/$path"]?.content else openedFiles[path]?.content

    /**
     *
     */
    suspend fun openFsFile(path: String): ActiveFile {
        if (path.startsWith(VIRT_PSEUDO_ROOT))
            throw IllegalArgumentException("Attempted to load an Aperture virtual file")

        if (openedFiles[path] == null) {
            println("opening file")
            openedFiles[path] = ActiveFile.fromPath(path, fileOpDelay)
        }

        return openedFiles[path]!! as ActiveFile
    }

    /**
     * Commits the [ApertureFile] and closes it. For [ActiveFile] this means writing the file to fs.
     * [VirtualFile]s are entirely removed and lost forever.
     */
    suspend fun closeFile(path: String) {
        openedFiles[path]?.let {
            it.commit()
            openedFiles.remove(path)
            it.dispose()
        }
    }

    suspend fun commitActiveFiles() {
        openedFiles.values.forEach { it.commit() }
    }

    /**
     * Created files will be immediately loaded in active files.
     */
    suspend fun createFsFile(path: String, name: String, initContent: String? = null): Boolean {
        val pathname = "$path/$name"
        val file = File(pathname)
        val success = file.createNewFile()

        if (success) {
            openFsFile(pathname)
            if (initContent != null) file.writeText(initContent)
        }

        return success
    }

    /**
     * Virtual file that only lives in memory
     * @return the file itself for testing purposes
     */
    suspend fun createVirtualFile(name: String, initContent: String? = null): VirtualFile {
        val virtedName = name.toVirtedPath()
        val current = openedFiles[virtedName]

        if (current != null) return current as? VirtualFile ?:
        // this should never happen
        throw IllegalStateException("File on path $VIRT_PSEUDO_ROOT/$name was not virtual file.")

        val cs = CoroutineScope(Job() + currentCoroutineContext())
        val virtFile = VirtualFile(cs, name, initContent, fileOpDelay)

        openedFiles[virtedName] = virtFile

        return virtFile
    }

    fun dispose() {
        openedFiles.values.forEach {
            it.dispose()
        }
        openedFiles.clear()
    }
}
