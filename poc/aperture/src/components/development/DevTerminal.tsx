import { Box } from "@mui/material";
import React, { forwardRef, useImperativeHandle, useMemo } from "react";
import { useXTerm } from "react-xtermjs";
import "./DevTerminal.css";


export interface DevTerminalHandle {
  writeln: (text: string) => void;
}


export const DevTerminal = forwardRef<DevTerminalHandle>((_props, ref) => {
  const options = useMemo(
      () => ({
        rows: 13,
      }),
      []
    );
  const { instance, ref: termRef } = useXTerm({ options })
  React.useEffect(() => {
    if (instance) {
      //instance.writeln('dev@devcontainer:~/projects/exampleproject$');
      //instance?.onData((data) => instance?.write(data));
    }

  }, [instance]);

  useImperativeHandle(ref, () => ({
    writeln: (text: string) => {
      if (instance) instance.writeln(text);
    },
  }));


  return (
    <Box
      style={{ height: "100%" }}
    >
        <div ref={termRef as React.RefObject<HTMLDivElement>} style={{ width: '100%', height: '100%', color: "white" }} />

    </Box>
  );
});
