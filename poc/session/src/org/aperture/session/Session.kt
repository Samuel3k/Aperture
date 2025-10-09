package org.aperture.session

import org.aperture.session.executor.ExecutorPort
import org.aperture.session.lsp.LspPort
import java.io.File
import java.net.URLClassLoader

/**
 * Session class containing
 */
internal class Session(
    private val lspPorts: Map<Language, LspPort>,
    private val execPort: Map<Language, ExecutorPort>
) {
    private val plugins = mutableListOf<Plugin>()

    private val activeFiles = mutableMapOf<String, ActiveFile>()

    fun openReadFile(filePath: String): ActiveFile {
        if (activeFiles[filePath] == null) activeFiles[filePath] = ActiveFile.fromPath(filePath)

        return activeFiles[filePath]!!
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
     */
    fun createVirtualFile(name: String) {
        activeFiles[name] = ActiveFile("")
    }

    fun processRequest(request: Request): GenericResponse {
        when (request) {
            is AddInFile -> {
                val activeFile = activeFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.insertText(request.offest, request.content)
                return GenericResponse(request.seq, "ok")
            }
            is RemoveFromFile -> {
                val activeFile = activeFiles[request.path] ?: return GenericResponse(request.seq, "Not found")
                activeFile.removeTest(request.startOffest, request.endOffset)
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
