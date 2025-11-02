package terminal

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter

class TerminalChild(scope: CoroutineScope) {
    private val childProcess: Process = ProcessBuilder(
        "/root/.nix-profile/bin/nix-shell",
        "--command",
        "bash"
    ).redirectErrorStream(true).start()
    private val writer = OutputStreamWriter(childProcess.outputStream)
    private val reader = BufferedReader(InputStreamReader(childProcess.inputStream))
    private val listeners = mutableListOf<(String) -> Unit>()

    init {
        scope.launch(Dispatchers.IO) {
            try {
                reader.lineSequence().forEach { line ->
                    println("TERMINAL CHILD SAYS: $line")
                    synchronized(listeners) {
                        listeners.forEach { it(line) }
                    }
                }
            } catch (e: Exception) { e.printStackTrace() }
        }
    }

    fun onOutput(listener: (String) -> Unit) {
        synchronized(listeners) {listeners.add(listener)}
    }

    fun sendCommand(command: String) {
        println("going to write to child writer $command")
        writer.run {
            write("$command\n")
            flush()
        }
    }

    fun close() {
        writer.run {
            write("exit\n")
            flush()
            close()
        }
        reader.close()
        childProcess.destroy()
    }
}