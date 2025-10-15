import { Box, Button, Modal, TextField, Typography } from "@mui/material";
import { useState } from "react"
import { ConfigEditor } from "../../components/ConfigEditor";

type NewSessionModalProps = {
    open: boolean,
    onClose: () => void
}

const NewSessionModal = ({ open, onClose }: NewSessionModalProps) => {
    const [sessionName, setSessionName] = useState("");
    const [configContent, setConfigContent] = useState("");
    return (<Modal
        open={open}
        onClose={onClose}
    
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
          variant="h6"
          component="h2"
          sx={{ mb: 2 }}
        >
          Create New Project
        </Typography>
        <Box
            sx={{ display: "flex", flexDirection: "row", height: "90%", gap: "20px" }}
        >
            <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <TextField
                    label="Session name"
                    content={sessionName}
                    onChange={(event) => setSessionName(event.target.value)}
                ></TextField>
                <Button
                sx={{ marginTop: "auto" }}
                variant="contained"
                >
                    Save session
                </Button>
            </Box>
            <Box sx={{ width: "100%" }}>
                <ConfigEditor
                    content={configContent}
                    setContent={(x: string) => new Promise(() => setConfigContent(x))}
                    save={() => new Promise(() => {})}
                    validate={() => new Promise(() => {})}


                >

                </ConfigEditor>
            </Box>
        </Box>
        </Box>
    </Modal>)
}
export default NewSessionModal;