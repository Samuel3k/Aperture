import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from "@mui/material";
import { FC, ReactNode } from "react";
import { useNavigate } from "react-router";

interface ViewCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  link: string;
}

export const ViewCard: FC<ViewCardProps> = ({
  icon,
  title,
  description,
  link,
}) => {
  const navigate = useNavigate();

  const handleNavigation = () => {
    navigate(link);
  };

  return (
    <Card
      sx={{
        width: 300,
        height: 350,
        minWidth: 300,
        minHeight: 350,
        backgroundColor: "rgba(20, 20, 20, 0.8)",
        border: "1px solid #333",
        borderRadius: 2,
        color: "white",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardActionArea
        onClick={handleNavigation}
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: 3,
          flexGrow: 1,
        }}
      >
        <Box sx={{ fontSize: 60, marginBottom: 2, color: "#90caf9" }}>{icon}</Box>
        <CardContent>
          <Typography gutterBottom variant="h5" component="div">
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
            {description}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};