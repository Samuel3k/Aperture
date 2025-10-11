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
            is AddInFileRequest -> with(request) {
                val activeFile = openedFiles[path] ?: return GenericResponse(seq, "File not found")
                activeFile.addOperation(ApertureFile.Insertion(offset, content))
                return GenericResponse(request.seq, "added $content at $offset")
            }
            is RemoveFromFile -> with(request) {
                val activeFile = openedFiles[path] ?: return GenericResponse(seq, "File not found")
                activeFile.addOperation(ApertureFile.Deletion(startOffset, endOffset))
                return GenericResponse(
                    request.seq,
                    "Text range [$startOffset, $endOffset] removed"
                )
            }
            is CreateFileRequest -> with(request) {
                println("creating file")
                val res = createFsFile(path, name)

                return if (res)
                    GenericResponse(seq, "File created")
                else
                    GenericResponse(seq, "File already exist")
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
        }
    }

    /**
     *
     */
    fun openFsFile(path: String): ActiveFile {
        if (path.startsWith(VIRT_PSEUDO_ROOT))
            throw IllegalArgumentException("Attempted to load an Aperture virtual file")

        if (openedFiles[path] == null)
            openedFiles[path] = ActiveFile.fromPath(path)

        return openedFiles[path]!! as ActiveFile
    }

    /**
     * Commits the [ApertureFile] and closes it. For [ActiveFile] this means writing the file to fs.
     * [VirtualFile]s are entirely removed and lost forever.
     */
    fun closeFile(path: String) {
        openedFiles[path]?.let {
            it.commit()
            openedFiles.remove(path)
        }
    }

    fun commitActiveFiles() {
        openedFiles.values.forEach { it.commit() }
    }

    /**
     * Created files will be immediately loaded in active files.
     */
    fun createFsFile(path: String, name: String): Boolean {
        val pathname = "$path/$name"
        val success = File(pathname).createNewFile()

        if (success) openFsFile(pathname)

        return success
    }

    /**
     * Virtual file that only lives in memory
     * @return the file itself for testing purposes
     */
    fun createVirtualFile(name: String, initContent: String? = null): VirtualFile {
        val virtedName = name.toVirtedPath()
        val current = openedFiles[virtedName]

        if (current != null) return current as? VirtualFile ?:
        // this should never happen
        throw IllegalStateException("File on path $VIRT_PSEUDO_ROOT/$name was not virtual file.")

        openedFiles[virtedName] = VirtualFile(name, initContent)

        return openedFiles[virtedName]!! as VirtualFile
    }
}
