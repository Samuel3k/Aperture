package fs

import java.io.File

/**
 * File loaded in memory and managed by Aperture session paired to an exising file in the file system.
 * @see VirtualFile for a file purely existing in memory (for tests or lightweight text-editor operations)
 */
open class ActiveFile(override val path: String, initContent: String?) : ApertureFile() {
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

    override fun insertText(position: Int, text: String) {
        super.insertText(position, text)
        dirty = true
    }

    override fun removeText(startOffset: Int, endOffset: Int) {
        super.removeText(startOffset, endOffset)
        dirty = true
    }

    override fun commit():String {
        if (dirty) file.writeText(content)
        dirty = false
        return content
    }
}
