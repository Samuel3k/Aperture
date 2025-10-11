import { Box, Snackbar, Button, Typography, Alert } from "@mui/material";
import Editor from "react-simple-code-editor";
import { useEffect, useRef, useState } from "react";
import "./ConfigEditor.css";
import { lineNumbers } from "../pages/dev/Dev";
import { DevPanel } from "./DevPanel";

interface ConfigEditorProps {
  save: () => Promise<void>;
  content: string;
  setContent: (x: string) => Promise<void>;
  validate: () => Promise<void>;
}

export const ConfigEditor = ({
  save,
  content,
  setContent,
  validate,
}: ConfigEditorProps) => {
  const [openSuccess, setOpenSuccess] = useState<boolean>(false);
  const [openError, setOpenError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [isValid, setIsValid] = useState<boolean>(true);
  const [unsaved, setUnsaved] = useState<boolean>(false);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const VALIDATION_DELAY = 500;

  useEffect(() => { // Only validate content if user has not been typing for some time 
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      validate()
        .then(() => setIsValid(true))
        .catch(() => setIsValid(false));
    }, VALIDATION_DELAY);

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [content, validate]);

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ flexGrow: 1, overflow: "scroll", marginBottom: "8px" }}>
        <DevPanel>
          <Editor
            value={content}
            onValueChange={handleChange}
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
        </DevPanel>
      </Box>
      {isValid ? (
        <Typography color="success">Config is valid!</Typography>
      ) : (
        <Typography color="error">Config invalid!</Typography>
      )}
      {unsaved ? (
        <Typography color="error">*You have unsaved changes!</Typography>
      ) : (
        <Typography>All changes saved</Typography>
      )}
      <Button
        onClick={handleSave}
        disabled={!unsaved}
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
          sx={{ width: "100%" }}
        >
          Successfully saved config!
        </Alert>
      </Snackbar>
      <Snackbar
        open={openError}
        autoHideDuration={2000}
        onClose={() => setOpenError(false)}
      >
        <Alert
          onClose={() => setOpenError(false)}
          severity="error"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {"Error saving config: " + errorMessage}
        </Alert>
      </Snackbar>
    </Box>
  );

  function handleSave(): void {
    save()
      .then(() => {
        setOpenSuccess(true);
        setUnsaved(false);
      })
      .catch((e) => {
        setErrorMessage(e.toString());
        setOpenError(true);
      });
  }

  function handleChange(newContent: string) {
    setUnsaved(true);
    setContent(newContent);
  }
};
