// eslint-disable-next-line simple-import-sort/imports
import "./Dev.css";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/themes/prism.css";

import { useNavigate } from "react-router";

import { RichTreeView } from "@mui/x-tree-view/RichTreeView";
import { TreeViewBaseItem } from "@mui/x-tree-view/models";
import React from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import Editor from "react-simple-code-editor";
import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SettingsIcon from "@mui/icons-material/Settings";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import HomeIcon from "@mui/icons-material/Home";

import { DevTerminal } from "../../components/DevTerminal";
import { SideBarButton } from "../../components/SideBarButton";

function Dev() {
  const navigate = useNavigate();

  const [code, setCode] = React.useState(
    `function add(a, b) {\n  return a + b;\n}`
  );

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
              <SideBarButton onClick={() => navigate(-1)}>
                <ArrowBackIcon sx={{ fontSize: 35 }} />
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
              <Panel minSize={10} className="Panel" defaultSize={70}>
                <DevPanel>
                  <Editor
                    value={code}
                    onValueChange={(code) => setCode(code)}
                    highlight={lineNumbers}
                    padding={10}
                    textareaId="codeArea"
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 12,
                      height: "100%",
                      overflow: "auto",
                    }}
                    className="editor"
                  />
                </DevPanel>
              </Panel>
              <PanelResizeHandle />
              <Panel minSize={10} defaultSize={30}>
                <DevPanel>
                  <DevTerminal />
                </DevPanel>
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

const DevPanel = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  height: "100%",
  width: "100%",
  borderColor: theme.palette.divider,
  borderWidth: 1,
  borderStyle: "solid",
  overflow: "hidden",
}));

function lineNumbers(code: string) {
  return highlight(code, languages.js)
    .split("\n")
    .map(
      (line: string, index: number) =>
        `<span class='editorLineNumber'>${index + 1}</span>${line}`
    )
    .join("\n");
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
