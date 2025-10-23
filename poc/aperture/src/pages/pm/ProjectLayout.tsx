import { Box } from "@mui/material";
import { Outlet } from "react-router";

import { AvatarMenu } from "../../components/general/AvatarMenu";
import { ProjectSidebar } from "./ProjectSidebar";

const ProjectLayout = () => {
  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <ProjectSidebar />

      {/* Main Content Wrapper */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          height: "100vh",
          overflowY: "auto",
          position: "relative",
          p: 4,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <Box sx={{ position: "absolute", top: 24, right: 24, zIndex: 1 }}>
          <AvatarMenu />
        </Box>
        {/* Outlet renders the matched child route component */}
        <Outlet />
      </Box>
    </Box>
  );
};

export default ProjectLayout;