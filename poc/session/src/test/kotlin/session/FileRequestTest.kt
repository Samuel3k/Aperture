package session

import fs.FileManager
import kotlin.test.Test
import kotlin.test.assertEquals

class FileRequestTest {

    @Test
    fun `create a file and edit it`() {
        val fileManager = FileManager()
        val tested = fileManager.createVirtualFile("file")
        val req = AddInFileRequest("__VIRT__/file", 1, 0, "Some content in the file.")
        fileManager.handle(req)

        assertEquals("Some content in the file.", tested.content)
    }

    @Test
    fun `create a file and edit multiple times`() {
        val fileManager = FileManager()
        val tested = fileManager.createVirtualFile("file.js")
        val path = "__VIRT__/file.js"
        fileManager.handle(AddInFileRequest(path, 1, 0, "let a = 132;\n"))
        fileManager.handle(AddInFileRequest(path, 2, 13, "a += 12;\n"))
        fileManager.handle(AddInFileRequest(path, 3, 22, "console.log(a);"))
        fileManager.handle(AddInFileRequest(path, 4, 13, "a -= 12;\n"))

        // language=JavaScript
        assertEquals("""
            let a = 132;
            a -= 12;
            a += 12;
            console.log(a);
        """.trimIndent(), tested.content)
    }

    @Test
    fun `remove content from a file`() {
        val fileManager = FileManager()
        val path = "__VIRT__/file.js"
        val tested = fileManager.createVirtualFile("file.js", """
            const person = {
                name: "Kiril",
                age: 22
            }
        """.trimIndent())

        fileManager.handle(RemoveFromFile(path, 1, 34, 47))

        assertEquals("""
            const person = {
                name: "Kiril"
            }
        """.trimIndent(), tested.content)
    }

    @Test
    fun `remove content from a file and write new content`() {
        val fileManager = FileManager()
        val path = "__VIRT__/file.js"
        val tested = fileManager.createVirtualFile("file.js", """
            const person = {
                name: "Kiril",
                age: 22
            }
        """.trimIndent())

        fileManager.handle(RemoveFromFile(path, 1, 45, 47))
        fileManager.handle(AddInFileRequest(path, 1, 45, "21"))

        assertEquals("""
            const person = {
                name: "Kiril",
                age: 21
            }
        """.trimIndent(), tested.content)
    }
}
