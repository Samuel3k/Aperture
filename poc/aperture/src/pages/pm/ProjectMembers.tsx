import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";

import { AvatarMenu } from "../../components/AvatarMenu";
import ProjectSidebar from "./ProjectSidebar";

// --- MOCK DATA ---
const mockUsers = [
  { id: 1, name: "Andreas Tsatsanis" },
  { id: 2, name: "Daniel Rachev" },
  { id: 3, name: "Kiril Panayotov" },
  { id: 4, name: "Samuel van den Houten" },
];

const allUsers = [
  { id: 1, name: "Andreas Tsatsanis" },
  { id: 2, name: "Daniel Rachev" },
  { id: 3, name: "Kiril Panayotov" },
  { id: 4, name: "Samuel van den Houten" },
  { id: 5, name: "GLaDOS" },
  { id: 6, name: "Chell" },
];

const usersToInvite = allUsers.filter(
  (user) => !mockUsers.some((member) => member.id === user.id)
);

type User = { id: number; name: string };

const ProjectMembers = () => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const handleAdd = () => {
    console.log(selectedUser);
  };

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
            maxWidth: 900,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <Typography variant="h4" sx={{ color: "white", fontWeight: "bold" }}>
            Project Members
          </Typography>

          {/* Invite Members Section */}
          <Box
            sx={{
              backgroundColor: "rgba(20, 20, 20, 0.8)",
              borderRadius: 2,
              border: "1px solid #333",
              padding: 3,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Invite Member
            </Typography>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Autocomplete
                sx={{ flexGrow: 1 }}
                options={usersToInvite}
                getOptionLabel={(option) => option.name}
                onChange={(_event, newValue) => {
                  setSelectedUser(newValue);
                }}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Search for a user" />
                )}
              />
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
                Add to project
              </Button>
            </Box>
          </Box>

          {/* Existing Members List */}
          <Box
            sx={{
              backgroundColor: "rgba(20, 20, 20, 0.8)",
              borderRadius: 2,
              border: "1px solid #333",
              padding: 3,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Existing Members ({mockUsers.length})
            </Typography>
            <Divider sx={{ my: 2 }} />
            <List>
              {mockUsers.map((member) => (
                <ListItem
                  key={member.id}
                  divider
                  secondaryAction={
                    <IconButton edge="end" aria-label="delete">
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText primary={member.name} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ProjectMembers;
