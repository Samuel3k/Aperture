// eslint-disable-next-line simple-import-sort/imports
import "./Dev.css";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import 'prismjs/themes/prism.css';


import { RichTreeView } from "@mui/x-tree-view/RichTreeView"
import { TreeViewBaseItem } from '@mui/x-tree-view/models';
import React from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import Editor from "react-simple-code-editor";
import { styled, useTheme } from "@mui/material/styles";
import { Box, IconButton } from "@mui/material";
import SettingsIcon from '@mui/icons-material/Settings';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { XTerm } from 'react-xtermjs'
import { DevTerminal } from "../components/DevTerminal";

function Dev() {
  const [code, setCode] = React.useState(
    `function add(a, b) {\n  return a + b;\n}`
  );
  return (
    <main className="Container">
    <Box sx={{ 
        display: "flex", 
        flexDirection: "column", 
        width: "100%", 
        height: "100%"}}>
    
      <Box sx={{ 
        display: "flex", 
        flexDirection: "row", 
        width: "100%", 
        height: "100%"}}>
        <Box sx={{ width: "70px"}}>
          <DevPanel>
            <Box sx={{ flexDirection: "column" }}>
            <SideBarButton>
                <PlayArrowIcon sx={{ fontSize: 65}}/>
              </SideBarButton>
              <SideBarButton>
                <SettingsIcon sx={{ fontSize: 65}}/>
              </SideBarButton>
            </Box>
          </DevPanel>
        </Box>

      <PanelGroup direction="horizontal">
        <Panel className="Panel" maxSize={40} minSize={10}>
          <DevPanel>
            <RichTreeView
              items={exampleFiles}
            ></RichTreeView>
          </DevPanel>
        </Panel>
        <PanelResizeHandle/>
        <Panel>
          <PanelGroup direction="vertical">
            <Panel minSize={10} className="Panel">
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
                  }}
                  className="editor"
                />
              </DevPanel>
            </Panel>
            <PanelResizeHandle/>
            <Panel minSize={10}>
              <DevPanel>
                <DevTerminal/>
              </DevPanel>
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
      </Box>
      <Box sx={{ height: "30px"}}>
          <DevPanel/>
        </Box>
      </Box>
    </main>
  );
}

const DevPanel = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  height: "100%",
  width: "100%",
  borderColor: theme.palette.divider,
  borderWidth: 1,
  borderStyle: "solid",
}));

const SideBarButton = styled(IconButton)(() => ({
  boxShadow: "none"
}));

function lineNumbers(code: string) {
  return highlight(code, languages.js)
    .split("\n")
    .map((line: string, index: number) => `<span class='editorLineNumber'>${index + 1}</span>${line}`)
    .join("\n")
}

export default Dev;
const exampleFiles: TreeViewBaseItem[] = [
  {
    label: 'src-tauri',
    id: 'src-tauri',
    children: [
      { label: 'Cargo.toml', id: 'src-tauri/Cargo.toml' },
    ],
  },
  {
    label: 'README.md',
    id: 'README.md',
  }
]