package session

import kotlin.test.Test
import kotlin.test.assertEquals

class SessionTest {

    @Test
    fun `create a file and edit it`() {
        val session = Session()
        val tested = session.createVirtualFile("file")
        val req = AddInFileRequest("__VIRT__/file", 1, 0, "Some content in the file.")
        session.processRequest(req)

        assertEquals("Some content in the file.", tested.content)
    }

    @Test
    fun `create a file and edit multiple times`() {
        val session = Session()
        val tested = session.createVirtualFile("file.js")
        val path = "__VIRT__/file.js"
        session.processRequest(AddInFileRequest(path, 1, 0, "let a = 132;\n"))
        session.processRequest(AddInFileRequest(path, 2, 13, "a += 12;\n"))
        session.processRequest(AddInFileRequest(path, 3, 22, "console.log(a);"))
        session.processRequest(AddInFileRequest(path, 4, 13, "a -= 12;\n"))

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
        val session = Session()
        val path = "__VIRT__/file.js"
        val tested = session.createVirtualFile("file.js", """
            const person = {
                name: "Kiril",
                age: 22
            }
        """.trimIndent())

        session.processRequest(RemoveFromFile(path, 1, 34, 47))

        assertEquals("""
            const person = {
                name: "Kiril"
            }
        """.trimIndent(), tested.content)
    }

    @Test
    fun `remove content from a file and write new content`() {
        val session = Session()
        val path = "__VIRT__/file.js"
        val tested = session.createVirtualFile("file.js", """
            const person = {
                name: "Kiril",
                age: 22
            }
        """.trimIndent())

        session.processRequest(RemoveFromFile(path, 1, 45, 47))
        session.processRequest(AddInFileRequest(path, 1, 45, "21"))

        assertEquals("""
            const person = {
                name: "Kiril",
                age: 21
            }
        """.trimIndent(), tested.content)
    }
}
