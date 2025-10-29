package fs

import BASE_FOLDER
import io.ktor.server.websocket.*
import io.ktor.websocket.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.isActive
import kotlinx.serialization.Serializable
import session.*
import java.io.File

fun toRelPath(path: String): String {
    println("turning $path to rel path")
    val res = if (path.startsWith("/")) path else "$BASE_FOLDER/$path"
    println("res: $res")
    return res
}

internal class FileManager(private val fileOpDelay: Long = 0) {
    private val openedFiles = mutableMapOf<String, ApertureFile>()

    @Serializable
    internal data class FileSystemNode(
        val path: String,
        val type: String,
        val children: List<FileSystemNode> = emptyList()
    )

    private fun buildTree(root: File): FileSystemNode {
        if (root.name == "node_modules") return FileSystemNode(root.path, "directory", emptyList())
        val absPath = root.canonicalPath
        val nodeType = if (root.isDirectory) "directory" else "file"

        val childNodes = if (root.isDirectory) {
            root.listFiles()
                ?.sortedBy { it.path }
                ?.map { buildTree(it) }
                ?: emptyList()
        } else {
            emptyList()
        }

        return FileSystemNode(
            path = absPath,
            type = nodeType,
            children = childNodes
        )
    }


    /**
     * Handle a File Request.
     */
    suspend fun handle(request: FileRequest, connections: List<Connection>): Response {
         println("HANDLING FILE REQUEST $request")
        try {
            when (request) {
                is AddInFileRequest -> with(request) {
                    println("adding in file request offset: ${request.offset} content: ${request.content}")
                    val relPath = toRelPath(path)
                    val activeFile = openedFiles[relPath] ?: return GenericResponse(seq, "File not found")
                    activeFile.addOperation(ApertureFile.Insertion(offset, content))
                    connections.forEach {
                        if (it.clientId == request.client_id) return@forEach
                        if (!it.session.isActive) return@forEach
                        it.session.send(Frame.Text(ApertureJson.json.encodeToString(Response.serializer(), FileAppendUpdate(seq, relPath, content, offset))))
                    }
                    return GenericResponse(seq, "done")
                }
                is RemoveFromFile -> with(request) {
                    println("adding in file request start offset: ${request.startOffset} end offset: ${request.endOffset}")
                    val relPath = toRelPath(path)
                    val activeFile = openedFiles[relPath] ?: return GenericResponse(seq, "File not found")
                    activeFile.addOperation(ApertureFile.Deletion(startOffset, endOffset))
                    connections.forEach {
                        if (it.clientId == request.client_id) return@forEach
                        if (!it.session.isActive) return@forEach
                        it.session.send(Frame.Text(ApertureJson.json.encodeToString(Response.serializer(), FileDeleteUpdate(seq, relPath, startOffset, endOffset))))
                    }
                    return GenericResponse(seq, "done")
                }
                is CreateFileRequest -> with(request) {
                    println("creating file path: ${request.path}  init content: ${request.initContent}")
                    val relPath = toRelPath(path)
                    if (virtual) {
                        createVirtualFile(relPath, initContent)
                        println("Virtual file created")
                        println("Existing files")
                        openedFiles.forEach { println("${it.key}: ${it.value.path}") }
                        return GenericResponse(seq, "Virtual file created")
                    }

                    val response = if (createFsFile(relPath, initContent)) "File created" else "File already exists"

                    connections.forEach {
                        if (!it.session.isActive) return@forEach
                        it.session.send(ApertureJson.json.encodeToString(Response.serializer(), ServerFSUpdate(
                            buildTree(File(BASE_FOLDER))
                        )))
                    }

                    println(response)
                    println("Existing files")
                    openedFiles.forEach {
                        println("${it.key}: ${it.value.path}")
                    }
                    return GenericResponse(seq, response)
                }
                is CreateDirRequest -> with(request) {
                    println("creating directory path: ${request.path}")
                    val relPath = toRelPath(path)
                    val resp = if (createDir(relPath)) "successful creation" else "dir exists"

                    connections.forEach {
                        if (!it.session.isActive) return@forEach
                        it.session.send(ApertureJson.json.encodeToString(Response.serializer(), ServerFSUpdate(
                            buildTree(File(BASE_FOLDER))
                        )))
                    }

                    return GenericResponse(
                        request.seq,
                        resp
                    )
                }
                is DeleteFileRequest -> with(request) {
                    println("deleting file")
                    val relPath = toRelPath(path)
                    val resp = if (deleteFile(relPath)) "successful deletion" else "didn't work"

                    connections.forEach {
                        if (!it.session.isActive) return@forEach
                        it.session.send(ApertureJson.json.encodeToString(Response.serializer(), ServerFSUpdate(
                            buildTree(File(BASE_FOLDER))
                        )))
                    }

                    return GenericResponse(
                        request.seq,
                        resp
                    )
                }
                is OpenFileRequest -> with(request) {
                    println("opening file")
                    val relPath = toRelPath(path)
                    openFsFile(relPath)
                    return GenericResponse(seq, "File opened")
                }
                is CloseFileRequest -> with(request) {
                    println("closing file")
                    val relPath = toRelPath(path)
                    closeFile(relPath)
                    return GenericResponse(seq, "File closed")
                }
                is FileSyncRequest -> with(request) {
                    println("reading file")
                    val relPath = toRelPath(path)
                    val fileInQuestion = openedFiles[relPath] ?: return GenericResponse(seq, "File not opened")
                    return GenericResponse(seq, fileInQuestion.content)
                }
                is FSSync -> {
                    println("fs sync")
                    return ServerFSUpdate(
                        buildTree(File(BASE_FOLDER))
                    )
                }
            }
        } catch (e: Exception) {
            return GenericResponse(request.seq, "Something failed: ${e.localizedMessage}")
        }
    }

    private fun deleteFile(path: String): Boolean {
        // guess what will happen if path and name are blank and you dont do this check
        if (path.isBlank()) return false
        val file = File(path)

        if (!file.exists()) return false

        return if (file.isDirectory) file.deleteRecursively() else file.delete()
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
    suspend fun createFsFile(path: String, initContent: String? = null): Boolean {
        val file = File(path)
        val success = file.createNewFile()

        if (success) {
            if (initContent != null) file.writeText(initContent)
            openFsFile(path)
        }

        return success
    }

    fun createDir(path: String): Boolean {
        if (path.isBlank()) {
            println("tried to create empty dir")
            return false
        }
        val file = File(path)

        if (file.exists()) {
            println("cannot create dir: file exists")
            println(file)
            return false
        }

        val success = file.mkdirs()

        if (!success) println("dir does not actually exists but there was an error that is impossible to just print" +
                "because mkdirs returns just a boolean")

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
