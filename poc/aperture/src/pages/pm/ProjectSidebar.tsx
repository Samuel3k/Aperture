import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AssignmentIcon from "@mui/icons-material/Assignment";
import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box } from "@mui/material";
import { useNavigate } from "react-router";

import { SideBarButton } from "../../components/SideBarButton";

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
      <SideBarButton onClick={() => navigate(-1)}>
        <ArrowBackIcon sx={{ fontSize: 35 }} />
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
