import { Box, Snackbar } from "@mui/material"
import Editor from "react-simple-code-editor";
import { useState } from "react";

interface ConfigEditorProps {
    save: () => void
    initialContent: string
}

export const ConfigEditor = (props: ConfigEditorProps) => {
    const [content, setContent] = useState<string>(props.initialContent);
    const [openSuccess, setOpenSuccess] = useState<boolean>(false);
    const [openError, setOpenError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    return (<Box>

        <Editor></Editor>
        <Snackbar
            open={openSuccess}
            autoHideDuration={5000}
            message="Config saved successfully"
        />
        <Snackbar
            open={openSuccess}
            autoHideDuration={5000}
            message={"Error saving config:" + errorMessage}
        />

    </Box>)



    function handleSave(): void {
        try {
            
            setOpenSuccess(true);
        } catch (e: any) {
            setErrorMessage(e.toString());
            setOpenError(true);
        }
    }
}

