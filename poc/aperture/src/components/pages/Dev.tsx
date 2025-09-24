// eslint-disable-next-line simple-import-sort/imports
import "./Dev.css";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";

import { RichTreeView } from "@mui/x-tree-view/RichTreeView"
import { TreeViewBaseItem } from '@mui/x-tree-view/models';
import React from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import Editor from "react-simple-code-editor";
import { styled, useTheme } from "@mui/material/styles";
import { Box } from "@mui/material";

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
        <PanelResizeHandle>
        </PanelResizeHandle>
        <Panel>
          <PanelGroup direction="vertical">
            <Panel minSize={10} className="Panel">
              <DevPanel>


                <Editor
                  value={code}
                  onValueChange={(code) => setCode(code)}
                  highlight={(code) => highlight(code, languages.js)}
                  padding={10}
                  style={{
                    fontFamily: '"Fira code", "Fira Mono", monospace',
                    fontSize: 12,
                  }}
                />
              </DevPanel>
            </Panel>
            <PanelResizeHandle>
            </PanelResizeHandle>
            <Panel className="terminal" minSize={10}>
              <DevPanel>
                dev@devcontainer:~/projects/exampleproject$ _
              </DevPanel>
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
      </Box>
      <Box sx={{ height: "30px"}}>
          <DevPanel></DevPanel>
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
{
  /* <main className=".Container">
        <PanelGroup direction="horizontal">
            <Panel className=".Panel">
                left
            </Panel>
            <PanelResizeHandle className=".ResizeHandleOuter">
          <div className=".ResizeHandleInner">
            <svg className=".Icon" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M8,18H11V15H2V13H22V15H13V18H16L12,22L8,18M12,2L8,6H11V9H2V11H22V9H13V6H16L12,2Z"
              />
            </svg>
          </div>
        </PanelResizeHandle>
            <Panel className=".Panel">
                <PanelGroup direction="vertical">
                    <Panel className=".Panel">
                        Top
                    </Panel>
                    <Panel>Bot</Panel>
                </PanelGroup>
            </Panel>
        </PanelGroup>
    </main> */
}
