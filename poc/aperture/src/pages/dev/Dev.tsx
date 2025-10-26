import "./Dev.css";

import { javascript } from "@codemirror/lang-javascript";
import { EditorView, hoverTooltip } from "@codemirror/view";
import HomeIcon from "@mui/icons-material/Home";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box, Button, TextField, useTheme } from "@mui/material";
import { TreeViewBaseItem } from "@mui/x-tree-view/models";
import { RichTreeView } from "@mui/x-tree-view/RichTreeView";
import CodeMirror from "@uiw/react-codemirror";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useNavigate } from "react-router";

import { DevPanel } from "../../components/DevPanel";
import { DevTerminal, DevTerminalHandle } from "../../components/DevTerminal";
import { SideBarButton } from "../../components/SideBarButton";
import apiClient from "../../utils/api/ApiClientFactory";
import { listen } from "@tauri-apps/api/event";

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

  await apiClient
    .hoverWord(hoveredWord)
    .then((response) => {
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
    })
    .catch((error) => console.error("Error invoking Tauri command:", error));

  return null;
});

function Dev() {
  const theme = useTheme();
  const navigate = useNavigate();

  const [code, setCode] = React.useState(
    `function add(a, b) {\n  return a + b;\n}`
  );
  const [command, setCommand] = useState("");

  const onChange = React.useCallback((value: string) => {
    setCode(value);
  }, []);

  const handleExecuteCommand = () => {
    apiClient.executeCommand(command)
      .catch((e: Error) => enqueueSnackbar(`Error executing command: ${e.message}`, { variant: "error" }))
    setCommand("");
  } 

  const editorTheme = useMemo(
    () =>
      EditorView.theme({
        "&": {
          fontSize: "12px",
          fontFamily: '"JetBrains Mono", monospace',
          height: "100%",
          backgroundColor: theme.palette.background.paper,
        },
        // Style the text content area
        ".cm-content": {
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        },
        // The gutter is the container for line numbers
        ".cm-gutters": {
          backgroundColor: "#1E1E1E",
          color: "#858585",
          border: "none",
          width: "40px",
        },
        // Style for the individual line number elements
        ".cm-gutterElement": {
          paddingLeft: "5px",
          textAlign: "right",
          fontWeight: "100",
        },
        // Add hover effect for line numbers
        ".cm-gutterElement:hover": {
          color: "#DDDDDD",
        },
        // Style the currently active line in the editor
        ".cm-activeLine": {
          backgroundColor: "rgba(173, 216, 230, 0.3)",
        },
        // Style the gutter element for the currently active line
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

  const termRef = useRef<DevTerminalHandle>(null);


  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function setupListener() {
      unlisten = await listen<string>("terminalout", (event) => {
        termRef.current?.write(event.payload)
      });
    }

    setupListener();

    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  

  return (
    <Box
      sx={{
        height: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          flexGrow: 1,
        }}
      >
        <Box sx={{ width: "70px", display: "flex" }}>
          <DevPanel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <SideBarButton onClick={() => navigate("/select-project")}>
                <HomeIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
              <SideBarButton>
                <PlayArrowIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
              <SideBarButton>
                <SettingsIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
            </Box>
          </DevPanel>
        </Box>

        <PanelGroup direction="horizontal">
          <Panel className="Panel" defaultSize={20} maxSize={40} minSize={10}>
            <DevPanel>
              <RichTreeView items={exampleFiles}></RichTreeView>
            </DevPanel>
          </Panel>
          <PanelResizeHandle />
          <Panel defaultSize={80}>
            <PanelGroup direction="vertical">
              <Panel defaultSize={80}>
                <PanelGroup direction="vertical">
                  <Panel minSize={10} className="Panel" defaultSize={70}>
                    <DevPanel>
                      <CodeMirror
                        value={code}
                        height="100%"
                        extensions={extensions}
                        onChange={onChange}
                      />
                    </DevPanel>
                  </Panel>
                  <PanelResizeHandle />
                  <Panel minSize={10} defaultSize={30}>
                    <DevPanel>
                      <DevTerminal ref={termRef}/>
                      <TextField
                        label="Command"
                        value={command}
                        onChange={(event) => setCommand(event.target.value)}
                      ></TextField>
                      <Button
                        onClick={handleExecuteCommand}
                      >
                        Execute
                      </Button>
                    </DevPanel>
                  </Panel>
                </PanelGroup>
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </Box>
      <Box sx={{ height: "30px", flexShrink: 0 }}>
        <DevPanel />
      </Box>
    </Box>
  );
}

export default Dev;

const exampleFiles: TreeViewBaseItem[] = [
  {
    label: "src-tauri",
    id: "src-tauri",
    children: [{ label: "Cargo.toml", id: "src-tauri/Cargo.toml" }],
  },
  {
    label: "README.md",
    id: "README.md",
  },
];
