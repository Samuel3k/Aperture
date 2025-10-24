// eslint-disable-next-line simple-import-sort/imports
import "./ConfigEditor.css";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/themes/prism.css";

import { Box, Typography } from "@mui/material";
import { useEffect, useRef } from "react";
import Editor from "react-simple-code-editor";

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
  content: string;
  setContent: (x: string) => Promise<void>;
  validate?: () => Promise<void>;
  trackChanges?: boolean;
  saveButtonName?: string;
  saved?: boolean;
  setSaved?: (x: boolean) => void;
  isValid?: boolean
  setIsValid?: (x: boolean) => void;
}

export const ConfigEditor = ({
  saved = true,
  setSaved = () => new Promise(() => {}),
  isValid,
  setIsValid = () => new Promise(() => {}),
  content,
  setContent,
  validate,
  trackChanges = true,
}: ConfigEditorProps) => {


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
    </Box>
  );



  function handleChange(newContent: string) {
    setSaved(false);
    setContent(newContent);
  }
};
