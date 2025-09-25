import AccountTreeIcon from "@mui/icons-material/AccountTree";
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import BugReportIcon from "@mui/icons-material/BugReport";
import CodeIcon from "@mui/icons-material/Code";
import { Box, Grid } from "@mui/material";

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