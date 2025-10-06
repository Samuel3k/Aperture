import { Box, Button, Divider, TextField, Typography } from "@mui/material";
import { useState } from "react";

import { AvatarMenu } from "../../components/AvatarMenu";
import ProjectSidebar from "./ProjectSidebar";

// --- MOCK DATA ---
const currentProject = {
  id: 1,
  name: "Project GLaDOS",
};

const ProjectSettings = () => {
  const [projectName, setProjectName] = useState(currentProject.name);

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <ProjectSidebar />

      <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
        <AvatarMenu />
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 800,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <Typography variant="h4" sx={{ color: "white", fontWeight: "bold" }}>
            Project Settings
          </Typography>

          {/* General Settings */}
          <Box
            sx={{
              backgroundColor: "rgba(20, 20, 20, 0.8)",
              borderRadius: 2,
              border: "1px solid #333",
              padding: 3,
            }}
          >
            <Typography variant="h6" gutterBottom>
              General
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography gutterBottom>Project Name</Typography>
            <TextField
              fullWidth
              variant="outlined"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Box textAlign={"right"}>
              <Button variant="contained">Save Changes</Button>
            </Box>
          </Box>

          {/* Danger Zone */}
          <Box
            sx={{
              backgroundColor: "rgba(20, 20, 20, 0.8)",
              borderRadius: 2,
              border: "1px solid #333",
              padding: 3,
              borderColor: "#8B0000",
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ color: "#f44336" }}>
              Danger Zone
            </Typography>
            <Divider sx={{ my: 2 }} />

            {/* Leave Project */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Box>
                <Typography>Leave Project</Typography>
                <Typography variant="body2" color="text.secondary">
                  You will lose access to this project and its issues.
                </Typography>
              </Box>
              <Button variant="outlined" color="warning">
                Leave Project
              </Button>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Delete Project */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography>Delete Project</Typography>
                <Typography variant="body2" color="text.secondary">
                  This action is irreversible and will delete all associated
                  data.
                </Typography>
              </Box>
              <Button variant="contained" color="error">
                Delete Project
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ProjectSettings;
