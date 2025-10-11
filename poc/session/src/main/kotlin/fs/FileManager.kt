package fs

import session.AddInFileRequest
import session.CloseFileRequest
import session.CreateFileRequest
import session.FileRequest
import session.GenericResponse
import session.OpenFileRequest
import session.RemoveFromFile
import java.io.File

internal class FileManager {
    private val openedFiles = mutableMapOf<String, ApertureFile>()

    /**
     * Handle a File Request.
     */
    fun handle(request: FileRequest): GenericResponse {
        when (request) {
            is AddInFileRequest -> {
                val activeFile = openedFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.insertText(request.offset, request.content)
                return GenericResponse(request.seq, "added ${request.content} at ${request.offset}")
            }
            is RemoveFromFile -> {
                val activeFile = openedFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.removeText(request.startOffset, request.endOffset)
                return GenericResponse(
                    request.seq,
                    "Text range [${request.startOffset}, ${request.endOffset}] removed"
                )
            }
            is CreateFileRequest -> {
                println("creating file")
                val res = createFsFile(request.path, request.name)

                return if (res)
                    GenericResponse(request.seq, "File created")
                else
                    GenericResponse(request.seq, "File already exist")
            }
            is OpenFileRequest -> {
                println("opening file")
                openFsFile(request.path)
                return GenericResponse(request.seq, "File opened")
            }
            is CloseFileRequest -> {
                println("closing file")
                closeFile(request.path)
                return GenericResponse(request.seq, "File closed")
            }
        }
    }

    /**
     *
     */
    fun openFsFile(filePath: String): ActiveFile {
        if (filePath.startsWith("__VIRT__"))
            throw IllegalArgumentException("Attempted to load an Aperture virtual file")

        if (openedFiles[filePath] == null)
            openedFiles[filePath] = ActiveFile.fromPath(filePath)

        return openedFiles[filePath]!! as ActiveFile
    }

    /**
     * Commits the [ApertureFile] and closes it. For [ActiveFile] this means writing the file to fs.
     * [VirtualFile]s are entirely removed and lost forever.
     */
    fun closeFile(filePath: String) {
        openedFiles[filePath]?.let {
            it.commit()
            openedFiles.remove(filePath)
        }
    }

    fun commitActiveFiles() {
        openedFiles.values.forEach { it.commit() }
    }

    /**
     * Created files will be immediately loaded in active files.
     */
    fun createFsFile(filePath: String, name: String): Boolean {
        val pathname = "$filePath/$name"
        val success = File(pathname).createNewFile()

        if (success) openFsFile(pathname)

        return success
    }

    /**
     * Virtual file that only lives in memory
     * @return the file itself for testing purposes
     */
    fun createVirtualFile(name: String, initContent: String? = null): VirtualFile {
        val virtedName = "__VIRT__/$name"
        val current = openedFiles[virtedName]

        if (current != null) return current as? VirtualFile ?:
        // this should never happen
        throw IllegalStateException("File on path __VIRT__/$name was not virtual file.")

        openedFiles[virtedName] = VirtualFile(name, initContent)

        return openedFiles[virtedName]!! as VirtualFile
    }
}
