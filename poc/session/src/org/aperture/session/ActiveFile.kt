package org.aperture.session

import java.io.File

class ActiveFile(content: String) {

    var content = content
       private set

    companion object {
        fun fromPath(path: String): ActiveFile {
            val content = File(path).readText()

            return ActiveFile(content)
        }
    }

    fun insertText(position: Int, text: String) {
        content = content.substring(0, position) + text + content.substring(position, content.length)
    }

    fun removeTest(start: Int, end: Int) {
        content = content.substring(0, start) + content.substring(end, content.length)
    }
}
