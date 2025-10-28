package fs

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * File managed by Aperture session.
 */
internal abstract class ApertureFile(cs: CoroutineScope, executeDelay: Long = 0) {
    abstract val path: String
    var content: String = ""
        protected set

    val job: Job = cs.launch {
        try {
            while (isActive) {
                if (hasPendingOperations()) {
                    println("Content before operations: $content")
                    val res = executeNextOperation()
                    // operation was executed
                    println("Content after operation: $content")
                    if (res != null) {
                        operations.forEach {
                            if (it.offset >= res.mutatingPosition) it.updateOffset(res.mutatedLength)
                        }
                    }
                }
                delay(10 + executeDelay)
            }
        } catch (e: Exception) {
            throw e
        }
    }

    fun dispose() = job.cancel()

    /**
     * set of pseudo-atomic operations
     */
    protected val operations = ArrayDeque<FileOperation>()

    fun hasPendingOperations(): Boolean = operations?.isNotEmpty() == true

    /**
     * Enqueues an operation if the operation is valid at the moment
     */
    fun addOperation(operation: FileOperation) {
        operations.add(operation)
    }

    /**
     * Executes the next operation if it is not empty.
     * If the operation that is polled is not valid, it will be dropped
     */
    open suspend fun executeNextOperation(): ExecutionResult? = operations.removeFirstOrNull()?.let {
        return if (it.validFor(this)) it.execute(this) else null
    }

    /**
     * Commit changes to the (virtual) file system.
     */
    abstract suspend fun commit(): String

    internal interface FileOperation {
        val offset: Int
        /**
         * @return the
         */
        fun execute(file: ApertureFile): ExecutionResult
        fun updateOffset(offsetDelta: Int)
        fun validFor(file: ApertureFile): Boolean
    }

    internal class ExecutionResult(
        val mutatingPosition: Int,
        val mutatedLength: Int
    )

    /**
     * Insert text at a position at the file
     * @throws IndexOutOfBoundsException if the file length < [offset]
     */
    internal class Insertion(
        offset: Int,
        val text: String
    ): FileOperation {
        override var offset = offset
            private set

        override fun execute(file: ApertureFile): ExecutionResult {
            file.content = file.content.substring(0, offset) + text + file.content.substring(offset, file.content.length)

            return ExecutionResult(
                offset,
                text.length
            )
        }

        override fun updateOffset(offsetDelta: Int) {
            offset += offsetDelta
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
        endOffset: Int
    ): FileOperation {
        override var offset = startOffset
            private set

        var endOffset = endOffset
            private set

        override fun execute(file: ApertureFile): ExecutionResult {
            val before = file.content
            println("Content before applying execute: $before")

            file.content = if (endOffset >= file.content.length) {
                file.content.substring(0, offset)
            } else {
                file.content.substring(0, offset) + file.content.substring(endOffset, file.content.length)
            }

            var after = file.content
            println("Content after applying execute: $after")

            return ExecutionResult(
                offset,
                -(endOffset-offset)
            )
        }

        override fun updateOffset(offsetDelta: Int) {
            offset += offsetDelta
            endOffset += offsetDelta
        }

        override fun validFor(file: ApertureFile): Boolean =
            offset in 0 ..< endOffset
    }
}
