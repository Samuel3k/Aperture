import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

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
import { AvatarMenu } from "../../components/AvatarMenu";
import NewSessionModal from "./NewSessionModal";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Session } from "../../types/Session";
import SessionStatusLight from "../../components/SessionStatusLight";
import { SideBarButton } from "../../components/SideBarButton";
import HomeIcon from "@mui/icons-material/Home";
import apiClient from "../../utils/api/ApiClientFactory";
import { enqueueSnackbar } from "notistack";
import { listen } from "@tauri-apps/api/event";



const SessionSelection = () => {
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([])

  const handleSessionClick = (id: bigint) => {
    apiClient.connectToSession(id)
      .then(() => navigate("/select-view"))
      .catch((e: any) => enqueueSnackbar(e.toString(), { variant: "error" }));
  };
  const handleSessionDelete = (id: bigint) => {
    apiClient.deleteSession(id)
      .catch((e: any) => enqueueSnackbar(e.toString(), { variant: "error" }))
  }

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  useEffect(() => {
    apiClient.fetchSessions()
      .catch((e) => enqueueSnackbar(e.toString(), { variant: "error" }))
  }, [apiClient])

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function setupListener() {
      unlisten = await listen<string>("available", (event) => {
        setSessions(JSON.parse(event.payload));
      });
    }

    setupListener();

    return () => {
      if (unlisten) unlisten();
    };
  }, []);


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
