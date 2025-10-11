package fs

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.io.File

/**
 * File loaded in memory and managed by Aperture session paired to an exising file in the file system.
 * @see VirtualFile for a file purely existing in memory (for tests or lightweight text-editor operations)
 */
internal class ActiveFile(
    cs: CoroutineScope,
    override val path: String,
    initContent: String?,
    fileOpDelay: Long = 0
) : ApertureFile(cs, fileOpDelay) {
    val file = File(this.path)
    val mutex = Mutex()

    var dirty = false
        private set

    init {
        content = initContent ?: ""
    }

    companion object {
        suspend fun fromPath(path: String, fileOpDelay: Long = 0): ActiveFile {
            val content = File(path).readText()

            val cs = CoroutineScope(Job() + currentCoroutineContext())
            return ActiveFile(cs, path, content, fileOpDelay)
        }
    }

    override suspend fun executeNextOperation(): ExecutionResult? {
        // every operation should be done atomically
        return mutex.withLock {
            val res = super.executeNextOperation()
            // file becomes dirty iff operation was executed successfully
            if (res != null) dirty = true
            res
        }
    }

    override suspend fun commit():String {
        mutex.withLock {
            if (dirty) file.writeText(content)
            dirty = false
            return content
        }
    }
}
