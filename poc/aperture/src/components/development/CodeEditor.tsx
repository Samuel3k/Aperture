import { javascript } from "@codemirror/lang-javascript";
import { Annotation, EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  hoverTooltip,
  keymap,
  ViewUpdate,
} from "@codemirror/view";
import { useTheme } from "@mui/material";
import { dracula } from "@uiw/codemirror-theme-dracula";
import CodeMirror from "@uiw/react-codemirror";
import { enqueueSnackbar } from "notistack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import apiClient from "../../utils/api/ApiClientFactory";

// Used to distinguish between user edits and remote updates
const remoteAnnotation = Annotation.define<boolean>();

interface CodeEditorProps {
  activeFile: FileSystemNode | null;
}

function CodeEditor({ activeFile }: CodeEditorProps) {
  const theme = useTheme();
  const [code, setCode] = useState("");
  const viewRef = useRef<EditorView | null>(null);

  // Effect for opening/closing files
  useEffect(() => {
    if (!activeFile) {
      setCode("");
      return;
    }

    const controller = new AbortController();

    const requestFile = async () => {
      try {
        await apiClient.openFile(activeFile.path);
        const content = await apiClient.syncFile(activeFile.path);

        if (!controller.signal.aborted) {
          setCode(content);
        }
      } catch (err: any) {
        enqueueSnackbar(`Error opening file: ${err.message}`, {
          variant: "error",
        });
      }
    };

    requestFile();

    // Cleanup: close the file when the component unmounts or the active file changes
    return () => {
      controller.abort();
      apiClient.closeFile(activeFile.path).catch(console.error);
    };
  }, [activeFile]);

  // Effect for handling remote updates
  useEffect(() => {
    if (!activeFile) return;

    let unsubscribe: (() => void) | undefined;

    const handleRemoteUpdate = (update: FileUpdatePayload) => {
      // Ensure the update is for the currently active file
      if (update.path !== activeFile.path) return;

      const view = viewRef.current;
      if (!view) return;

      let transaction;
      if (update.type === "add") {
        transaction = {
          changes: { from: update.offset, insert: update.content },
        };
      } else {
        transaction = {
          changes: { from: update.start, to: update.end },
        };
      }

      // Dispatch the change to the editor, marking it as a remote transaction
      view.dispatch({
        ...transaction,
        annotations: remoteAnnotation.of(true),
      });
    };

    apiClient
      .onFileUpdate(handleRemoteUpdate)
      .then((unlistenFn) => {
        unsubscribe = unlistenFn;
      })
      .catch((err) =>
        enqueueSnackbar(`Error subscribing to file updates: ${err.message}`, {
          variant: "error",
        })
      );

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [activeFile]);

  const handleRefresh = useCallback(async () => {
    if (!activeFile || !viewRef.current) {
      console.error("No active file to refresh.", { variant: "warning" });
      return;
    }

    const view = viewRef.current;

    try {
      const content = await apiClient.syncFile(activeFile.path);

      console.log("New content:", content);

      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: content },
        annotations: remoteAnnotation.of(true),
      });
    } catch (err: any) {
      console.error(`Error refreshing file: ${err.message}`, {
        variant: "error",
      });
    }
  }, [activeFile]);

  const onChange = useCallback(
    (value: string, viewUpdate: ViewUpdate) => {
      // First, update the local state.
      setCode(value);

      if (!activeFile) return;

      // Check if the change came from a remote source. If so, don't send it back.
      if (
        viewUpdate.transactions.some((tr) => tr.annotation(remoteAnnotation))
      ) {
        return;
      }

      // Iterate over the changes and send them to the backend.
      viewUpdate.changes.iterChanges((fromA, toA, _fromB, _toB, inserted) => {
        console.log(fromA, toA, _fromB, _toB, inserted);

        const update: FileUpdatePayload = inserted.length
          ? {
              type: "add",
              path: activeFile.path,
              offset: fromA,
              content: inserted.toString(),
            }
          : {
              type: "remove",
              path: activeFile.path,
              start: fromA,
              end: toA,
            };
        apiClient.updateFileContent(update).catch(console.error);
      });
    },
    [activeFile]
  );

  const handleCreateEditor = useCallback(
    (view: EditorView, _state: EditorState) => {
      viewRef.current = view;
    },
    []
  );

  const editorTheme = useMemo(
    () =>
      EditorView.theme({
        "&": {
          fontSize: "12px",
          fontFamily: '"JetBrains Mono", monospace',
          height: "100%",
          backgroundColor: theme.palette.background.paper + " !important",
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
        ".cm-tooltip-definition a": {
          cursor: "pointer",
          color: "#90caf9",
          textDecoration: "underline",
        },
      }),
    [theme]
  );

  const hoverExtension = useMemo(() => {
    return hoverTooltip(async (view, pos, side) => {
      // Get the word at the hovered position
      const { from, to, number, text } = view.state.doc.lineAt(pos);
      let start = pos,
        end = pos;
      while (start > from && /\w/.test(text[start - from - 1])) start--;
      while (end < to && /\w/.test(text[end - from])) end++;
      if ((start === pos && side < 0) || (end === pos && side > 0)) return null;

      const hoveredWord = text.slice(start - from, end - from);
      if (!hoveredWord || !activeFile) return null;

      try {
        const definition = (await apiClient.hoverWord(
          activeFile.path,
          number - 1,
          start - from
        )) as {
          pathDefined: string;
          lineDefined: number;
          start: number;
          end: number;
        } | null;

        if (!definition || definition.pathDefined !== activeFile.path) {
          return null;
        }

        return {
          pos: start,
          end: end,
          above: true,
          create() {
            const dom = document.createElement("div");
            dom.className = "cm-tooltip-definition";

            const link = document.createElement("a");
            link.textContent = "Go to definition.";
            link.onclick = () => {
              const line = view.state.doc.line(definition.lineDefined + 1);
              const newPosition = line.from + definition.start;

              view.dispatch({
                selection: {
                  anchor: newPosition,
                  head: newPosition,
                }
              });
            };

            dom.appendChild(link);
            return { dom };
          },
        };
      } catch (error) {
        console.error("Error fetching definition:", error);
        return null;
      }
    });
  }, [activeFile]);

  const keymapExtension = useMemo(
    () =>
      keymap.of([
        {
          key: "Alt-r",
          run: () => {
            handleRefresh();
            return true;
          },
        },
      ]),
    [handleRefresh]
  );

  const extensions = [
    javascript(),
    EditorView.lineWrapping,
    hoverExtension,
    dracula,
    drawSelection(),
    editorTheme,
    keymapExtension,
  ];

  return (
    <CodeMirror
      value={activeFile ? code : "// Select a file to start editing"}
      height="100%"
      extensions={extensions}
      onChange={onChange}
      onCreateEditor={handleCreateEditor}
      editable={!!activeFile}
    />
  );
}

export default CodeEditor;
