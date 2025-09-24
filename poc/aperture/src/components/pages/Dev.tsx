// eslint-disable-next-line simple-import-sort/imports
import "../../App.css";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";

import { RichTreeView } from "@mui/x-tree-view/RichTreeView"
import { TreeViewBaseItem } from '@mui/x-tree-view/models';
import React from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import Editor from "react-simple-code-editor";

function Dev() {
  const [code, setCode] = React.useState(
    `function add(a, b) {\n  return a + b;\n}`
  );
  return (
    <main className="Container">
      <PanelGroup direction="horizontal">
        <Panel className="Panel" maxSize={40} minSize={10}>
          <RichTreeView
            items={exampleFiles}
          ></RichTreeView>
        </Panel>
        <PanelResizeHandle className="ResizeHandleOuter">
          <div className=".ResizeHandleInner">
            <svg className="Icon" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M8,18H11V15H2V13H22V15H13V18H16L12,22L8,18M12,2L8,6H11V9H2V11H22V9H13V6H16L12,2Z"
              />
            </svg>
          </div>
        </PanelResizeHandle>
        <Panel>
          <PanelGroup direction="vertical">
            <Panel minSize={10} className="Panel">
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
            </Panel>
            <PanelResizeHandle className="ResizeHandleOuter">
              <div className=".ResizeHandleInner">
                <svg className="Icon" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M8,18H11V15H2V13H22V15H13V18H16L12,22L8,18M12,2L8,6H11V9H2V11H22V9H13V6H16L12,2Z"
                  />
                </svg>
              </div>
            </PanelResizeHandle>
            <Panel className="terminal" minSize={10}>
              dev@devcontainer:~/projects/exampleproject$ _
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
    </main>
  );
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
