import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import HomeIcon from "@mui/icons-material/Home";
import RefreshIcon from "@mui/icons-material/Refresh";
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
import { enqueueSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { AvatarMenu } from "../../components/general/AvatarMenu";
import { SideBarButton } from "../../components/general/SideBarButton";
import { Session } from "../../types/Session";
import apiClient from "../../utils/api/ApiClientFactory";
import NewSessionModal from "./NewSessionModal";
import SessionStatusLight from "./SessionStatusLight";

const SessionSelection = () => {
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);

  const handleSessionClick = (id: bigint) => {
    apiClient
      .connectToSession(id)
      .then(() => navigate("/select-view"))
      .catch((e: Error) =>
        enqueueSnackbar(`Error connecting to session: ${e.message}`, {
          variant: "error",
        })
      );
  };
  const handleSessionDelete = (id: bigint) => {
    apiClient
      .deleteSession(id)
      .then(() => {
        setSessions(sessions.filter((s) => s.id != id));
      })
      .catch((e: Error) =>
        enqueueSnackbar(`Error deleting session: ${e.message}`, {
          variant: "error",
        })
      );
  };

  const handleRefresh = () => {
    const project = localStorage.getItem("selectedProject");
    if (project) {
      apiClient
        .fetchSessions(project)
        .then(() => {
          enqueueSnackbar("Sessions refreshed", { variant: "info" });
        })
        .catch((e: Error) =>
          enqueueSnackbar(`Error when fetching sessions: ${e.message}`, {
            variant: "error",
          })
        );
    }
  };

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const project = localStorage.getItem("selectedProject");
    apiClient
      .fetchSessions(project as string)
      .catch((e: Error) =>
        enqueueSnackbar(`Error when fetching sessions: ${e.message}`, {
          variant: "error",
        })
      );

    // Subscribe to session updates
    apiClient
      .onSessionsUpdate((newSessions) => {
        setSessions(newSessions);
      })
      .then((unlistenFn) => {
        unsubscribe = unlistenFn;
      })
      .catch((err) => {
        enqueueSnackbar(
          `Error subscribing to session updates: ${err.message}`,
          {
            variant: "error",
          }
        );
      });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [apiClient]);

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
          <Box>
            <IconButton onClick={handleRefresh} sx={{ mr: 1 }}>
              <RefreshIcon />
            </IconButton>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenModal}
            >
              New Session
            </Button>
          </Box>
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
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell
                    onClick={() => handleSessionClick(session.id)}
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
                      <SessionStatusLight status={session.state} />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => handleSessionDelete(session.id)}
                      aria-label={`delete-${session.id}`}
                    >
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
