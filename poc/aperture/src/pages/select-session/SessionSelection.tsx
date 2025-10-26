import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import HomeIcon from "@mui/icons-material/Home";
import SettingsIcon from "@mui/icons-material/Settings";
import {
  Box,
  Button,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router";

import { AvatarMenu } from "../../components/general/AvatarMenu";
import { SideBarButton } from "../../components/general/SideBarButton";
import { Session, SessionStatus } from "../../types/Session";
import NewSessionModal from "./NewSessionModal";
import SessionStatusLight from "./SessionStatusLight";

const mockSessions: Session[] = [
  {
    config: {
      name: "Session 1",
      maxRam: 0,
      owner: 0n,
      image: "",
    },
    ownerName: "Samuel",
    id: 0n,
    activeUsers: 0,
    status: SessionStatus.Unborn,
  },
  {
    config: {
      name: "Session 1",
      maxRam: 0,
      owner: 0n,
      image: "",
    },
    ownerName: "Samuel",
    id: 1n,
    activeUsers: 0,
    status: SessionStatus.Running,
  },
  {
    config: {
      name: "Session 1",
      maxRam: 0,
      owner: 0n,
      image: "",
    },
    ownerName: "Samuel",
    id: 2n,
    activeUsers: 0,
    status: SessionStatus.Abandoned,
  },
  {
    config: {
      name: "Session 1",
      maxRam: 0,
      owner: 0n,
      image: "",
    },
    ownerName: "Samuel",
    id: 3n,
    activeUsers: 0,
    status: SessionStatus.Comatose,
  },
  {
    config: {
      name: "Session 1",
      maxRam: 0,
      owner: 0n,
      image: "",
    },
    ownerName: "Samuel",
    id: 4n,
    activeUsers: 0,
    status: SessionStatus.Comatose,
  },
  {
    config: {
      name: "Session 1",
      maxRam: 0,
      owner: 0n,
      image: "",
    },
    ownerName: "Samuel",
    id: 5n,
    activeUsers: 0,
    status: SessionStatus.Comatose,
  },
];

const SessionSelection = () => {
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSessionClick = () => {
    navigate("/select-view");
  };

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const sessions = mockSessions;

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
      <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
        <AvatarMenu />
      </Box>

      <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 1 }}>
        <SideBarButton onClick={() => navigate("/select-project")}>
          <HomeIcon sx={{ fontSize: 35 }} />
        </SideBarButton>
      </Box>

      <Box
        sx={{
          width: "80%",
          height: "80%",
          backgroundColor: "rgba(20, 20, 20, 0.8)",
          borderRadius: 2,
          border: "1px solid #333",
          padding: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography variant="h5" sx={{ color: "white", fontWeight: "bold" }}>
            Select a Session
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenModal}
          >
            New Session
          </Button>
        </Box>
        <Divider sx={{ backgroundColor: "#333" }} />
        <TableContainer
          sx={{
            maxHeight: 400,
            backgroundColor: "transparent",
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: "60%" }}>Name</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell>Owner</TableCell>
                <TableCell>Active users</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell
                    onClick={handleSessionClick}
                    sx={{
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "action.hover" },
                    }}
                  >
                    {session.config.name}
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "100%",
                      }}
                    >
                      <SessionStatusLight status={session.status} />
                    </Box>
                  </TableCell>
                  <TableCell>{session.ownerName}</TableCell>
                  <TableCell>{session.activeUsers}</TableCell>
                  <TableCell>
                    <IconButton>
                      <SettingsIcon />
                    </IconButton>
                    <IconButton>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <NewSessionModal modalOpen={isModalOpen} onClose={handleCloseModal} />
    </Box>
  );
};

export default SessionSelection;
