package fs

import java.io.File

/**
 * File loaded in memory and managed by Aperture session paired to an exising file in the file system.
 * @see VirtualFile for a file purely existing in memory (for tests or lightweight text-editor operations)
 */
internal class ActiveFile(override val path: String, initContent: String?) : ApertureFile() {
    val file = File(this.path)

    var dirty = false
        private set

    init {
        content = initContent ?: ""
    }

    companion object {
        fun fromPath(path: String): ActiveFile {
            val content = File(path).readText()

            return ActiveFile(path, content)
        }
    }

    override fun addOperation(operation: FileOperation) {
        dirty = true
        super.addOperation(operation)
    }

    override fun commit():String {
        if (dirty) file.writeText(content)
        dirty = false
        return content
    }
}
