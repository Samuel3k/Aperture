import {
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router";

import apiClient from "../../utils/api/ApiClientFactory";

export const AvatarMenu = () => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const userEmail = localStorage.getItem("user_email");

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    apiClient.disconnectFromSession();
    apiClient.logout();
    handleClose();
    navigate("/");
  };

  return (
    <Box>
      <IconButton data-testid="avatar-button" onClick={handleClick}>
        <Avatar sx={{ bgcolor: "primary.main" }}>{userEmail?.charAt(0).toUpperCase()}</Avatar>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        sx={{
          "& .MuiPaper-root": {
            minWidth: "180px",
          },
        }}
      >
        <MenuItem disabled>
          <Typography data-testid="username-display" variant="body1">{userEmail}</Typography>
        </MenuItem>
        <MenuItem data-testid="logout-button" onClick={handleLogout}>Logout</MenuItem>
      </Menu>
    </Box>
  );
};
