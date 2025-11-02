import { IconButton, styled } from "@mui/material";

export const SideBarButton = styled(IconButton)(() => ({
  borderRadius: 8,
  margin: "8px 0",
  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
}));