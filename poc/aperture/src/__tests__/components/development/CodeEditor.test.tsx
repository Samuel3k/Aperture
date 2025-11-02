import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import CodeEditor from "../../../components/development/CodeEditor";
import { FileSystemNode, FileUpdatePayload } from "../../../types/FileSystem";
import apiClient from "../../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../../utils/api/ApiClientFactory", () => ({
  default: {
    openFile: vi.fn(),
    closeFile: vi.fn(),
    syncFile: vi.fn(),
    updateFileContent: vi.fn(),
    onFileUpdate: vi.fn(),
    hoverWord: vi.fn(),
  },
}));

const mockedEnqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
  enqueueSnackbar: (message: string, options: { variant: string }) =>
    mockedEnqueueSnackbar(message, options),
}));

// --- Test Data ---
const mockFile: FileSystemNode = {
  label: "test.js",
  path: "src/test.js",
  type: "file",
  children: [],
};

const initialFileContent = "console.log('hello');";

// --- Test Helper ---
// Helper to reconstruct editor content from individual rendered lines
const getEditorContent = (editor: HTMLElement): string => {
  const lines = editor.querySelectorAll(".cm-line");
  return Array.from(lines)
    .map((line) => line.textContent)
    .join("\n");
};

// --- Tests ---
describe("CodeEditor", () => {
  let onFileUpdateCallback: ((update: FileUpdatePayload) => void) | null = null;

  beforeEach(() => {
    vi.clearAllMocks();
    onFileUpdateCallback = null;
    (apiClient.onFileUpdate as Mock).mockImplementation((callback) => {
      onFileUpdateCallback = callback;
      return Promise.resolve(() => {});
    });
    (apiClient.openFile as Mock).mockResolvedValue(undefined);
    (apiClient.syncFile as Mock).mockResolvedValue(initialFileContent);
    (apiClient.closeFile as Mock).mockResolvedValue(undefined);
    (apiClient.updateFileContent as Mock).mockResolvedValue(undefined);
  });

  const setup = (activeFile: FileSystemNode | null = null) => {
    const user = userEvent.setup();

    const { rerender, container } = render(<CodeEditor activeFile={activeFile} />);

    return { user, rerender, container };
  };

  test("should display placeholder and be non-editable when no file is active", () => {
    // Arrange
    const { container } = setup();
    const editor = container.querySelector(".cm-editor") as HTMLElement;

    // Assert
    expect(getEditorContent(editor)).toBe("// Select a file to start editing");
    expect(screen.getByRole("textbox")).toHaveAttribute("contenteditable", "false");
  });

  test("should open file, display content, and become editable when activeFile is set", async () => {
    // Arrange
    const { container } = setup(mockFile);
    const editor = container.querySelector(".cm-editor") as HTMLElement;

    // Assert
    await waitFor(() => {
      expect(apiClient.openFile).toHaveBeenCalledWith(mockFile.path);
      expect(apiClient.syncFile).toHaveBeenCalledWith(mockFile.path);
    });

    await waitFor(() => {
      expect(getEditorContent(editor)).toBe(initialFileContent);
    });

    expect(screen.getByRole("textbox")).toHaveAttribute("contenteditable", "true");
  });

  test("should handle errors during file opening", async () => {
    // Arrange
    const openError = new Error("File not found");
    (apiClient.openFile as Mock).mockRejectedValue(openError);
    setup(mockFile);

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error opening file: ${openError.message}`,
        { variant: "error" }
      );
    });
  });

  test("should close the previous file when the active file changes", async () => {
    // Arrange
    const { rerender } = setup(mockFile);
    // Assert initial render
    await waitFor(() => expect(apiClient.openFile).toHaveBeenCalledTimes(1));

    // Act
    const newFile = { ...mockFile, path: "src/newFile.js" };
    (apiClient.syncFile as Mock).mockResolvedValue("new content");
    rerender(<CodeEditor activeFile={newFile} />);

    // Assert final
    await waitFor(() => {
      expect(apiClient.closeFile).toHaveBeenCalledWith(mockFile.path);
    });
    expect(apiClient.openFile).toHaveBeenCalledWith(newFile.path);
  });

  test("should send 'add' update when user types in the editor", async () => {
    // Arrange
    const { user, container } = setup(mockFile);
    const editorView = screen.getByRole("textbox");

    // Assert initial render
    await waitFor(() => {
      expect(getEditorContent(container as HTMLElement)).toBe(initialFileContent);
    });

    // Act
    editorView.focus(); // Focus on editor to type
    await user.keyboard('{End}!');

    // Assert final
    await waitFor(() => {
      expect(apiClient.updateFileContent).toHaveBeenCalledWith({
        type: "add",
        path: mockFile.path,
        offset: 21,
        content: "!",
      });
    });
  });

  test("should send 'remove' update when user deletes text", async () => {
    // Arrange
    const { user, container } = setup(mockFile);
    const editorView = screen.getByRole("textbox");

    // Assert initial
    await waitFor(() => {
      expect(getEditorContent(container as HTMLElement)).toBe(initialFileContent);
    });

    // Act
    editorView.focus(); // Focus on editor to type
    await user.keyboard("{End}{Backspace}");

    // Assert final
    await waitFor(() => {
      expect(apiClient.updateFileContent).toHaveBeenCalledWith({
        type: "remove",
        path: mockFile.path,
        start: 20,
        end: 21,
      });
    });
  });

  test("should apply remote 'add' updates to the editor", async () => {
    // Arrange
    const { container } = setup(mockFile);
    const remoteUpdate: FileUpdatePayload = {
      type: "add",
      path: mockFile.path,
      offset: 0,
      content: "// Remote update\n",
    };
    
    // Assert initial
    await waitFor(() => {
      expect(getEditorContent(container as HTMLElement)).toBe(initialFileContent);
    });

    // Act
    act(() => {
      onFileUpdateCallback?.(remoteUpdate);
    });

    // Assert final
    await waitFor(() => {
      const expectedContent = "// Remote update\n" + initialFileContent;
      expect(getEditorContent(container as HTMLElement)).toBe(expectedContent);
    });
    expect(apiClient.updateFileContent).not.toHaveBeenCalled();
  });
});