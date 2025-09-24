import { Box, Button, TextField, Typography } from "@mui/material";
import { Link } from 'react-router';

import { AuthLayout } from "../components/AuthLayout";
import TriangleAIcon from "../components/TriangleLogo";

const Register = () => {
  return (
    <AuthLayout>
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

        <TextField label="Email" variant="outlined" />
        <TextField label="Password" type="password" variant="outlined" />
        <Button variant="contained" size="large">
          Register
        </Button>
        <Typography variant="body2" sx={{ color: "white" }}>
          Already have an account? <Link to="/" style={{ color: '#1976d2', textDecoration: 'none' }}>Login</Link>
        </Typography>
      </Box>
    </AuthLayout>
  );
};

export default Register;
