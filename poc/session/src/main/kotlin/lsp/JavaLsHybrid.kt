package lsp

import com.github.javaparser.JavaParser
import com.github.javaparser.ParserConfiguration
import com.github.javaparser.ast.body.MethodDeclaration
import com.github.javaparser.ast.body.VariableDeclarator
import com.github.javaparser.ast.expr.VariableDeclarationExpr
import com.github.javaparser.ast.visitor.VoidVisitorAdapter
import com.github.javaparser.ast.visitor.VoidVisitorWithDefaults
import fs.FileManager
import session.GenericResponse
import session.LspDefinitionRequest
import session.LspRequest


internal class JavaLsHybrid(override val fileManager: FileManager): LspPort {
    override suspend fun handle(request: LspRequest): GenericResponse = when (request) {
        is LspDefinitionRequest -> with(request) {
            val fileContent = fileManager.readOpenedFile(path, isVirtualFile) ?:
                return GenericResponse(seq, "File not opened")

            val parsed = parser.parse(fileContent)!!

            if (!parsed.isSuccessful)
                return GenericResponse(seq, """
                    Parsing failed:
                    ${parsed.problems.joinToString("\n")}
                """.trimIndent())

            val result = parsed.result!!.get()

            var location: Int? = null

            val visitor = object : VoidVisitorAdapter<Int>() {
                override fun visit(n: VariableDeclarator, arg: Int) {
                    if (n.name.toString() == request.varName)
                        location = fileContent.indexOf(n.toString())

                    super.visit(n, arg)
                }
            }

            result.accept(visitor, 0)

            return GenericResponse(seq, "location is: ${location ?: -1}")
        }
    }

    companion object {
        val config: ParserConfiguration = ParserConfiguration().setAttributeComments(false).setStoreTokens(true)
        val parser = JavaParser(config)
    }
}
