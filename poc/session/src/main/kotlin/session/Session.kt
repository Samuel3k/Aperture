package session

import fs.FileManager
import plugin.Plugin
import java.io.File
import java.net.URLClassLoader

internal class Session(
    val fileManager: FileManager
) {
    private val plugins = mutableListOf<Plugin>()

    suspend fun processRequest(request: Request): GenericResponse {
        when (request) {
            is FileRequest -> return fileManager.handle(request)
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

    fun stop() {
        fileManager.dispose()
    }
}
