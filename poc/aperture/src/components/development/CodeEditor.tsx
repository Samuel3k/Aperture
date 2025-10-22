import { javascript } from "@codemirror/lang-javascript";
import { EditorView, hoverTooltip } from "@codemirror/view";
import { useTheme } from "@mui/material";
import CodeMirror from "@uiw/react-codemirror";
import { useCallback, useMemo, useState } from "react";

import apiClient from "../../utils/api/ApiClientFactory";

const hoverExtension = hoverTooltip(async (view, pos, side) => {
  // Get the word at the hovered position
  const { from, to, text } = view.state.doc.lineAt(pos);
  let start = pos,
    end = pos;
  while (start > from && /\w/.test(text[start - from - 1])) start--;
  while (end < to && /\w/.test(text[end - from])) end++;
  if ((start === pos && side < 0) || (end === pos && side > 0)) return null;

  const hoveredWord = text.slice(start - from, end - from);
  if (!hoveredWord) return null;

  try {
    const response = await apiClient.hoverWord(hoveredWord);
    if (!response) {
      return null;
    }

    return {
      pos: start,
      end: end,
      above: true,
      create() {
        const dom = document.createElement("div");
        dom.className = "cm-tooltip-cursor";
        dom.textContent = response as string;
        return { dom };
      },
    };
  } catch (error) {
    console.error("Error invoking Tauri command:", error);
    return null;
  }
});

function CodeEditor() {
  const theme = useTheme();

  const editorTheme = useMemo(
    () =>
      EditorView.theme({
        "&": {
          fontSize: "12px",
          fontFamily: '"JetBrains Mono", monospace',
          height: "100%",
          backgroundColor: theme.palette.background.paper,
        },
        ".cm-content": {
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        },
        ".cm-gutters": {
          backgroundColor: "#1E1E1E",
          color: "#858585",
          border: "none",
          width: "40px",
        },
        ".cm-gutterElement": {
          paddingLeft: "5px",
          textAlign: "right",
          fontWeight: "100",
        },
        ".cm-gutterElement:hover": {
          color: "#DDDDDD",
        },
        ".cm-activeLine": {
          backgroundColor: "rgba(173, 216, 230, 0.3)",
        },
        ".cm-activeLineGutter": {
          backgroundColor: "#2c2c2c",
          color: "white",
          fontWeight: "bold",
        },
      }),
    [theme]
  );
  const extensions = [
    javascript({ jsx: true }),
    EditorView.lineWrapping,
    hoverExtension,
    editorTheme,
  ];

  const [code, setCode] = useState(`function add(a, b) {\n  return a + b;\n}`);

  const onChange = useCallback((value: string) => {
    setCode(value);
  }, []);

  return (
    <CodeMirror
      value={code}
      height="100%"
      extensions={extensions}
      onChange={onChange}
    />
  );
}

export default CodeEditor;
