import "./Dev.css";

import HomeIcon from "@mui/icons-material/Home";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box, Button, TextField } from "@mui/material";
import { listen } from "@tauri-apps/api/event";
import { enqueueSnackbar } from "notistack";
import { useEffect, useRef, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useNavigate } from "react-router";

import CodeEditor from "../../components/development/CodeEditor";
import { DevPanel } from "../../components/development/DevPanel";
import {
  DevTerminal,
  DevTerminalHandle,
} from "../../components/development/DevTerminal";
import FileSystem from "../../components/development/filesystem/FileSystem";
import { SideBarButton } from "../../components/general/SideBarButton";
import { FileSystemNode } from "../../types/FileSystem";
import apiClient from "../../utils/api/ApiClientFactory";

function Dev() {
  const navigate = useNavigate();

  const [activeFile, setActiveFile] = useState<FileSystemNode | null>(null);

  const termRef = useRef<DevTerminalHandle>(null);

  const [command, setCommand] = useState("");

  const handleHome = () => {
    apiClient.disconnectFromSession();
    navigate("/select-project");
  };

  const handleExecuteCommand = () => {
    apiClient
      .executeCommand(command)
      .catch((e: Error) =>
        enqueueSnackbar(`Error executing command: ${e.message}`, {
          variant: "error",
        })
      );
    setCommand("");
  };

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function setupListener() {
      unlisten = await listen<string>("terminalout", (event) => {
        termRef.current?.write(event.payload);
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
        {/* --- Sidebar --- */}
        <Box sx={{ width: "70px", display: "flex" }}>
          <DevPanel>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <SideBarButton onClick={handleHome}>
                <HomeIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
              <SideBarButton
                disabled={!activeFile || !activeFile.path}
                onClick={() => apiClient.executeCode(activeFile?.path ?? "")}
              >
                <PlayArrowIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
              <SideBarButton>
                <SettingsIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
            </Box>
          </DevPanel>
        </Box>

        {/* --- Content --- */}
        <PanelGroup direction="horizontal">
          {/* --- Left content: File System --- */}
          <Panel className="Panel" defaultSize={20} maxSize={40} minSize={10}>
            <FileSystem onSetActiveFile={setActiveFile} />
          </Panel>

          <PanelResizeHandle />

          {/* --- Right content --- */}
          <Panel defaultSize={80}>
            <PanelGroup direction="vertical">
              <Panel defaultSize={80}>
                <PanelGroup direction="vertical">
                  {/* --- Code Editor --- */}
                  <Panel minSize={10} className="Panel" defaultSize={70}>
                    <DevPanel>
                      <Box sx={{ height: "100%", overflow: "scroll" }}>
                        <CodeEditor activeFile={activeFile} />
                      </Box>
                    </DevPanel>
                  </Panel>

                  <PanelResizeHandle />

                  {/* --- Dev Terminal --- */}
                  <Panel minSize={10} defaultSize={30}>
                    <DevPanel
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        overflow: "hidden",
                      }}
                    >
                      <DevTerminal ref={termRef} />
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          margin: "16px",
                          gap: "10px",
                        }}
                      >
                        <TextField
                          label="Command"
                          autoCorrect="off"
                          autoCapitalize="none"
                          value={command}
                          onChange={(event) => setCommand(event.target.value)}
                          sx={{ width: "600px" }}
                        ></TextField>
                        <Button onClick={handleExecuteCommand}>Execute</Button>
                      </Box>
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
