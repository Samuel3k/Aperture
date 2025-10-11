import { Box, Snackbar, Button, Typography, Alert } from "@mui/material";
import Editor from "react-simple-code-editor";
import { useEffect, useRef, useState } from "react";
import "./ConfigEditor.css";
import { lineNumbers } from "../pages/Dev";

interface ConfigEditorProps {
  save: () => Promise<void>;
  content: string;
  setContent: (x: string) => Promise<void>;
  validate: () => Promise<boolean>;
}

export const ConfigEditor = (props: ConfigEditorProps) => {
  const [openSuccess, setOpenSuccess] = useState<boolean>(false);
  const [openError, setOpenError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [isValid, setIsValid] = useState<boolean | null>(null);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const VALIDATION_DELAY = 800;

  useEffect(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      props
        .validate()
        .then((valid) => setIsValid(valid))
        .catch((e) => {
          setIsValid(false);
          console.error("Validation error:", e);
        });
    }, VALIDATION_DELAY);

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [props.content]);

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ flexGrow: 1, overflow: "scroll" }}>
        <Editor
          value={props.content}
          onValueChange={props.setContent}
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 12,
            width: "100%",
          }}
          padding={10}
          highlight={lineNumbers}
          className="editor"
          textareaId="codeArea"
        />
      </Box>
      {isValid
        ? <Typography color="sucess">Config is valid!</Typography>
        : <Typography color="error">Config invalid</Typography>
      }
      <Button
        onClick={handleSave}
        variant="contained"
        sx={{ mt: 1, alignSelf: "flex-start" }}
      >
        Save
      </Button>
      <Snackbar
        open={openSuccess}
        autoHideDuration={2000}
        onClose={() => setOpenSuccess(false)}
      >
        <Alert
    onClose={() => setOpenSuccess(false)}
    severity="success"
    variant="filled"
    sx={{ width: '100%' }}
  >
    This is a success Alert inside a Snackbar!
  </Alert>
        </Snackbar>
      <Snackbar
        open={openError}
        autoHideDuration={2000}
        onClose={() => setOpenError(false)}
        message={"Error saving config:" + errorMessage}
        color="error"
      >
        </Snackbar>
    </Box>
  );

  function handleSave(): void {
    props
      .save()
      .then(() => setOpenSuccess(true))
      .catch((e) => {
        setErrorMessage(e.toString());
        setOpenError(true);
      });
  }
};
