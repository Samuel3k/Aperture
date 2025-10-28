import { Box, Button, TextField } from "@mui/material";
import { open, save } from "@tauri-apps/plugin-dialog";
import { error } from "@tauri-apps/plugin-log";
import { enqueueSnackbar } from "notistack";
import { useState } from "react";
import { useNavigate } from "react-router";

import { ConfigEditor } from "../components/development/config/ConfigEditor";
import apiClient from "../utils/api/ApiClientFactory";

function ClientConfigEdit() {
  const navigate = useNavigate();

  const [content, setContent] = useState<string>("");
  const [configPath, setConfigPath] = useState<string>("");
  const [saved, setSaved] = useState<boolean>(true);
  const [isValid, setIsValid] = useState<boolean>(true);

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
          autoCorrect="off"
          autoCapitalize="none"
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
          saved={saved}
          setSaved={setSaved}
          isValid={isValid}
          setIsValid={setIsValid}
          validate={apiClient.validateConfig}
        />
      </Box>
      <Box sx={{ flexGrow: 1, marginTop: "16px", display: "flex", flexDirection: "row", gap: "16px", alignItems: "center", }}>
      <Button
        onClick={handleSave}
        disabled={saved || !isValid}
        variant="contained"
      >
        Save
      </Button>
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
    </Box>
  );

  async function handlePickFile() {
    const file = await open({
      multiple: false,
      directory: false,
      extensions: ["toml"],
    });
    if (file) {
      setConfigPath(file);
      loadConfig(file);
    }
  }

  async function handleCreateDefault() {
    const path = await save({
      defaultPath: "client.toml",
      filters: [
        {
          name: "Config",
          extensions: ["toml", ""],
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
        enqueueSnackbar("Error loading config: " + e, { variant: "error" });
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
          .catch((e) => {
            enqueueSnackbar("Error reading default config: " + e, {
              variant: "error",
            });
          })
      )
      .catch((e) => {
        enqueueSnackbar("Error creating default config: " + e, {
          variant: "error",
        });
      });
  }
  function handleSave(): void {
    apiClient.commitConfig()
      .then(() => {
        enqueueSnackbar("Saved successfully", { variant: "success" });
        setSaved(true);
      })
      .catch((e) => {
        enqueueSnackbar(`Error saving config: ${e.toString()}`, { variant: "error"});
      });
  }
}
export default ClientConfigEdit;
