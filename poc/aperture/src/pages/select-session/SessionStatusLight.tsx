import { useTheme } from "@mui/material";
import { SessionStatus } from "../../types/Session";
import StatusLight from "./StatusLight";

type SessionStatusLight = {
  status: SessionStatus;
};

const SessionStatusLight = ({ status }: SessionStatusLight) => {
  const theme = useTheme();

  const STATUS_CONFIG: Record<
    SessionStatus,
    { color: string; tooltip: string }
  > = {
    [SessionStatus.Running]: {
      color: theme.palette.success.main,
      tooltip: "Running",
    },
    [SessionStatus.Unborn]: {
      color: theme.palette.warning.main,
      tooltip: "Starting",
    },
    [SessionStatus.Abandoned]: {
      color: theme.palette.error.main,
      tooltip: "Abandoned",
    },
    [SessionStatus.Comatose]: {
      color: theme.palette.grey[300],
      tooltip: "Comatose",
    },
  };

  return StatusLight(STATUS_CONFIG[status]);
};

export default SessionStatusLight;
