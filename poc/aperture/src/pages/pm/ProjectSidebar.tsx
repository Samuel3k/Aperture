import AssignmentIcon from "@mui/icons-material/Assignment";
import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import { Box } from "@mui/material";
import { useNavigate } from "react-router";

import { SideBarButton } from "../../components/general/SideBarButton";
import apiClient from "../../utils/api/ApiClientFactory";

export const ProjectSidebar = () => {
  const navigate = useNavigate();

  const handleHome = () => {
    apiClient.disconnectFromSession();
    navigate("/select-project");
  };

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
      <SideBarButton onClick={handleHome}>
        <HomeIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
      <SideBarButton onClick={() => navigate("/pm")}>
        <AssignmentIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
      <SideBarButton onClick={() => navigate("/pm/members")}>
        <PeopleIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
      <SideBarButton onClick={() => navigate("/pm/settings")}>
        <SettingsIcon sx={{ fontSize: 35 }} />
      </SideBarButton>
    </Box>
  );
};
