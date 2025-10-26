import React, { forwardRef, useImperativeHandle } from "react";
import { useXTerm } from "react-xtermjs";


export interface DevTerminalHandle {
  write: (text: string) => void;
}


export const DevTerminal = forwardRef<DevTerminalHandle>((_props, ref) => {
  const { instance, ref: termRef } = useXTerm();
  React.useEffect(() => {
    if (instance) {
      instance.write('dev@devcontainer:~/projects/exampleproject$');
      instance?.onData((data) => instance?.write(data));
    }

  }, [instance]);

  useImperativeHandle(ref, () => ({
    write: (text: string) => {
      if (instance) instance.write(text);
    },
  }));


  return <div ref={termRef as React.RefObject<HTMLDivElement>} style={{ width: '100%', height: '100%', color: "white" }} />;
});
