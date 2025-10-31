import { useTheme } from "@mui/material";
import { SessionState } from "../../types/Session";
import StatusLight from "./StatusLight";

type SessionStatusLight = {
  status: SessionState;
};

const SessionStatusLight = ({ status }: SessionStatusLight) => {
  const theme = useTheme();

  const STATUS_CONFIG: Record<
    SessionState,
    { color: string; tooltip: string }
  > = {
    [SessionState.Running]: {
      color: theme.palette.success.main,
      tooltip: "Running",
    },
    [SessionState.Unborn]: {
      color: theme.palette.warning.main,
      tooltip: "Starting",
    },
    [SessionState.Abandoned]: {
      color: theme.palette.error.main,
      tooltip: "Abandoned",
    },
    [SessionState.Comatose]: {
      color: theme.palette.grey[300],
      tooltip: "Comatose",
    },
  };

  const cfg = STATUS_CONFIG[status] ?? {
    color: theme.palette.grey[900],
    tooltip: String(status ?? "Unknown"),
  };

  return <StatusLight {...cfg} />;
};

export default SessionStatusLight;
