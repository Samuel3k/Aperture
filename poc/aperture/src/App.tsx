import {
  createTheme,
  CssBaseline,
  ThemeProvider,
} from "@mui/material";
import { Route, Routes } from "react-router";
import { BrowserRouter } from "react-router";

import Dev from "./components/pages/Dev";
import Login from "./components/pages/Login";

const theme = createTheme({
  palette: {
    mode: "dark",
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
        <CssBaseline />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dev" element={<Dev />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;
