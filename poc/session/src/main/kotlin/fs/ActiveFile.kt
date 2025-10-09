package fs

import java.io.File

class ActiveFile(path: String, content: String) {
    val file = File(path)

    var dirty = false
        private set

    var content = content
       private set

    companion object {
        fun fromPath(path: String): ActiveFile {
            val content = File(path).readText()

            return ActiveFile(path, content)
        }
    }

    fun insertText(position: Int, text: String) {
        content = content.substring(0, position) + text + content.substring(position, content.length)
        dirty = true
    }

    fun removeTest(start: Int, end: Int) {
        content = content.substring(0, start) + content.substring(end, content.length)
        dirty = true
    }

    fun commit() {
        if (dirty) file.writeText(content)
        dirty = false
    }
}