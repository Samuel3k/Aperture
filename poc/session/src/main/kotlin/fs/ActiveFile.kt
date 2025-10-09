package fs

import java.io.File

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