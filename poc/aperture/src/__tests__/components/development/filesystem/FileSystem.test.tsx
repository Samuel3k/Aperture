import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import FileSystem from "../../../../components/development/filesystem/FileSystem";
import { FileSystemNode } from "../../../../types/FileSystem";
import apiClient from "../../../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../../../utils/api/ApiClientFactory", () => ({
  default: {
    onFileSystemUpdate: vi.fn(),
    deleteFileSystemNode: vi.fn(),
    createFileSystemNode: vi.fn(),
  },
}));

const mockedEnqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
  enqueueSnackbar: (message: string, options: { variant: string }) =>
    mockedEnqueueSnackbar(message, options),
}));

// --- Test Data ---
const mockFileSystem: FileSystemNode[] = [
  {
    label: "src",
    path: "src",
    type: "directory",
    children: [
      { label: "index.js", path: "src/index.js", type: "file", children: [] },
    ],
  },
  { label: "package.json", path: "package.json", type: "file", children: [] },
];

// --- Tests ---
describe("FileSystem", () => {
  const mockOnSetActiveFile = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = () => {
    const user = userEvent.setup();
    render(<FileSystem onSetActiveFile={mockOnSetActiveFile} />);
    return { user };
  };

  test("should fetch and display the file system", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });

    // Act
    setup();

    // Assert
    expect(await screen.findByText("src")).toBeInTheDocument();
    expect(screen.getByText("package.json")).toBeInTheDocument();
  });

  test("should handle errors during file system fetching", async () => {
    // Arrange
    const fetchError = new Error("Failed to subscribe");
    (apiClient.onFileSystemUpdate as Mock).mockRejectedValue(fetchError);

    // Act
    setup();

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error subscribing to filesystem updates: ${fetchError.message}`,
        { variant: "error" }
      );
    });
  });

  test("should call onSetActiveFile when a file is clicked", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });
    const { user } = setup();

    // Act
    const fileItem = await screen.findByText("package.json");
    await user.click(fileItem);

    // Assert
    expect(mockOnSetActiveFile).toHaveBeenCalledWith(mockFileSystem[1]);
  });

  test("should NOT call onSetActiveFile when a directory is clicked", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });
    const { user } = setup();

    // Act
    const directoryItem = await screen.findByText("src");
    await user.click(directoryItem);

    // Assert
    expect(mockOnSetActiveFile).not.toHaveBeenCalled();
  });

  test("should call delete API when a file is selected and delete is clicked", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });
    (apiClient.deleteFileSystemNode as Mock).mockResolvedValue(undefined);
    const { user } = setup();

    // Act
    const fileItem = await screen.findByText("package.json");
    await user.click(fileItem);
    const deleteButton = screen.getByTestId("delete-node-button");
    await user.click(deleteButton);

    // Assert
    expect(apiClient.deleteFileSystemNode).toHaveBeenCalledWith("package.json");
  });

  test("should show info snackbar when delete is clicked without a selection", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });
    const { user } = setup();
    await screen.findByText("package.json"); // wait for render
    const deleteButton = screen.getByTestId("delete-node-button");

    // Act
    await user.click(deleteButton);

    // Assert
    expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
      "Please select a file or folder to delete.",
      { variant: "info" }
    );
    expect(apiClient.deleteFileSystemNode).not.toHaveBeenCalled();
  });

  test("should open create file dialog", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });
    const { user } = setup();
    await screen.findByText("package.json");
    const newFileButton = screen.getByTestId("new-file-button");

    // Act
    await user.click(newFileButton);

    // Assert
    expect(
      await screen.findByText("Create new file", {}, { timeout: 3000 })
    ).toBeInTheDocument();
  });

  test("should open create directory dialog", async () => {
    // Arrange
    (apiClient.onFileSystemUpdate as Mock).mockImplementation((callback) => {
      callback(mockFileSystem);
      return Promise.resolve(() => {});
    });
    const { user } = setup();
    await screen.findByText("package.json");
    const newFolderButton = screen.getByTestId("new-folder-button");

    // Act
    await user.click(newFolderButton);

    // Assert
    expect(
      await screen.findByText("Create new directory", {}, { timeout: 3000 })
    ).toBeInTheDocument();
  });
});
