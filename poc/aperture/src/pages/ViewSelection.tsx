import AccountTreeIcon from "@mui/icons-material/AccountTree";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import BugReportIcon from "@mui/icons-material/BugReport";
import CodeIcon from "@mui/icons-material/Code";
import HomeIcon from "@mui/icons-material/Home";
import { Box, Grid, IconButton } from "@mui/material";
import { useNavigate } from "react-router";

import { AvatarMenu } from "../components/AvatarMenu";
import { ViewCard } from "../components/ViewCard";

const views = [
  {
    icon: <CodeIcon fontSize="inherit" />,
    title: "Developer",
    description: "Jump into the code and start building features.",
    link: "/dev",
  },
  {
    icon: <AssignmentIndIcon fontSize="inherit" />,
    title: "Project Manager",
    description: "Oversee the project's progress, manage tasks and timelines.",
    link: "/pm",
  },
  {
    icon: <BugReportIcon fontSize="inherit" />,
    title: "QA",
    description: "Test the application, find and report bugs.",
    link: "/qa",
  },
  {
    icon: <AccountTreeIcon fontSize="inherit" />,
    title: "DevOps",
    description: "Manage the deployment and infrastructure of the project.",
    link: "/devops",
  },
];

const ViewSelection = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
        <AvatarMenu />
      </Box>

      <Box
        sx={{
          mb: 6,
        }}
      >
        <Box
          sx={{
            width: 72,
            height: 72,
            alignItems: "center",
            justifyContent: "center",
            display: "flex",
            borderRadius: "50%",
            border: "2px solid #333",
          }}
        >
          <IconButton size="large" onClick={() => navigate("/select-project")}>
            <HomeIcon sx={{ fontSize: 44 }} />
          </IconButton>
        </Box>
      </Box>
      <Grid
        container
        justifyContent="center"
        spacing={4}
        sx={{ maxWidth: 700 }}
      >
        {views.map((view) => (
          <Grid key={view.title}>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <ViewCard {...view} />
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ViewSelection;
