import { Box, Snackbar, Button } from "@mui/material"
import Editor from "react-simple-code-editor";
import { useState } from "react";
import "./ConfigEditor.css";
import { lineNumbers } from "../pages/Dev";


interface ConfigEditorProps {
    save: () => Promise<void>,
    content: string,
    setContent: (x: string) => Promise<void>
    validate: () => Promise<boolean>
}

export const ConfigEditor = (props: ConfigEditorProps) => {
    const [openSuccess, setOpenSuccess] = useState<boolean>(false);
    const [openError, setOpenError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    
    return (<Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
  <Box sx={{ flexGrow: 1, overflow: "scroll" }}>
    <Editor
      value={props.content}
      onValueChange={props.setContent}
      style={{
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 12,
        //height: "100%",
        width: "100%",
        //overflow: "auto",
      }}
      padding={10}
      highlight={lineNumbers}
      className="editor"
      textareaId="codeArea"
    />
  </Box>
  <Button
    onClick={handleSave}
    variant="contained"
    sx={{ mt: 1, alignSelf: "flex-start" }}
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

