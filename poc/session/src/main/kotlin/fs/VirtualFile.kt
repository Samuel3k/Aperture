package fs

/**
 * Virtual file that does not exist on file system. Used for tests or simple editors
 * which do not represent any stored file.
 */
class VirtualFile(name: String, initContent: String? = null) : ApertureFile() {
    override val path: String = "__VIRT__$name"

    init {
        content = initContent ?: ""
    }

    override fun commit(): String {
        return content
    }
}
