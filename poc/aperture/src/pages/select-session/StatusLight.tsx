import { Box, Tooltip } from "@mui/material";

export type StatusLightProps = {
  color: string,
  tooltip: string
};



const StatusLight = ({ color, tooltip }: StatusLightProps) => {
  return (
    <Tooltip title={tooltip}>
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          bgcolor: color,
        }}
      ></Box>
    </Tooltip>
  );
};

export default StatusLight;
