package session

import fs.ActiveFile
import fs.ApertureFile
import fs.VirtualFile
import plugin.Plugin
import java.io.File
import java.net.URLClassLoader

internal class Session() {
    private val plugins = mutableListOf<Plugin>()

    private val activeFiles = mutableMapOf<String, ApertureFile>()

    fun openReadFile(filePath: String): ApertureFile {
        if (activeFiles[filePath] == null) activeFiles[filePath] = ActiveFile.fromPath(filePath)

        return activeFiles[filePath]!!
    }

    fun commitActiveFiles() {
        activeFiles.values.forEach { it.commit() }
    }

    /**
     * Created files will be immediately loaded in active files
     */
    fun createFile(filePath: String, name: String): Boolean {
        val pathname = "$filePath/$name"
        val file = File(pathname)
        val success = file.createNewFile()

        if (success) {
            openReadFile(pathname)
        }

        return success
    }

    /**
     * Virtual file that only lives in memory
     * @return the file itself for testing purposes
     */
    fun createVirtualFile(name: String, initContent: String? = null): VirtualFile {
        val virtedName = "__VIRT__/$name"
        val current = activeFiles[virtedName]

        if (current != null) return current as? VirtualFile ?:
            throw IllegalStateException("File on path __VIRT__/$name was not virtual file.")

        activeFiles[virtedName] = VirtualFile(name, initContent)

        return activeFiles[virtedName]!! as VirtualFile
    }

    fun processRequest(request: Request): GenericResponse {
        when (request) {
            is AddInFileRequest -> {
                val activeFile = activeFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.insertText(request.offset, request.content)
                return GenericResponse(request.seq, "ok")
            }
            is RemoveFromFile -> {
                val activeFile = activeFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.removeText(request.startOffset, request.endOffset)
                return GenericResponse(request.seq, "ok")
            }
            is CreateFileRequest -> {
                println("creating file")
                createFile(request.path, request.name)
                return GenericResponse(request.seq, "ok")
            }
            is OpenFileRequest -> {
                println("opening file")
                openReadFile(request.path)
                return GenericResponse(request.seq, "ok")
            }
            else -> throw Exception("NOT SUPPORTED ")
        }
    }

    fun loadPlugins(pluginDirectory: String): List<Plugin> {
        val plugins = mutableListOf<Plugin>()
        val pluginFiles = File(pluginDirectory).listFiles { file -> file.extension == "jar" }

        pluginFiles?.forEach { file ->
            val classLoader = URLClassLoader(arrayOf(file.toURI().toURL()))
            val pluginClass = classLoader.loadClass("com.example.plugins.SamplePlugin")
            val pluginInstance = pluginClass.getDeclaredConstructor().newInstance() as Plugin
            plugins.add(pluginInstance)
        }
        return plugins
    }
}
