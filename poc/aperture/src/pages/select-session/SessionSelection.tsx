import AddIcon from "@mui/icons-material/Add";
import SettingsIcon from "@mui/icons-material/Settings";
import DeleteIcon from "@mui/icons-material/Delete";

import {
  Box,
  Button,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { AvatarMenu } from "../../components/AvatarMenu";
import NewSessionModal from "./NewSessionModal";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Session, SessionStatus } from "../../utils/types";
import SessionStatusLight from "../../components/SessionStatusLight";

const mockSessions: Session[] = [
  {
    name: "Session 1",
    id: 0n,
    activeUsers: 0,
    status: SessionStatus.Unborn,
    owner: "Samuel",
  },
  {
    name: "Session 2",
    id: 1n,
    activeUsers: 0,
    status: SessionStatus.Running,
    owner: "Kiril",
  },
  {
    name: "Session 3",
    id: 2n,
    activeUsers: 0,
    status: SessionStatus.Abandoned,
    owner: "Andreas",
  },
  {
    name: "Session 4",
    id: 3n,
    activeUsers: 0,
    status: SessionStatus.Comatose,
    owner: "Daniel",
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

      <Box
        sx={{
          width: 1000,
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
        <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
          <Table>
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
                    {session.name}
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
                  <TableCell>{session.owner}</TableCell>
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
        </Box>
      </Box>

      <NewSessionModal open={isModalOpen} onClose={handleCloseModal} />
    </Box>
  );
};

export default SessionSelection;
