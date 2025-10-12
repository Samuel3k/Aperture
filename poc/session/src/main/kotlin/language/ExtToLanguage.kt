package language

internal fun extToLanguage(extension: String): String? = when (extension) {
    ".java" -> "java"
    else -> null
}
