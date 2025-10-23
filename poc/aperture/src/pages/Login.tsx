import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { AuthLayout } from "../components/layouts/AuthLayout";
import TriangleAIcon from "../components/miscellaneous/TriangleLogo";
import apiClient from "../utils/api/ApiClientFactory";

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

  // --- State Management ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // --- UI States ---
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      await apiClient.login(email, password);
      localStorage.setItem("user_email", email);
      navigate("/select-project");
    } catch (err: any) {
      setError(
        err.message || "Failed to login. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleLogin();
    }
  };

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

      {/* Conditionally render error message */}
      {error && (
        <motion.div variants={itemVariants} style={{ width: "100%" }}>
          <Alert
            data-testid="error-alert"
            severity="error"
            sx={{ width: "100%" }}
          >
            {error}
          </Alert>
        </motion.div>
      )}

      <motion.div variants={itemVariants} style={{ width: "100%" }}>
        <TextField
          label="Email"
          variant="outlined"
          fullWidth
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          slotProps={{
            htmlInput: {
              "data-testid": "email-input",
            },
          }}
        />
      </motion.div>
      <motion.div variants={itemVariants} style={{ width: "100%" }}>
        <TextField
          label="Password"
          type="password"
          variant="outlined"
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={loading}
          slotProps={{
            htmlInput: {
              "data-testid": "password-input",
            },
          }}
        />
      </motion.div>
      <motion.div variants={itemVariants} style={{ width: "100%" }}>
        <Button
          data-testid="login-button"
          variant="contained"
          size="large"
          fullWidth
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </Button>
      </motion.div>
      <motion.div variants={itemVariants}>
        <Typography variant="body2" sx={{ color: "white" }}>
          Don't have an account?{" "}
          <Link
            data-testid="register-link"
            to="/register"
            style={{ color: "#90caf9", textDecoration: "underline" }}
          >
            Register
          </Link>
        </Typography>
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
