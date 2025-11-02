import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useState } from "react";

interface CreateNodeDialogProps {
  open: boolean;
  type: "file" | "directory";
  onClose: () => void;
  onCreate: (name: string) => void;
}

function CreateNodeDialog({
  open,
  type,
  onClose,
  onCreate,
}: CreateNodeDialogProps) {
  const [name, setName] = useState("");

  const handleCreate = () => {
    if (name) {
      onCreate(name);
      setName("");
      onClose();
    }
  };

  const handleClose = () => {
    setName("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>Create new {type}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Please enter the name for the new {type}.
        </DialogContentText>
        <TextField
          autoFocus
          margin="dense"
          label={`${type} name`}
          type="text"
          fullWidth
          autoCorrect="off"
          autoCapitalize="none"
          variant="standard"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          slotProps={{
            htmlInput: { "data-testid": "node-name-input" },
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} data-testid="cancel-create-node-button">Cancel</Button>
        <Button onClick={handleCreate} disabled={!name} data-testid="create-node-button">
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CreateNodeDialog;
