import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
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
import { useNavigate } from "react-router";

import { AvatarMenu } from "../components/AvatarMenu";

// Mock data for projects
const projects = [
  { id: 1, name: "Aperture Client" },
  { id: 2, name: "Project GLaDOS" },
  { id: 3, name: "Chell's Escape Plan" },
  { id: 4, name: "Neurotoxin Delivery System" },
  { id: 5, name: "Companion Cube Redesign" },
  { id: 6, name: "Long Fall Boots Mk. II" },
  { id: 7, name: "Turret Symphony" },
  { id: 8, name: "Cake Recipe API" },
];

const ProjectSelection = () => {
  const navigate = useNavigate();

  const handleProjectClick = () => {
    navigate("/select-view");
  };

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
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            // Non-functional as per request
            onClick={() => {}}
          >
            New Project
          </Button>
        </Box>
        <Divider sx={{ backgroundColor: "#333" }} />
        <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
          <List>
            {projects.map((project) => (
              <ListItem
                key={project.id}
                disablePadding
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    // Non-functional as per request
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemButton onClick={handleProjectClick}>
                  <ListItemText primary={project.name} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>
    </Box>
  );
};

export default ProjectSelection;
