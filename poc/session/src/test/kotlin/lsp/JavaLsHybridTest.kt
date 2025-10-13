package lsp

import fs.FileManager
import kotlinx.coroutines.runBlocking
import session.LspDefinitionRequest
import kotlin.test.Test
import kotlin.test.assertEquals

class JavaLsHybridTest {

    @Test
    fun `finds declaration`():Unit = runBlocking {
        val mockFs = FileManager()
        mockFs.createVirtualFile(
            "test",
            // language=Java
            """
            public class Main {
                public static void main(String[] args) {
                    int abc = 123;
            
                    System.out.println(abc);
                }
            }
            """.trimIndent()
        )

        val jsLsp = JavaLsHybrid(mockFs)

        val res = jsLsp.handle(LspDefinitionRequest(
            1,
            "javascript",
            true,
            "abc",
            "test"
        ))

        assertEquals("location is: 77", res.content)

        mockFs.dispose()
    }
}