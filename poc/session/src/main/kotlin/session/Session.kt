package session

import fs.FileManager
import io.ktor.util.toLowerCasePreservingASCIIRules
import lsp.JavaLsHybrid
import lsp.LspPort
import plugin.Plugin
import java.io.File
import java.net.URLClassLoader

internal class Session(
    val fileManager: FileManager
) {
    private val plugins = mutableListOf<Plugin>()
    private val supportedLSPs = mutableMapOf<String, LspPort>()

    init {
        supportedLSPs.run {
            set("java", JavaLsHybrid(fileManager))
        }
    }

    suspend fun processRequest(request: Request): GenericResponse {
        when (request) {
            is FileRequest -> return fileManager.handle(request)
            is LspRequest -> {
                if (!supportedLSPs.contains(request.language.toLowerCasePreservingASCIIRules()))
                    return GenericResponse(request.seq, "Language not supported")

                return supportedLSPs[request.language]!!.handle(request)
            }
            else -> throw Exception("NOT SUPPORTED ")
        }
    }

    // todo: make this expand the map of languages and also spawn its LSP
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
