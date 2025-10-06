import AssignmentIcon from "@mui/icons-material/Assignment";
import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box, IconButton, styled } from "@mui/material";
import { useNavigate } from "react-router";

const SideBarButton = styled(IconButton)(() => ({
  borderRadius: 8,
  margin: "8px 0",
  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
}));

const ProjectSidebar = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        width: "80px",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        py: 2,
        backgroundColor: "rgba(20, 20, 20, 0.8)",
        borderRight: "1px solid #333",
      }}
    >
      <SideBarButton onClick={() => navigate("/select-project")}>
        <HomeIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
      <SideBarButton onClick={() => navigate("/pm")}>
        <AssignmentIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
      <SideBarButton onClick={() => navigate("/members")}>
        <PeopleIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
      <SideBarButton onClick={() => navigate("/settings")}>
        <SettingsIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
    </Box>
  );
};

export default ProjectSidebar;
