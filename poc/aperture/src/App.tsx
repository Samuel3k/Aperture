import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { SnackbarProvider } from "notistack";
import { Route, Routes } from "react-router";
import { BrowserRouter } from "react-router";

import SnackbarCloseButton from "./components/miscellaneous/SnackbarClose";
import ClientConfigEdit from "./pages/ClientConfigEdit";
import Dev from "./pages/dev/Dev";
import Login from "./pages/Login";
import IssueDetail from "./pages/pm/IssueDetail";
import ProjectLayout from "./pages/pm/ProjectLayout";
import ProjectManagement from "./pages/pm/ProjectManagement";
import ProjectMembers from "./pages/pm/ProjectMembers";
import ProjectSettings from "./pages/pm/ProjectSettings";
import Register from "./pages/Register";
import ProjectSelection from "./pages/select-project/ProjectSelection";
import SessionSelection from "./pages/select-session/SessionSelection";
import ViewSelection from "./pages/select-view/ViewSelection";

const theme = createTheme({
  palette: {
    mode: "dark",
  },
});

function App() {
  return (
    <BrowserRouter>
      <SnackbarProvider
        action={(snackbarKey: any) => (
          <SnackbarCloseButton snackbarKey={snackbarKey} />
        )}
      />
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/select-project" element={<ProjectSelection />} />
          <Route path="/select-view" element={<ViewSelection />} />
          <Route path="/select-session" element={<SessionSelection />} />

          <Route path="/dev" element={<Dev />} />
          <Route path="/client-config" element={<ClientConfigEdit />} />

          <Route path="/pm" element={<ProjectLayout />}>
            <Route index element={<ProjectManagement />} />
            <Route path="members" element={<ProjectMembers />} />
            <Route path="settings" element={<ProjectSettings />} />
          </Route>
          <Route path="pm/issue/:issueId" element={<IssueDetail />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;
