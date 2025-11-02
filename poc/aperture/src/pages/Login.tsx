import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import { open } from "@tauri-apps/plugin-dialog";
import { motion } from "framer-motion";
import { useSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { AuthLayout } from "../components/layouts/AuthLayout";
import TriangleAIcon from "../components/miscellaneous/TriangleLogo";
import apiClient from "../utils/api/ApiClientFactory";
import { getFileName } from "../utils/helpers";

// Animation variants for the form container
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// Animation variants for the form elements
const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

export const LoginForm = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // --- UI States ---
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const handleSelectFile = async () => {
    try {
      const filePath = await open({
        multiple: false,
        directory: false,
        filters: [
          {
            name: "Config",
            extensions: ["toml"],
          },
        ],
      });

      if (typeof filePath === "string") {
        setSelectedFile(filePath);
        apiClient.setClientConfig(filePath);
      }
    } catch (error) {
      console.error("Failed to open file dialog", error);
      enqueueSnackbar("Failed to open file dialog.", { variant: "error" });
    }
  };

  const handleLogin = async () => {
    if (loading || !selectedFile) return;

    setLoading(true);
    try {
      await apiClient.connect();
      enqueueSnackbar("Connection successful!", { variant: "success" });

      await apiClient.login();
      await apiClient.requestProjects();
      navigate("/select-project");
    } catch (err: any) {
      enqueueSnackbar(err.message || "Failed to login.", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const detectConfig = async () => {
      const detectedFilePath = await apiClient.detectConfig();
      if (detectedFilePath) {
        setSelectedFile(detectedFilePath);
      }
    };

    detectConfig();
  }, []);

  return (
    <Box
      component={motion.div}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        padding: 4,
        backgroundColor: "rgba(20, 20, 20, 0.8)",
        borderRadius: 2,
        border: "1px solid #333",
        width: 350,
      }}
    >
      <Box
        component={motion.div}
        variants={itemVariants}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 2,
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{ color: "white", fontWeight: "bold" }}
        >
          <TriangleAIcon
            sx={{
              fontSize: "0.9em",
              position: "relative",
              top: "-0.05em",
              marginRight: "1px",
            }}
          />
          perture
        </Typography>
      </Box>

      <Stack
        component={motion.div}
        variants={itemVariants}
        spacing={2}
        sx={{ width: "100%", alignItems: "center" }}
      >
        <Button
          data-testid="select-config-button"
          variant="outlined"
          fullWidth
          size="large"
          onClick={handleSelectFile}
        >
          Select Config File
        </Button>
        {selectedFile && (
          <Chip
            data-testid="config-file-chip"
            label={getFileName(selectedFile)}
            onDelete={() => setSelectedFile(null)}
          />
        )}
      </Stack>

      <motion.div variants={itemVariants} style={{ width: "100%" }}>
        <Button
          data-testid="login-button"
          variant="contained"
          size="large"
          fullWidth
          onClick={handleLogin}
          disabled={loading || !selectedFile}
        >
          {loading ? "Connecting..." : "Login"}
        </Button>
      </motion.div>
      <motion.div variants={itemVariants}>
        <Button
          data-testid="edit-config-button"
          onClick={() => navigate("/client-config")}
        >
          Edit config
        </Button>
      </motion.div>
    </Box>
  );
};

const Login = () => {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
};

export default Login;
