package fs

import kotlinx.coroutines.runBlocking
import org.junit.jupiter.api.Timeout
import session.AddInFileRequest
import session.RemoveFromFile
import java.util.concurrent.TimeUnit
import kotlin.test.Test
import kotlin.test.assertEquals

class FileRequestTest {

    @Test
    @Timeout(value = 500, unit = TimeUnit.MILLISECONDS)
    fun `create a file and edit it`() = runBlocking {
        val fileManager = FileManager()
        val tested = fileManager.createVirtualFile("file")
        val request = AddInFileRequest("file".toVirtedPath(), 1, 0, "Some content in the file.", 1)
        fileManager.handle(request, ArrayList())

        while (tested.hasPendingOperations()) tested.executeNextOperation()

        assertEquals("Some content in the file.", tested.content)
        tested.dispose()
    }

    @Test
    @Timeout(value = 500, unit = TimeUnit.MILLISECONDS)
    fun `create a file and edit multiple times`() = runBlocking {
        val fileManager = FileManager()
        val tested = fileManager.createVirtualFile("file.js")
        val path = "file.js".toVirtedPath()
        fileManager.handle(AddInFileRequest(path, 1, 0, "let a = 132;\n", 1), ArrayList())
        fileManager.handle(AddInFileRequest(path, 2, 13, "a += 12;\n", 1), ArrayList())
        fileManager.handle(AddInFileRequest(path, 3, 22, "console.log(a);", 1), ArrayList())
        fileManager.handle(AddInFileRequest(path, 4, 13, "a -= 12;\n", 1), ArrayList())

        while (tested.hasPendingOperations()) tested.executeNextOperation()

        // language=JavaScript
        assertEquals("""
            let a = 132;
            a -= 12;
            a += 12;
            console.log(a);
        """.trimIndent(), tested.content)
        tested.dispose()
    }

    @Test
    @Timeout(value = 500, unit = TimeUnit.MILLISECONDS)
    fun `remove content from a file`() = runBlocking {
        val fileManager = FileManager()
        val path = "file.js".toVirtedPath()
        val tested = fileManager.createVirtualFile("file.js", """
            const person = {
                name: "Kiril",
                age: 22
            }
        """.trimIndent())

        fileManager.handle(RemoveFromFile(path, 1, 34, 47, 1), ArrayList())

        while (tested.hasPendingOperations()) tested.executeNextOperation()

        assertEquals("""
            const person = {
                name: "Kiril"
            }
        """.trimIndent(), tested.content)
        tested.dispose()
    }

    @Test
    @Timeout(value = 500, unit = TimeUnit.MILLISECONDS)
    fun `remove content from a file and write new content`() = runBlocking {
        val fileManager = FileManager()
        val path = "file.js".toVirtedPath()
        val tested = fileManager.createVirtualFile("file.js", """
            const person = {
                name: "Kiril",
                age: 22
            }
        """.trimIndent())

        fileManager.handle(RemoveFromFile(path, 1, 45, 47, 1), ArrayList())
        fileManager.handle(AddInFileRequest(path, 1, 45, "21", 1), ArrayList())

        while (tested.hasPendingOperations()) tested.executeNextOperation()

        assertEquals("""
            const person = {
                name: "Kiril",
                age: 21
            }
        """.trimIndent(), tested.content)
        tested.dispose()
    }
}
