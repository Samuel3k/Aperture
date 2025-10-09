import { Box, Snackbar, Button } from "@mui/material"
import Editor from "react-simple-code-editor";
import { useState } from "react";



interface ConfigEditorProps {
    save: () => Promise<void>,
    content: string,
    setContent: (x: string) => void
}

export const ConfigEditor = (props: ConfigEditorProps) => {
    const [openSuccess, setOpenSuccess] = useState<boolean>(false);
    const [openError, setOpenError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    
    return (<Box>

        <Editor
            value={props.content}
            onValueChange={props.setContent}
            style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 12,
                height: "100%",
                overflow: "auto",
            }}
            highlight={(code) => code}

        ></Editor>
        <Button
            onClick={handleSave}
        >
            Save
        </Button>
        <Snackbar
            open={openSuccess}
            autoHideDuration={5000}
            message="Config saved successfully"
        />
        <Snackbar
            open={openError}
            autoHideDuration={5000}
            message={"Error saving config:" + errorMessage}
        />

    </Box>)



    function handleSave(): void {
        props.save()
            .then(() => setOpenSuccess(true))
            .catch((e) => {
                setErrorMessage(e.toString());
                setOpenError(true);
            });
    }
}

