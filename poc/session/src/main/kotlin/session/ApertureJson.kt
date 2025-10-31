package session

import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.modules.SerializersModule
import kotlinx.serialization.modules.polymorphic
import kotlinx.serialization.modules.subclass

internal object ApertureJson {
    val json = Json {
        encodeDefaults = true
        ignoreUnknownKeys = true
        classDiscriminator = "t"
        serializersModule = SerializersModule {
            polymorphic(Request::class) {
                subclass(AddInFileRequest::class)
                subclass(RemoveFromFile::class)
                subclass(CreateFileRequest::class)
                subclass(OpenFileRequest::class)
                subclass(AttachRequest::class)
                subclass(LspDefinitionRequest::class)
                subclass(ExecuteCommandRequest::class)
            }

            polymorphic(Response::class) {
                subclass(GenericResponse::class)
                subclass(ErrorResponse::class)
                subclass(TerminalOutResponse::class)
                subclass(ServerMessage::class)
                subclass(ServerFSUpdate::class)
                subclass(FileAppendUpdate::class)
                subclass(FileDeleteUpdate::class)
            }

            polymorphicDefaultSerializer(Request::class) {
                throw SerializationException("No such class")
            }
        }
    }
}
