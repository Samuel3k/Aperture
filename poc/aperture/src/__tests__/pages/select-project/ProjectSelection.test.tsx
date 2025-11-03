import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import ProjectSelection from "../../../pages/select-project/ProjectSelection";
import { Project } from "../../../types/Project";
import apiClient from "../../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../../utils/api/ApiClientFactory", () => ({
  default: {
    onProjectsUpdate: vi.fn(),
    deleteProject: vi.fn(),
    requestProjects: vi.fn(),
    onUpdateUsers: vi.fn().mockResolvedValue(vi.fn()),
    fetchUsers: vi.fn(),
  },
}));

const mockedEnqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
  enqueueSnackbar: (message: string, options: { variant: string }) =>
    mockedEnqueueSnackbar(message, options),
}));

// --- Test Data ---
const mockProjects: Project[] = [
  {
    id: "1",
    name: "Project Alpha",
    owner: "",
    members: [],
    issues: [],
    sessions: [],
  },
  {
    id: "2",
    name: "Project Beta",
    owner: "",
    members: [],
    issues: [],
    sessions: [],
  },
];

// --- Tests ---
describe("ProjectSelection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const setup = () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ProjectSelection />
      </MemoryRouter>
    );
    return { user };
  };

  test("should fetch and display projects on successful load", async () => {
    // Arrange
    (apiClient.onProjectsUpdate as Mock).mockImplementation((callback) => {
      callback(mockProjects);
      return Promise.resolve(() => {});
    });

    // Act
    setup();

    // Assert
    expect(await screen.findByText("Project Alpha")).toBeInTheDocument();
    expect(screen.getByText("Project Beta")).toBeInTheDocument();
  });

  test("should handle errors during project fetching", async () => {
    // Arrange
    const fetchError = new Error("Failed to fetch projects");
    (apiClient.onProjectsUpdate as Mock).mockRejectedValue(fetchError);

    // Act
    setup();

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error subscribing to project updates: ${fetchError.message}`,
        { variant: "error" }
      );
    });
    expect(screen.queryByText("Project Alpha")).not.toBeInTheDocument();
  });

  test("should delete a project successfully", async () => {
    // Arrange
    (apiClient.onProjectsUpdate as Mock).mockImplementation((callback) => {
      callback(mockProjects);
      return Promise.resolve(() => {});
    });
    (apiClient.deleteProject as Mock).mockResolvedValue(undefined);

    const { user } = setup();
    await screen.findByText("Project Alpha");

    const deleteButton = screen.getByTestId("delete-project-Project Alpha");

    // Act
    await user.click(deleteButton);

    // Assert
    expect(apiClient.deleteProject).toHaveBeenCalledWith("Project Alpha");
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        "Project deleted successfully",
        { variant: "success" }
      );
    });
  });

  test("should show an error message on failed project deletion", async () => {
    // Arrange
    const deleteError = new Error("Permission denied");
    (apiClient.onProjectsUpdate as Mock).mockImplementation((callback) => {
      callback(mockProjects);
      return Promise.resolve(() => {});
    });
    (apiClient.deleteProject as Mock).mockRejectedValue(deleteError);

    const { user } = setup();
    await screen.findByText("Project Alpha");

    const deleteButton = screen.getByTestId("delete-project-Project Alpha");

    // Act
    await user.click(deleteButton);

    // Assert
    expect(apiClient.deleteProject).toHaveBeenCalledWith("Project Alpha");
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error deleting project: ${deleteError.message}`,
        { variant: "error" }
      );
    });
  });
});
