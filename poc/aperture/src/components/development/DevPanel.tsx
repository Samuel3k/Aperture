import { Box, styled } from "@mui/material";
export const DevPanel = styled(Box)(({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    height: "100%",
    width: "100%",
    borderColor: theme.palette.divider,
    borderWidth: 1,
    borderStyle: "solid",
    overflow: "hidden",
  }));