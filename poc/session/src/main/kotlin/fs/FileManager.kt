package fs

import session.AddInFileRequest
import session.CreateFileRequest
import session.FileRequest
import session.GenericResponse
import session.OpenFileRequest
import session.RemoveFromFile
import java.io.File

internal class FileManager {
    private val activeFiles = mutableMapOf<String, ApertureFile>()

    /**
     * Handle a File Request.
     */
    fun handle(request: FileRequest): GenericResponse {
        when (request) {
            is AddInFileRequest -> {
                val activeFile = activeFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.insertText(request.offset, request.content)
                return GenericResponse(request.seq, "ok")
            }
            is RemoveFromFile -> {
                val activeFile = activeFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.removeText(request.startOffset, request.endOffset)
                return GenericResponse(request.seq, "ok")
            }
            is CreateFileRequest -> {
                println("creating file")
                createFile(request.path, request.name)
                return GenericResponse(request.seq, "ok")
            }
            is OpenFileRequest -> {
                println("opening file")
                openReadFile(request.path)
                return GenericResponse(request.seq, "ok")
            }
        }
    }

    fun openReadFile(filePath: String): ApertureFile {
        if (activeFiles[filePath] == null) activeFiles[filePath] = ActiveFile.fromPath(filePath)

        return activeFiles[filePath]!!
    }

    fun commitActiveFiles() {
        activeFiles.values.forEach { it.commit() }
    }

    /**
     * Created files will be immediately loaded in active files
     */
    fun createFile(filePath: String, name: String): Boolean {
        val pathname = "$filePath/$name"
        val file = File(pathname)
        val success = file.createNewFile()

        if (success) {
            openReadFile(pathname)
        }

        return success
    }

    /**
     * Virtual file that only lives in memory
     * @return the file itself for testing purposes
     */
    fun createVirtualFile(name: String, initContent: String? = null): VirtualFile {
        val virtedName = "__VIRT__/$name"
        val current = activeFiles[virtedName]

        if (current != null) return current as? VirtualFile ?:
        // this should never happen
        throw IllegalStateException("File on path __VIRT__/$name was not virtual file.")

        activeFiles[virtedName] = VirtualFile(name, initContent)

        return activeFiles[virtedName]!! as VirtualFile
    }
}
