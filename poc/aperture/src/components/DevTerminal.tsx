import React from "react";
import { useXTerm } from "react-xtermjs";

export const DevTerminal = () => {
  const { instance, ref } = useXTerm();
  React.useEffect(() => {
    if (instance) {
      instance.write('dev@devcontainer:~/projects/exampleproject$');
      instance?.onData((data) => instance?.write(data));
    }

  }, [instance]);


  return <div ref={ref as React.RefObject<HTMLDivElement>} style={{ width: '100%', height: '100%', color: "white" }} />;
};
