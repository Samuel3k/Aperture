import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { AvatarMenu } from "../../components/general/AvatarMenu";
import { Project } from "../../types/Project";
import apiClient from "../../utils/api/ApiClientFactory";
import { NewProjectModal } from "./NewProjectModal";

// Mock data for projects
const ProjectSelection = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleProjectClick = (name: string) => {
    localStorage.setItem("selectedProject", name);
    navigate("/select-session");
  };
  const handleDelete = (projectId: string) => {
    apiClient
      .deleteProject(projectId)
      .then(() => {
        setProjects(projects.filter((p) => p.name !== projectId));
        enqueueSnackbar("Project deleted successfully", { variant: "success" });
      })
      .catch((err) => {
        enqueueSnackbar(`Error deleting project: ${err.message}`, {
          variant: "error",
        });
      });
  };

  const handleRefresh = () => {
    apiClient.requestProjects();
    enqueueSnackbar("Projects refreshed", { variant: "info" });
  };

  console.log(projects);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    // Subscribe to project updates
    apiClient
      .onProjectsUpdate((newProjects) => {
        setProjects(newProjects);
      })
      .then((unlistenFn) => {
        unsubscribe = unlistenFn;
      })
      .catch((err) => {
        enqueueSnackbar(
          `Error subscribing to project updates: ${err.message}`,
          {
            variant: "error",
          }
        );
      });

    apiClient.requestProjects();

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        width: "100%",
        p: 4,
      }}
    >
      <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
        <AvatarMenu />
      </Box>

      <Box
        sx={{
          width: 500,
          backgroundColor: "rgba(20, 20, 20, 0.8)",
          borderRadius: 2,
          border: "1px solid #333",
          padding: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography variant="h5" sx={{ color: "white", fontWeight: "bold" }}>
            Select a Project
          </Typography>
          <Box>
            <IconButton onClick={handleRefresh} sx={{ mr: 1 }}>
              <RefreshIcon />
            </IconButton>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenModal}
            >
              New Project
            </Button>
          </Box>
        </Box>
        <Divider sx={{ backgroundColor: "#333" }} />
        <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
          <List>
            {projects.map((project) => (
              <ListItem
                key={project.name}
                disablePadding
                secondaryAction={
                  <IconButton
                    data-testid={`delete-project-${project.name}`}
                    edge="end"
                    aria-label="delete"
                    onClick={() => handleDelete(project.name)}
                  >
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemButton
                  onClick={() => handleProjectClick(project.name)}
                >
                  <ListItemText primary={project.name} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>

      <NewProjectModal open={isModalOpen} onClose={handleCloseModal} />
    </Box>
  );
};

export default ProjectSelection;
