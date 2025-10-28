import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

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

interface Issue {
  id: number;
  projectId: number;
  authorId: number;
  number: number;
  assigneeIds: number[];
  title: string;
  description: string;
  weight: number;
  status: string;
  createdAt: Date;
}

const IssueDetail = () => {
  const { issueId } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [editedIssue, setEditedIssue] = useState<Issue | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const foundIssue = mockIssues.find((i) => i.id === Number(issueId));
    setIssue(foundIssue || null);
    setEditedIssue(foundIssue || null);
  }, [issueId]);

  if (!issue) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Typography>Issue not found.</Typography>
      </Box>
    );
  }

  const handleSave = () => {
    setIssue(editedIssue);
    setIsEditing(false);
    console.log("Saving issue:", editedIssue);
  };

  const handleCancel = () => {
    setEditedIssue(issue);
    setIsEditing(false);
  };

  const currentAssignees = editedIssue
    ? mockUsers.filter((user) => editedIssue.assigneeIds.includes(user.id))
    : [];

  return (
    <Box sx={{ p: 4, height: "100vh", backgroundColor: "background.default" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          {isEditing ? (
            <>
              <Button onClick={handleCancel} variant="outlined" sx={{ mr: 1 }}>
                Cancel
              </Button>
              <Button onClick={handleSave} variant="contained">
                Save changes
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setIsEditing(true)}
              variant="contained"
              color="secondary"
            >
              Edit
            </Button>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: 4,
          backgroundColor: "rgba(20, 20, 20, 0.8)",
          border: "1px solid #333",
          borderRadius: 2,
          p: 3,
        }}
      >
        {/* Left Column */}
        <Box sx={{ flex: 3 }}>
          {isEditing ? (
            <TextField
              fullWidth
              variant="outlined"
              label="Title"
              autoCorrect="off"
              autoCapitalize="none"
              value={editedIssue ? editedIssue.title : ""}
              onChange={(e) =>
                editedIssue &&
                setEditedIssue({ ...editedIssue, title: e.target.value })
              }
            />
          ) : (
            <Typography variant="h4" gutterBottom>
              {issue.title}
            </Typography>
          )}

          <Typography variant="body2" color="text.secondary" mt={2}>
            Task created {timeSince(issue.createdAt)} by{" "}
            {getUserName(issue.authorId)}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="h6" gutterBottom>
            Description
          </Typography>
          {isEditing ? (
            <TextField
              fullWidth
              multiline
              rows={12}
              variant="outlined"
              autoCorrect="off"
              autoCapitalize="none"
              value={editedIssue ? editedIssue.description : ""}
              onChange={(e) =>
                editedIssue &&
                setEditedIssue({ ...editedIssue, description: e.target.value })
              }
            />
          ) : (
            <Box
              sx={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                p: 2,
                borderRadius: 1,
                minHeight: 300,
                backgroundColor: "action.hover",
              }}
            >
              <Typography
                component="pre"
                sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
              >
                {issue.description}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Right Column */}
        <Box sx={{ position: "relative", flex: 1 }}>
          <Box mb={3}>
            <Typography gutterBottom>Status</Typography>
            {isEditing ? (
              <FormControl fullWidth>
                <Select
                  value={editedIssue ? editedIssue.status : ""}
                  onChange={(e) =>
                    editedIssue &&
                    setEditedIssue({ ...editedIssue, status: e.target.value })
                  }
                >
                  <MenuItem value="OPEN">Open</MenuItem>
                  <MenuItem value="CLOSED">Closed</MenuItem>
                </Select>
              </FormControl>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {issue.status}
              </Typography>
            )}
          </Box>

          <Box mb={3}>
            <Typography gutterBottom>Assignees</Typography>
            {isEditing ? (
              <Autocomplete
                multiple
                options={mockUsers}
                value={currentAssignees}
                getOptionLabel={(option) => option.name}
                onChange={(_event, newValue) =>
                  editedIssue &&
                  setEditedIssue({
                    ...editedIssue,
                    assigneeIds: newValue.map((v) => v.id),
                  })
                }
                renderInput={(params) => <TextField {...params} />}
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                {issue.assigneeIds.length > 0
                  ? issue.assigneeIds.map(getUserName).join(", ")
                  : "None"}
              </Typography>
            )}
          </Box>

          <Box>
            <Typography gutterBottom>Weight</Typography>
            {isEditing ? (
              <TextField
                fullWidth
                sx={{
                  "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                    {
                      filter: "invert(1)",
                    },
                }}
                type="number"
                autoCorrect="off"
                autoCapitalize="none"
                value={editedIssue ? editedIssue.weight : ""}
                onChange={(e) =>
                  editedIssue &&
                  setEditedIssue({
                    ...editedIssue,
                    weight: Number(e.target.value),
                  })
                }
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                {issue.weight || "None"}
              </Typography>
            )}
          </Box>

          <Button
            sx={{ position: "absolute", bottom: 0, right: 0 }}
            variant="contained"
            color="warning"
          >
            Delete
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default IssueDetail;
