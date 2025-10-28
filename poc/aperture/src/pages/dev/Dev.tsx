import "./Dev.css";

import HomeIcon from "@mui/icons-material/Home";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box } from "@mui/material";
import { listen } from "@tauri-apps/api/event";
import { enqueueSnackbar } from "notistack";
import { useEffect, useRef, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useNavigate } from "react-router";

import CodeEditor from "../../components/development/CodeEditor";
import { CommandPrompt } from "../../components/development/CommandPrompt";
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

  


  const handleHome = () => {
    apiClient.disconnectFromSession();
    navigate("/select-project");
  };

const onExecute = (command: string) => {
    apiClient
      .executeCommand(command)
      .catch((e: Error) =>
        enqueueSnackbar(`Error executing command: ${e.message}`, {
          variant: "error",
        }),
      );
  };

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function setupListener() {
      unlisten = await listen<string>("terminalout", (event) => {
        termRef.current?.writeln(event.payload);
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
              {/* <SideBarButton
                disabled={!activeFile || !activeFile.path}
                onClick={() => apiClient.executeCode(activeFile?.path ?? "")}
              >
                <PlayArrowIcon sx={{ fontSize: 35 }} />
              </SideBarButton>
              <SideBarButton>
                <SettingsIcon sx={{ fontSize: 35 }} />
              </SideBarButton> */}
            </Box>
          </DevPanel>
        </Box>

        <PanelGroup direction="horizontal">
          <Panel className="Panel" defaultSize={20} maxSize={40} minSize={10}>
            <FileSystem onSetActiveFile={setActiveFile} />
          </Panel>

          <PanelResizeHandle />

          <Panel defaultSize={80}>
            <PanelGroup direction="vertical">
              <Panel defaultSize={80}>
                <DevPanel
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100%", // fill the panel vertically
                  }}
                >
                  <Box sx={{ flex: 1, overflow: "auto" }}>
                    <CodeEditor activeFile={activeFile} />
                  </Box>
                  <DevPanel
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      height: "194px",
                      overflow: "hidden",
                    }}
                  >
                    <DevTerminal ref={termRef} />
                  </DevPanel>
                  <DevPanel
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      height: "25px",
                      overflow: "hidden",
                    }}
                  >
                    <CommandPrompt onExecute={onExecute} />
                  </DevPanel>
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

export default Dev;
