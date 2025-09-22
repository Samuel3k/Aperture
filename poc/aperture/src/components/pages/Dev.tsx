import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import "../../App.css";
import { Group, MantineProvider, Tree, TreeNodeData, Textarea } from "@mantine/core";
import { IconChevronDown } from '@tabler/icons-react';
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import React from "react";
import Editor from "react-simple-code-editor";

function Dev() {
    const [code, setCode] = React.useState(
        `function add(a, b) {\n  return a + b;\n}`
    );
    return (
        <MantineProvider>
            <main className="Container">
                <PanelGroup direction="horizontal">
                    <Panel className="Panel" maxSize={40} minSize={10}>
                        <Tree
                            data={exampleFiles}
                            renderNode={({ node, expanded, hasChildren, elementProps }) => (
                                <Group gap={5} {...elementProps}>
                                    {hasChildren && (
                                        <IconChevronDown
                                            size={18}
                                            style={{ transform: expanded ? 'rotate(0deg)' : 'rotate(270deg)', listStyle: "none" }}
                                        />
                                    )}

                                    <span>{node.label}</span>
                                </Group>
                            )}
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
                    <Panel>
                        <PanelGroup direction="vertical">
                            <Panel minSize={10} className="Panel">
                                <Editor
                                    value={code}
                                    onValueChange={code => setCode(code)}
                                    highlight={code => highlight(code, languages.js)}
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
        </MantineProvider>


    )
}

export default Dev;
const exampleFiles: TreeNodeData[] = [
    {
        label: 'src-tauri',
        value: 'src-tauri',
        children: [
            { label: 'Cargo.toml', value: 'src-tauri/Cargo.toml' },
        ],
    },
    {
        label: 'README.md',
        value: 'README.md',
    }
]
{/* <main className=".Container">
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
    </main> */}