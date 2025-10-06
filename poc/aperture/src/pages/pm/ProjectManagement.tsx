import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Divider,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { AvatarMenu } from "../../components/AvatarMenu";
import NewIssueModal from "./NewIssueModal";
import ProjectSidebar from "./ProjectSidebar";

// --- MOCK DATA ---

const mockUsers = [
  { id: 1, name: "Andreas Tsatsanis" },
  { id: 2, name: "Daniel Rachev" },
  { id: 3, name: "Kiril Panayotov" },
  { id: 4, name: "Samuel van den Houten" },
];

const mockIssues = [
  {
    id: 12,
    projectId: 1,
    authorId: 2,
    number: 1,
    assigneeIds: [],
    title: "Transport layer",
    description: "Implement the main transport layer for the new protocol.",
    weight: 3,
    status: "OPEN",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    id: 11,
    projectId: 1,
    authorId: 3,
    number: 2,
    assigneeIds: [3],
    title: "Create Gitlab CI pipeline",
    description:
      "Setup the CI/CD pipeline for automated testing and deployment.",
    weight: 5,
    status: "OPEN",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  },
  {
    id: 10,
    projectId: 1,
    authorId: 1,
    number: 3,
    assigneeIds: [4],
    title: "Placeholder functionality for Project Selection screen",
    description: "The project selection screen needs placeholder data.",
    weight: 2,
    status: "CLOSED",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
  },
  {
    id: 9,
    projectId: 1,
    authorId: 1,
    number: 4,
    assigneeIds: [4],
    title: "Session Selection",
    description: "Create the session selection component.",
    weight: 2,
    status: "OPEN",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
  },
  {
    id: 1,
    projectId: 1,
    authorId: 1,
    number: 5,
    assigneeIds: [1, 4],
    title: "Requirements Analysis",
    description: "Detailed analysis of the project requirements.",
    weight: 8,
    status: "OPEN",
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 3 weeks ago
  },
  {
    id: 27,
    projectId: 1,
    authorId: 1,
    number: 6,
    assigneeIds: [1, 4],
    title: "Test",
    description: "Detailed analysis of the project requirements.",
    weight: 8,
    status: "OPEN",
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 3 weeks ago
  },
  {
    id: 15,
    projectId: 1,
    authorId: 1,
    number: 7,
    assigneeIds: [1, 4],
    title: "Test 1",
    description: "Detailed analysis of the project requirements.",
    weight: 8,
    status: "CLOSED",
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 3 weeks ago
  },
  {
    id: 32,
    projectId: 1,
    authorId: 1,
    number: 8,
    assigneeIds: [1, 4],
    title: "Test 2",
    description: "Detailed analysis of the project requirements.",
    weight: 8,
    status: "OPEN",
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 3 weeks ago
  },
];

// --- HELPER FUNCTIONS ---

const timeSince = (date: Date) => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const getUserName = (userId: number) => {
  return mockUsers.find((u) => u.id === userId)?.name || "Unknown User";
};

// --- COMPONENT ---

const ProjectManagement = () => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const openIssuesCount = mockIssues.filter(
    (issue) => issue.status === "OPEN"
  ).length;
  const closedIssuesCount = mockIssues.filter(
    (issue) => issue.status === "CLOSED"
  ).length;

  const filteredIssues = useMemo(() => {
    switch (currentTab) {
      case 0: // Open
        return mockIssues.filter((issue) => issue.status === "OPEN");
      case 1: // Closed
        return mockIssues.filter((issue) => issue.status === "CLOSED");
      case 2: // All
      default:
        return mockIssues;
    }
  }, [currentTab]);

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <ProjectSidebar />

      <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
        <AvatarMenu />
      </Box>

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
        {/* Page Content Container */}
        <Box
          sx={{
            width: "100%",
            maxWidth: 1200,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          {/* Page Header */}
          <Typography variant="h4" sx={{ color: "white", fontWeight: "bold" }}>
            Issues
          </Typography>

          {/* Issues Content Box */}
          <Box
            sx={{
              backgroundColor: "rgba(20, 20, 20, 0.8)",
              borderRadius: 2,
              border: "1px solid #333",
              padding: 3,
              display: "flex",
              flexDirection: "column",
              gap: 2,
              color: "white",
            }}
          >
            {/* Header with Tabs and New Issue Button */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Tabs value={currentTab} onChange={handleTabChange}>
                <Tab label={`Open (${openIssuesCount})`} />
                <Tab label={`Closed (${closedIssuesCount})`} />
                <Tab label={`All (${mockIssues.length})`} />
              </Tabs>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenModal}
              >
                New Issue
              </Button>
            </Box>

            {/* Search and Filter Bar */}
            <Box>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search or filter results..."
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>

            <Divider sx={{ backgroundColor: "#333" }} />

            {/* Issues List */}
            <Box sx={{ overflowY: "auto" }}>
              <List>
                {filteredIssues.map((issue) => (
                  <ListItem
                    key={issue.id}
                    divider
                    disablePadding
                    sx={{
                      borderBottom: "1px solid #333",
                    }}
                  >
                    <ListItemButton
                      onClick={() => navigate(`/issue/${issue.id}`)}
                      sx={{ py: 2 }}
                    >
                      <ListItemText
                        primary={
                          <Typography variant="h6">{issue.title}</Typography>
                        }
                        secondary={`#${issue.number} · created ${timeSince(
                          issue.createdAt
                        )} by ${getUserName(issue.authorId)}`}
                        slotProps={{
                          secondary: {
                            color: "rgba(255, 255, 255, 0.7)",
                          },
                        }}
                      />
                      <Box sx={{ textAlign: "right", mr: 2 }}>
                        <Typography variant="body2">
                          {issue.assigneeIds.length > 0
                            ? issue.assigneeIds
                                .map((id) => getUserName(id))
                                .join(", ")
                            : "UNASSIGNED"}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                        >
                          {issue.status}
                        </Typography>
                      </Box>
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Box>
          </Box>
        </Box>
      </Box>

      <NewIssueModal open={isModalOpen} onClose={handleCloseModal} />
    </Box>
  );
};

export default ProjectManagement;
