import { Box, Button, Modal, TextField, Typography } from "@mui/material";
import { FC, useState } from "react";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export const NewProjectModal: FC<NewProjectModalProps> = ({
  open,
  onClose,
}) => {
  const [projectName, setProjectName] = useState("");

  const handleCreate = () => {
    onClose();
    setProjectName("");
  };

  const handleClose = () => {
    onClose();
    setProjectName("");
  };

  return (
    <Modal
      open={open}
      aria-labelledby="create-project-modal-title"
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 400,
          bgcolor: "background.paper",
          border: "1px solid #333",
          borderRadius: 2,
          boxShadow: 24,
          p: 4,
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
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Project Name"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          autoFocus
        />
        <Box
          sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 3 }}
        >
          <Button variant="outlined" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreate}>
            Create Project
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};
