import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { FC, useState } from "react";

// --- MOCK DATA ---
const mockUsers = [
  { id: 1, name: "Andreas Tsatsanis" },
  { id: 2, name: "Daniel Rachev" },
  { id: 3, name: "Kiril Panayotov" },
  { id: 4, name: "Samuel van den Houten" },
];

interface NewIssueModalProps {
  open: boolean;
  onClose: () => void;
}

const NewIssueModal: FC<NewIssueModalProps> = ({ open, onClose }) => {
  // --- State Management for Form Fields ---
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignees, setAssignees] = useState<typeof mockUsers>([]);
  const [weight, setWeight] = useState<number | string>("");

  const cleanState = () => {
    setTitle("");
    setDescription("");
    setAssignees([]);
    setWeight("");
  }

  const handleClose = () => {
    cleanState();
    onClose();
  }

  const handleCreateIssue = () => {
    console.log({
      title,
      description,
      assignees: assignees.map((a) => a.id),
      weight,
    });
    cleanState();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: {
          sx: {
            bgcolor: "background.paper",
            border: "1px solid #333",
            color: "white",
            backgroundImage: "none",
          },
        },
      }}
    >
      <DialogTitle variant="h5" sx={{ fontWeight: "bold" }}>
        New Issue
      </DialogTitle>
      <DialogContent
        sx={{
          display: "flex",
          gap: 4,
          p: 3,
        }}
      >
        {/* Left Side: Title and Description */}
        <Box sx={{ flex: 3, display: "flex", flexDirection: "column", gap: 2 }}>
          <Box>
            <Typography gutterBottom>Title (required)</Typography>
            <TextField
              fullWidth
              autoCorrect="off"
              autoCapitalize="none"
              variant="outlined"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </Box>
          <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
            <Typography gutterBottom>Description</Typography>
            <TextField
              fullWidth
              variant="outlined"
              autoCorrect="off"
              autoCapitalize="none"
              multiline
              rows={12}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a comment here..."
              sx={{ flexGrow: 1 }}
            />
          </Box>
        </Box>

        {/* Right Side: Metadata */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
          <Box>
            <Typography gutterBottom>Status</Typography>
            <Typography variant="body2" color="rgba(255, 255, 255, 0.7)">
              Open
            </Typography>
          </Box>

          <Box>
            <Typography gutterBottom>Assignees</Typography>
            <Autocomplete
              multiple
              options={mockUsers}
              getOptionLabel={(option) => option.name}
              onChange={(_event, newValue) => {
                setAssignees(newValue);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="outlined"
                  autoCorrect="off"
                  autoCapitalize="none"
                  placeholder="Select assignees"
                />
              )}
            />
          </Box>

          <Box>
            <Typography gutterBottom>Weight</Typography>
            <TextField
              type="number"
              variant="outlined"
              value={weight}
              autoCorrect="off"
              autoCapitalize="none"
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Enter a number"
              sx={{
                "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                  {
                    filter: "invert(1)",
                  },
              }}
              slotProps={{
                input: {
                  inputProps: { min: 0 },
                },
              }}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={handleClose} variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleCreateIssue} variant="contained">
          Create issue
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewIssueModal;
