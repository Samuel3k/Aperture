package fs

/**
 * File managed by Aperture session.
 */
internal abstract class ApertureFile {
    abstract val path: String
    var content: String = ""
        protected set

    /**
     * set of pseudo-atomic operations
     */
    protected val operations = ArrayDeque<FileOperation>()

    val hasPendingOperations: Boolean
        get() = operations.isNotEmpty()

    /**
     * Enqueues an operation if the operation is valid at the moment
     */
    open fun addOperation(operation: FileOperation) {
        operations.add(operation)
    }

    /**
     * Executes the next operation if it is not empty.
     * If the operation that is polled is not valid, it will be dropped
     */
    fun executeNextOperation() = operations.removeFirstOrNull()?.let {
        if (it.validFor(this)) it.execute(this)
    }

    /**
     * Commit changes to the (virtual) file system.
     */
    abstract fun commit(): String

    internal interface FileOperation {
        /**
         * @return the
         */
        fun execute(file: ApertureFile)
        fun updateOffset(newOffset: Int)
        fun validFor(file: ApertureFile): Boolean
    }

    /**
     * Insert text at a position at the file
     * @throws IndexOutOfBoundsException if the file length < [offset]
     */
    internal class Insertion(
        offset: Int,
        val text: String
    ): FileOperation {
        var offset = offset
            private set

        override fun execute(file: ApertureFile) {
            file.content = file.content.substring(0, offset) + text + file.content.substring(offset, file.content.length)
        }

        override fun updateOffset(newOffset: Int) {
            offset = newOffset
        }

        override fun validFor(file: ApertureFile): Boolean = offset >= 0 && offset <= file.content.length
    }

    /**
     * Deletes everything from [startOffset] to [endOffset]
     * @throws IllegalArgumentException if [startOffset] >= [endOffset]
     * @throws IndexOutOfBoundsException if file length < [startOffset] or [endOffset]
     */
    internal class Deletion(
        startOffset: Int,
        val endOffset: Int
    ): FileOperation {
        var startOffset = startOffset
            private set

        override fun execute(file: ApertureFile) {
            file.content =
                file.content.substring(0, startOffset) + file.content.substring(endOffset, file.content.length)
        }

        override fun updateOffset(newOffset: Int) {
            startOffset = newOffset
        }

        override fun validFor(file: ApertureFile): Boolean =
            startOffset in 0 ..< endOffset && endOffset < file.content.length
    }
}
