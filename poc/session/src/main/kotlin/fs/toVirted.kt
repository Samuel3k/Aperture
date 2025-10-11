package fs

internal const val VIRT_PSEUDO_ROOT = "__VIRT__"

internal fun String.toVirtedPath(): String {
    return "$VIRT_PSEUDO_ROOT/$this"
}
