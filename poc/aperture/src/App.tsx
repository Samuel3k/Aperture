import "./App.css";

import {
  AppBar,
  Box,
  Button,
  Container,
  createTheme,
  CssBaseline,
  ThemeProvider,
  Toolbar,
  Typography,
} from "@mui/material";
import { Link, Route, Routes } from "react-router";
import { BrowserRouter } from "react-router";

import Dev from "./components/pages/Dev";
import Login from "./components/pages/Login";

const theme = createTheme({
  palette: {
    mode: 'dark',
  },
});

import { invoke } from "@tauri-apps/api/core";

function App() {
  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    console.log(await invoke("greet", { name: "test" }));
  }

  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <div>test</div>
        <CssBaseline />
        <Box sx={{ display: "flex", height: "100%" }}>
          <AppBar component="nav">
            <Toolbar>
              <Typography
                variant="h6"
                component="div"
                sx={{ flexGrow: 1, display: { xs: "none", sm: "block" } }}
              >
                My App
              </Typography>
              <Box>
                <Button sx={{ color: "#fff" }} component={Link} to="/">
                  Home
                </Button>
                <Button sx={{ color: "#fff" }} component={Link} to="/dev">
                  Dev
                </Button>
              </Box>
            </Toolbar>
          </AppBar>
          <Box component="main" sx={{ p: 3, marginLeft: 0, marginRight: 0, width: "100%" }}>
            <Toolbar />{" "}
            {/* This is a spacer for the content to be below the AppBar */}
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/dev" element={<Dev />} />
            </Routes>
          </Box>
        </Box>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;
