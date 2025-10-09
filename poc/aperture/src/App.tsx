import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { Route, Routes } from "react-router";
import { BrowserRouter } from "react-router";

import Dev from "./pages/Dev";
import Login from "./pages/Login";
import ProjectSelection from "./pages/ProjectSelection";
import Register from "./pages/Register";
import ViewSelection from "./pages/ViewSelection";
import ClientConfigEdit from "./pages/ClientConfigEdit";

const theme = createTheme({
  palette: {
    mode: "dark",
  },
});

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/select-project" element={<ProjectSelection />} />
          <Route path="/select-view" element={<ViewSelection />} />
          <Route path="/dev" element={<Dev />} />
          <Route path="/client-config" element={<ClientConfigEdit /> } />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;
