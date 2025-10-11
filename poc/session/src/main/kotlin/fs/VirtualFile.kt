package fs

/**
 * Virtual file that does not exist on the file system. Used for tests or simple editors
 * which do not represent any stored file.
 * @param path is the key for identifying the file. This will live under a pseudo-existing __VIRT__ root.
 * @see ActiveFile for an existing file that does
 */
class VirtualFile(path: String, initContent: String? = null) : ApertureFile() {
    override val path: String = "__VIRT__/$path"

    init {
        content = initContent ?: ""
    }

    override fun commit(): String {
        return content
    }

    /**
     * Files with the name path are equal
     */
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as VirtualFile

        return path == other.path
    }

    override fun hashCode(): Int {
        return path.hashCode()
    }
}
