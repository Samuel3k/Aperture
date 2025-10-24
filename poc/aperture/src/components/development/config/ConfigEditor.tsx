// eslint-disable-next-line simple-import-sort/imports
import "./ConfigEditor.css";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/themes/prism.css";

import { Box, Button,  Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import Editor from "react-simple-code-editor";

import { useSnackbar } from "notistack";
import { DevPanel } from "../DevPanel";


function lineNumbers(code: string) {
  return highlight(code, languages.js)
    .split("\n")
    .map(
      (line: string, index: number) =>
        `<span class='editorLineNumber'>${index + 1}</span>${line}`
    )
    .join("\n");
}


interface ConfigEditorProps {
  save: () => Promise<void>;
  content: string;
  setContent: (x: string) => Promise<void>;
  validate?: () => Promise<void>;
  trackChanges?: boolean;
  saveButtonName?: string;
}

export const ConfigEditor = ({
  save,
  content,
  setContent,
  validate,
  trackChanges = true,
  saveButtonName = "Save"
}: ConfigEditorProps) => {

  const [isValid, setIsValid] = useState<boolean>(true);
  const [saved, setSaved] = useState<boolean>(true);

  const { enqueueSnackbar } = useSnackbar();

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const VALIDATION_DELAY = 500;
  
  if(validate) {
  useEffect(() => {
    // Only validate content if user has not been typing for some time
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
  }
  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ flex: "1 1 0", overflow: "hidden", marginBottom: "8px" }}>
        <DevPanel>
          <Box sx={{ height: "100%", overflow: "scroll" }}>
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
              aria-label="configeditor"
            />
          </Box>
        </DevPanel>
      </Box>
      {validate && (isValid ? (
        <Typography color="success">Config is valid!</Typography>
      ) : (
        <Typography color="error">Config invalid!</Typography>
      ))}
      {trackChanges && (saved ? (
        <Typography>All changes saved</Typography>
      ) : (
        <Typography color="error">*You have unsaved changes!</Typography>
      ))}
      <Button
        onClick={handleSave}
        disabled={saved && trackChanges}
        variant="contained"
        sx={{ mt: 1, alignSelf: "flex-start" }}
      >
        {saveButtonName}
      </Button>
    </Box>
  );

  function handleSave(): void {
    save()
      .then(() => {
        enqueueSnackbar("Saved successfully", { variant: "success" });
        setSaved(true);
      })
      .catch((e) => {
        enqueueSnackbar(`Error saving config: ${e.toString()}`, { variant: "error"});
      });
  }

  function handleChange(newContent: string) {
    setSaved(false);
    setContent(newContent);
  }
};
