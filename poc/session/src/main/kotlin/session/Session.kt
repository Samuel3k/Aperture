package session

import fs.FileManager
import io.ktor.util.toLowerCasePreservingASCIIRules
import lsp.JavaLsHybrid
import lsp.LspPort
import plugin.Plugin
import java.io.File
import java.net.URLClassLoader

internal class Session(
    val fileManager: FileManager,
    val authorisedClients: MutableSet<Long>
) {
    private val plugins = mutableListOf<Plugin>()
    private val supportedLSPs = mutableMapOf<String, LspPort>()

    init {
        supportedLSPs.run {
            set("java", JavaLsHybrid(fileManager))
        }
    }

    suspend fun processRequest(request: Request): Response {
        when (request) {
            is FileRequest -> return fileManager.handle(request)
            is LspRequest -> {
                if (!supportedLSPs.contains(request.language.toLowerCasePreservingASCIIRules()))
                    return GenericResponse(request.seq, "Language not supported")

                return supportedLSPs[request.language]!!.handle(request)
            }
            is AttachRequest -> {
                val envSat: Long = System.getenv("SESSION_SAT").toLong()
                if (request.sat != envSat) {
                    return ErrorResponse(0, "UNAUTHORISED", "sat token mismatch")
                } else {
                    authorisedClients.add(request.client_id)
                    println("authorised client ${request.client_id}")
                    return GenericResponse(0, "authorised")
                }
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
