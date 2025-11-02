import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import { NewProjectModal } from "../../../pages/select-project/NewProjectModal";
import apiClient from "../../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../../utils/api/ApiClientFactory", () => ({
  default: {
    createProject: vi.fn(),
    onUpdateUsers: vi.fn().mockResolvedValue(vi.fn()),
    fetchUsers: vi.fn(),
    requestProjects: vi.fn(),
  },
}));

const mockedEnqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
  enqueueSnackbar: (message: string, options: { variant: string }) =>
    mockedEnqueueSnackbar(message, options),
}));

// --- Tests ---
describe("NewProjectModal", () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = () => {
    const user = userEvent.setup();
    render(<NewProjectModal open={true} onClose={mockOnClose} />);
    return { user };
  };

  test("should create a project successfully and close the modal", async () => {
    // Arrange
    (apiClient.createProject as Mock).mockResolvedValue({
      id: 3,
      name: "New Gamma Project",
    });

    const { user } = setup();
    const input = screen.getByTestId("project-name-input");
    const createButton = screen.getByTestId("create-project-button");

    // Act
    await user.type(input, "New Gamma Project");
    await user.click(createButton);

    // Assert
    expect(apiClient.createProject).toHaveBeenCalledWith("New Gamma Project", []);

    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        "Project created successfully",
        { variant: "success" }
      );
    });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  test("should show an error message on failed project creation", async () => {
    // Arrange
    const createError = new Error("Project name already exists");
    (apiClient.createProject as Mock).mockRejectedValue(createError);

    const { user } = setup();
    const input = screen.getByTestId("project-name-input");
    const createButton = screen.getByTestId("create-project-button");

    // Act
    await user.type(input, "Existing Project");
    await user.click(createButton);

    // Assert
    expect(apiClient.createProject).toHaveBeenCalledWith("Existing Project", []);

    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error creating project: ${createError.message}`,
        { variant: "error" }
      );
    });

    expect(mockOnClose).not.toHaveBeenCalled();
  });

  test("should call onClose when the cancel button is clicked", async () => {
    // Arrange
    const { user } = setup();
    const cancelButton = screen.getByTestId("cancel-create-project-button");

    // Act
    await user.click(cancelButton);

    // Assert
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});