import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { AuthLayout } from "../components/AuthLayout";
import TriangleAIcon from "../components/TriangleLogo";
import apiClient from "../utils/api/ApiClientFactory";

export const RegisterForm = () => {
  const navigate = useNavigate();

  // --- State Management ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // --- UI States ---
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      await apiClient.register(email, password);
      navigate("/");
    } catch (err: any) {
      setError(
        err.message || "Failed to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleRegister();
    }
  };

  return (
    <Box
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
        <Alert severity="error" sx={{ width: "100%" }}>
          {error}
        </Alert>
      )}

      <TextField
        label="Email"
        variant="outlined"
        fullWidth
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />
      <TextField
        label="Password"
        type="password"
        variant="outlined"
        fullWidth
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={handleKeyPress}
        disabled={loading}
      />
      <Button
        variant="contained"
        size="large"
        fullWidth
        onClick={handleRegister}
        disabled={loading}
      >
        {loading ? "Registering..." : "Register"}
      </Button>
      <Typography variant="body2" sx={{ color: "white" }}>
        Already have an account?{" "}
        <Link
          to="/"
          style={{ color: "#90caf9", textDecoration: "underline" }}
        >
          Login
        </Link>
      </Typography>
    </Box>
  );
};

const Register = () => {
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
};

export default Register;
