import { Autocomplete, Box, Button, Chip, Modal, TextField, Typography } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { FC, useEffect, useState } from "react";

import apiClient from "../../utils/api/ApiClientFactory";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export const NewProjectModal: FC<NewProjectModalProps> = ({
  open,
  onClose,
}) => {
  const [projectName, setProjectName] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<string[]>([]);

  const handleCreate = () => {
    apiClient
      .createProject(projectName, members)
      .then(() => {
        enqueueSnackbar("Project created successfully", { variant: "success" });
        onClose();
        setProjectName("");
        setMembers([]);
      })
      .catch((err) => {
        enqueueSnackbar(`Error creating project: ${err.message}`, {
          variant: "error",
        });
      });
    apiClient.requestProjects();
  };

  const handleClose = () => {
    onClose();
    setProjectName("");
    setMembers([]);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      const users = await apiClient.fetchUsers();
      setAvailableUsers(users);
    };

    fetchUsers();
  }, []);

  useEffect(() => {
      let unsubscribe: (() => void) | undefined;
  
      // Subscribe to users list updates
      apiClient
        .onUpdateUsers((users) => {
          setAvailableUsers(users);
        })
        .then((unlistenFn) => {
          unsubscribe = unlistenFn;
        })
        .catch((err) => {
          enqueueSnackbar(
            `Error subscribing to users list updates: ${err.message}`,
            {
              variant: "error",
            }
          );
        });

      apiClient.fetchUsers();
  
      // Cleanup on unmount
      return () => {
        if (unsubscribe) {
          unsubscribe();
        }
      };
    }, [open]);

  return (
    <Modal open={open} aria-labelledby="create-project-modal-title">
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
          autoCorrect="off"
          autoCapitalize="none"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          autoFocus
          slotProps={{
            htmlInput: {
              "data-testid": "project-name-input",
            },
          }}
          sx={{ mb: 2 }}
        />
        <Autocomplete
          multiple
          id="tags-filled"
          options={availableUsers}
          value={members}
          onChange={(_event, newValue) => {
            setMembers(newValue);
          }}
          freeSolo
          renderValue={(value: readonly string[], getTagProps) =>
            value.map((option: string, index: number) => (
              <Chip variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => (
            <TextField
              {...params}
              variant="outlined"
              label="Members"
              placeholder="Add members and press Enter"
            />
          )}
        />
        <Box
          sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 3 }}
        >
          <Button
            variant="outlined"
            onClick={handleClose}
            data-testid="cancel-create-project-button"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            data-testid="create-project-button"
          >
            Create Project
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};
