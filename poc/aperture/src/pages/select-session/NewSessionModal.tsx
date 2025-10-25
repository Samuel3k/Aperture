import { Box, Button, Modal, TextField, Typography } from "@mui/material";
import { open } from "@tauri-apps/plugin-dialog";
import { readTextFile } from "@tauri-apps/plugin-fs";
import { useState } from "react";

import { ConfigEditor } from "../../components/development/config/ConfigEditor";
import apiClient from "../../utils/api/ApiClientFactory";
import { useNavigate } from "react-router";
import { enqueueSnackbar } from "notistack";

type NewSessionModalProps = {
  modalOpen: boolean;
  onClose: () => void;
};

const NewSessionModal = ({ modalOpen, onClose }: NewSessionModalProps) => {
  const [sessionName, setSessionName] = useState("");
  const [configContent, setConfigContent] = useState("");
  const navigate = useNavigate();

  function clearContents() {
    setSessionName("");
    setConfigContent("");
  }

  function closeModal(): void {
    clearContents();
    onClose();
  }

  return (
    <Modal open={modalOpen} onClose={closeModal}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          bgcolor: "background.paper",
          border: "1px solid #333",
          borderRadius: 2,
          p: 4,
          height: "80%",
          width: "60%",
        }}
      >
        <Typography
          id="create-project-modal-title"
          variant="h5"
          component="h2"
          sx={{ mb: 2 }}
        >
          Create New Session
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            height: "90%",
            gap: "20px",
          }}
        >
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "row", gap: "20px" }}>
              <Typography variant="h6">Nix configuration</Typography>
              <Button onClick={handlePickFile} variant="contained">
                Load config from file
              </Button>
            </Box>

            <ConfigEditor
              content={configContent}
              setContent={(x: string) => new Promise(() => setConfigContent(x))}
              trackChanges={false}
            ></ConfigEditor>
            <Button
              onClick={handleSave}
              variant="contained"
              sx={{ mt: 1, alignSelf: "flex-start" }}
            >
              Save
            </Button>
            <Button
              onClick={closeModal}
              variant="contained"
              sx={{ alignSelf: "flex-start" }}
              color="error"
            >
              Cancel
            </Button>
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              width: "40%",
              gap: "20px",
            }}
          >
            <TextField
              label="Session name"
              value={sessionName}
              onChange={(event) => setSessionName(event.target.value)}
              aria-label="config-name-input"
              slotProps={{
                htmlInput: {
                  "data-testid": "config-name-input",
                },
              }}
            ></TextField>
          </Box>
        </Box>
      </Box>
    </Modal>
  );

  async function handleSave() {
    apiClient.createSession(sessionName, configContent) // TODO: pass project here (or does only rust know this?)
      .then(() => {
        closeModal();
        navigate("/select-view");
      })
      .catch((e: Error) => enqueueSnackbar(`Error creating session: ${e.message}`, {variant: "error"}))
  }

  async function handlePickFile() {
    const file = await open({
      multiple: false,
      directory: false,
      filters: [
        {
          name: "Nix Config files",
          extensions: ["nix"],
        },
        {
          name: "All files",
          extensions: ["*"],
        },
      ],
    });
    if (typeof file == "string") {
      const text = await readTextFile(file);
      setConfigContent(text);
    }
  }
};
export default NewSessionModal;
