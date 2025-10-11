package fs

/**
 * File managed by Aperture session.
 */
abstract class ApertureFile {
    abstract val path: String
    var content: String = ""
        protected set

    /**
     * Insert text at a position at the file
     * @throws IndexOutOfBoundsException if the file length < [position]
     */
    open fun insertText(position: Int, text: String) {
        content = content.substring(0, position) + text + content.substring(position, content.length)
    }

    /**
     * Deletes everything from [startOffset] to [endOffset]
     * @throws IllegalArgumentException if [startOffset] >= [endOffset]
     * @throws IndexOutOfBoundsException if file length < [startOffset] or [endOffset]
     */
    open fun removeText(startOffset: Int, endOffset: Int) {
        content = content.substring(0, startOffset) + content.substring(endOffset, content.length)
    }

    /**
     * Commit changes to the (virtual) file system.
     */
    abstract fun commit(): String
}
