import { useState } from "react";
import { ConfigEditor } from "../components/ConfigEditor";
import apiClient from "../utils/api/ApiClientFactory";
import { Alert, Box, Button, Snackbar, TextField } from "@mui/material";
import { useNavigate } from "react-router";
import { error } from "@tauri-apps/plugin-log";
import { open, save } from "@tauri-apps/plugin-dialog";

function ClientConfigEdit() {
  const [content, setContent] = useState<string>("");
  const [configPath, setConfigPath] = useState<string>("");
  const [openError, setOpenError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        padding: "16px",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          gap: "16px",
          marginBottom: "16px",
        }}
      >
        <TextField
          variant="outlined"
          label="Config path"
          disabled
          value={configPath}
          onChange={(event) => setConfigPath(event.target.value)}
          sx={{
            width: "400px",
          }}
        ></TextField>
        <Button onClick={handlePickFile}>Pick file from system</Button>
        <Button onClick={handleCreateDefault}>Create default config</Button>
      </Box>
      <Box sx={{ height: "80%", flexGrow: 1 }}>
        <ConfigEditor
          content={content}
          setContent={async (newContent) => {
            setContent(newContent);
            apiClient.updateConfigString(newContent).catch((e) => error(e));
          }}
          save={apiClient.commitConfig}
          validate={apiClient.validateConfig}
        />
      </Box>
      <Box sx={{ height: "20%", flexGrow: 1, marginTop: "16px" }}>
        <Button
          onClick={() => {
            apiClient.endConfigSession();
            navigate("/");
          }}
          variant="contained"
        >
          Back to login
        </Button>
      </Box>
      <Snackbar
              open={openError}
              autoHideDuration={3000}
              onClose={() => setOpenError(false)}
            >
              <Alert
                onClose={() => setOpenError(false)}
                severity="error"
                variant="filled"
                sx={{ width: "100%" }}
              >
                {errorMessage}
              </Alert>
            </Snackbar>
    </Box>
  );

  async function handlePickFile() {
    const file = await open({
      multiple: false,
      directory: false,
      extensions: ["conf"],
    });
    if (file) {
      setConfigPath(file);
      loadConfig(file);
    }
  }

  async function handleCreateDefault() {
    const path = await save({
      defaultPath: "default.conf",
      filters: [
        {
          name: "Config file",
          extensions: ["conf", "toml", ""],
        },
      ],
    });
    if (path) {
      setConfigPath(path);
      createDefaultConfig(path);
    }
  }
  
  async function loadConfig(path: string) {
    apiClient.endConfigSession();
    return apiClient
      .readConfig(path)
      .then(setContent)
      .catch((e) => {
        spawnError("Error loading config: " + e);
      });
  }
  async function createDefaultConfig(path: string) {
    apiClient.endConfigSession();
    return apiClient
      .createDefaultConfig(path)
      .then(() =>
        apiClient
          .readConfig(path)
          .then(setContent)
          .catch((e) =>{
            spawnError("Error reading default config: " + e);
  }),
      )
      .catch((e) => {
        spawnError("Error creating default config: " + e);
      });
  }
  
  function spawnError(message: string) {
    setErrorMessage(message);
    setOpenError(true);
  }
}
export default ClientConfigEdit;
