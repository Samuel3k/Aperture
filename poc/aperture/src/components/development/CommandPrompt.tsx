import React from "react";
import { useXTerm } from "react-xtermjs";


export interface CommandPromptProps {
  onExecute: (command: string) => void
}


export const CommandPrompt = ({ onExecute }: CommandPromptProps) => {
  const { instance, ref: termRef } = useXTerm();
  const [input, setInput] = React.useState("");
  const inputRef = React.useRef(input);

  React.useEffect(() => {
    inputRef.current = input;
  }, [input]);

  React.useEffect(() => {
    if (instance) {
      instance.write(">");
      instance.onData((data) => {
        switch (data) {
          case "\r": // enter
            onExecute(inputRef.current);
            console.log(inputRef.current);
            instance.write("\x1b[2J\x1b[H");
            instance.write(">");
            setInput("");
            break;
          case "\u007F": // backspace
            if (inputRef.current.length > 0) {
              setInput((prev) => prev.slice(0, -1));
              instance.write("\b \b");
            }
            break;
          default:
            // printables
            if (data >= " " && data <= "~") {
              const updated = inputRef.current + data;
              setInput(updated);
              instance.write(data);
            }
        }
    })}

  }, [instance]);



  return <div ref={termRef as React.RefObject<HTMLDivElement>} style={{ width: '100%', height: '100%', color: "white" }} />;
}
