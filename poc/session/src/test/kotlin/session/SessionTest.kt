package session

import fs.FileManager
import fs.toVirtedPath
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import org.junit.jupiter.api.Timeout
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotEquals
import kotlin.time.Duration.Companion.seconds

class SessionTest {

    @Test
    @Timeout(3)
    fun `subsequent insert operations are influenced by previous insert operations`():Unit = runBlocking {
        val fileManager = FileManager(500)
        val path = "folder/file.js".toVirtedPath()
        val session = Session(fileManager)

        session.processRequest(CreateFileRequest(
            1,
            "folder",
            "file.js",
            """
                let c = 123;
            """.trimIndent(),
            true
        ))

        // one cursor at position 5 - changes the variable name
        session.processRequest(AddInFileRequest(path, 3, 5, "hislo"))

        // one cursor at position 11 - changes the number literal
        session.processRequest(AddInFileRequest(path, 4, 11, "45"))

        delay(2.seconds)

        // this should result in
        // `let chislo = 12345`
        // since the cursor that changes the number got pushed from the left
        val resp = session.processRequest(FileSyncRequest(path, 1))

        // here i am explicitly making sure we are not breaking the order
        assertNotEquals("""
            let chislo 45= 123;
        """.trimIndent(), resp.content,
            "previous request indeed did not move the cursor for the following one"
        )

        assertEquals("""
            let chislo = 12345;
        """.trimIndent(), resp.content)
        session.stop()
    }

    @Test
    @Timeout(4)
    fun `insert operations influence next delete operations`():Unit = runBlocking {
        val fileManager = FileManager(500)
        val path = "folder/file.js".toVirtedPath()
        val session = Session(fileManager)

        session.processRequest(CreateFileRequest(
            1,
            "folder",
            "file.js",
            """
                let c = 123456789;
            """.trimIndent(),
            true
        ))

        // one cursor at position 5 - changes the variable name
        session.processRequest(AddInFileRequest(path, 3, 5, "hislo"))

        // one cursor at position 11 - we will delete the next 6 chars (the rest of the digits in the literal)
        session.processRequest(RemoveFromFile(path, 4, 11, 17))

        delay(2.seconds)

        // this should result in
        // `let chislo = 123;`
        // since the cursor that changes the number got pushed from the left
        val resp = session.processRequest(FileSyncRequest(path, 1))

        // here i am explicitly making sure we are not breaking the order
        assertNotEquals("""
            let chislo 6789;
        """.trimIndent(), resp.content,
            "previous request indeed did not move the cursor for the following one"
        )

        assertEquals("""
            let chislo = 123;
        """.trimIndent(), resp.content)
        session.stop()
    }

    @Test
    @Timeout(4)
    fun `remove operations influence next insert operations`():Unit = runBlocking {
        val fileManager = FileManager(500)
        val path = "folder/file.js".toVirtedPath()
        val session = Session(fileManager)

        session.processRequest(CreateFileRequest(
            1,
            "folder",
            "file.js",
            """
                let chislo = 123;
            """.trimIndent(),
            true
        ))

        // one cursor at position 5 - deletes the `hislo` from the var name
        session.processRequest(RemoveFromFile(path, 3, 5, 10))

        // one cursor at position 16 - changes the number literal to append 45
        session.processRequest(AddInFileRequest(path, 4, 16, "45"))

        delay(2.seconds)

        // this should result in
        // `let c = 12345`
        // since the cursor that changes the number got pushed from the left
        val resp = session.processRequest(FileSyncRequest(path, 1))

        assertEquals("""
            let c = 12345;
        """.trimIndent(), resp.content)
        session.stop()
    }
}
