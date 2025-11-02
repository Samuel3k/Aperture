import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import NewSessionModal from "../../../pages/select-session/NewSessionModal";
import apiClient from "../../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../../utils/api/ApiClientFactory", () => ({
  default: {
    createSession: vi.fn(),
  },
}));

const mockedEnqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
  enqueueSnackbar: (message: string, options: { variant: string }) =>
    mockedEnqueueSnackbar(message, options),
}));

const mockedNavigate = vi.fn();
vi.mock("react-router", async () => {
  const actual = await vi.importActual<typeof import("react-router")>("react-router");
  return {
    ...actual,
    useNavigate: () => mockedNavigate,
  };
});

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
}));

vi.mock("@tauri-apps/plugin-fs", () => ({
  readTextFile: vi.fn(),
}));

// --- Tests ---
describe("NewSessionModal", () => {
  const mockOnClose = vi.fn();
  const PROJECT_NAME = "Test Project Alpha";

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem("selectedProject", PROJECT_NAME);
  });

  const setup = () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <NewSessionModal modalOpen={true} onClose={mockOnClose} />
      </MemoryRouter>
    );
    return { user };
  };

  test("should create session successfully and close modal", async () => {
    // Arrange
    (apiClient.createSession as Mock).mockResolvedValue(undefined);
    const { user } = setup();

    const configEditorContainer = screen.getByTestId("config-editor-container");
    const configInput = within(configEditorContainer).getByRole("textbox");
    const nameInput = screen.getByTestId("session-name-input");
    const createButton = screen.getByTestId("create-session-button");

    // Act
    await user.type(configInput, "ubuntu:latest");
    await user.type(nameInput, "testSession");
    await user.click(createButton);

    // Assert
    expect(apiClient.createSession).toHaveBeenCalledWith(
      "testSession",
      "ubuntu:latest",
      PROJECT_NAME
    );

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
    expect(mockedNavigate).toHaveBeenCalledWith("/select-view");
  });

  test("should handle error when creating session", async () => {
    // Arrange
    const creationError = new Error("Not enough resources");
    (apiClient.createSession as Mock).mockRejectedValue(creationError);
    const { user } = setup();

    const configEditorContainer = screen.getByTestId("config-editor-container");
    const configInput = within(configEditorContainer).getByRole("textbox");
    const nameInput = screen.getByTestId("session-name-input");
    const createButton = screen.getByTestId("create-session-button");

    // Act
    await user.type(configInput, "some-config-value");
    await user.type(nameInput, "failedSession");
    await user.click(createButton);

    // Assert
    expect(mockOnClose).not.toHaveBeenCalled();
    expect(mockedNavigate).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error creating session: ${creationError.message}`,
        { variant: "error" }
      );
    });
  });

  test("should call onClose when the cancel button is clicked", async () => {
    // Arrange
    const { user } = setup();
    const cancelButton = screen.getByTestId("cancel-session-button");

    // Act
    await user.click(cancelButton);

    // Assert
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
