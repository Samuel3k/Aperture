import "./Dev.css";

import HomeIcon from "@mui/icons-material/Home";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box } from "@mui/material";
import { useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useNavigate } from "react-router";


import CodeEditor from "../../components/development/CodeEditor";
import { DevPanel } from "../../components/development/DevPanel";
import { DevTerminal } from "../../components/development/DevTerminal";
import FileSystem from "../../components/development/filesystem/FileSystem";
import { SideBarButton } from "../../components/general/SideBarButton";
import { FileSystemNode } from "../../types/FileSystem";
import apiClient from "../../utils/api/ApiClientFactory";

function Dev() {
  const navigate = useNavigate();

  const [activeFile, setActiveFile] = useState<FileSystemNode | null>(null);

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
              <SideBarButton onClick={() => navigate("/select-project")}>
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
                    <DevPanel>
                      <DevTerminal />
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
