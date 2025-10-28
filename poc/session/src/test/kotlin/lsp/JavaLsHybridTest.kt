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
            "test.java",
            // language=Java
            """
            public class HelloWorld {
                public static void main(String[] args) {
                    System.out.println("Hello, World!");
                  int n = 5;
                  System.out.println(n);
                }
            }
            """.trimIndent()
        )

        val jsLsp = JavaLsHybrid(mockFs)

        val res = jsLsp.handle(LspDefinitionRequest(
            1,
            true,
            "test.java",
            "n",
        ))

        assertEquals("location is: 126", res.content)

        mockFs.dispose()
    }
}