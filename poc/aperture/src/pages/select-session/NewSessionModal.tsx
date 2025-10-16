import { Box, Button, Modal, TextField, Typography } from "@mui/material";
import { useState } from "react"
import { ConfigEditor } from "../../components/ConfigEditor";
import { open } from "@tauri-apps/plugin-dialog";
import { readTextFile } from "@tauri-apps/plugin-fs";
import apiClient from "../../utils/api/ApiClientFactory";
import { SessionConfig } from "../../utils/types";

type NewSessionModalProps = {
    modalOpen: boolean,
    onClose: () => void
}

const NewSessionModal = ({ modalOpen, onClose }: NewSessionModalProps) => {
    const [sessionName, setSessionName] = useState("");
    const [configContent, setConfigContent] = useState("");
    const [maxMemory, setMaxMemory] = useState("");
    const [imageName, setImageName] = useState("");
    
    function clearContents() {
        setSessionName("");
        setConfigContent("");
        setMaxMemory("");
        setImageName("");
    }

    function closeModal(): void {
        clearContents();
        onClose();
    }
    

    return (<Modal
        open={modalOpen}
        onClose={closeModal}
    
    >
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
          width: "60%"
        }}
      >
        <Typography
          id="create-project-modal-title"
          variant="h5"
          component="h2"
          sx={{ mb: 2 }}
        >
          Create New Project
        </Typography>
        <Box
            sx={{ display: "flex", flexDirection: "row", height: "90%", gap: "20px" }}
        >
            <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: "16px" }}>
                <Box
                    sx={{ display: "flex", flexDirection: "row", gap: "20px" }}
                >
                    <Typography
                    variant="h6"
                >
                    Nix configuration
                </Typography>
                <Button
                    onClick={handlePickFile}
                    variant="contained"
                >
                    Load config from file
                </Button>
                </Box>
                
                
                <ConfigEditor
                    content={configContent}
                    setContent={(x: string) => new Promise(() => setConfigContent(x))}
                    save={save}
                    validate={validateNix}
                    trackChanges={false}
                >
                

                </ConfigEditor>
                <Button
                    onClick={closeModal}
                    variant="contained"
                    sx={{ alignSelf: "flex-start" }}
                    color="error"
                >
                    Close without saving
                </Button>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", height: "100%", width: "40%", gap: "20px" }}>
                <TextField
                    label="Session name"
                    content={sessionName}
                    onChange={(event) => setSessionName(event.target.value)}
                ></TextField>
                <TextField
                    label="Max memory usage (MiB)"
                    type="number"
                    placeholder="9999"
                    content={maxMemory}
                    onChange={(event) => setMaxMemory(event.target.value)}
                >
                </TextField>
                <TextField
                    label="Base image"
                    placeholder="ubuntu:latest"
                    content={imageName}
                    onChange={(event) => setImageName(event.target.value)}
                >
                </TextField>
            </Box>
            
        </Box>
        </Box>
    </Modal>);

    function validateNix(): Promise<void> {
        return new Promise(() => {}) //TODO
    }

    function save(): Promise<void> {
        closeModal(); //todo: only close if successful
        const s: SessionConfig = {
            name: sessionName,
            maxRam: parseInt(maxMemory, 10), //unsafe
            owner: 0n, //todo
            image: imageName
        }
        return apiClient.createSession(s)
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
            extensions: ["*"]
        }
      ],
    });
    if (typeof file == "string") {
      const text = await readTextFile(file);
      setConfigContent(text);
    }





  }
}
export default NewSessionModal;