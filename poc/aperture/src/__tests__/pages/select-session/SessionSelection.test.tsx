import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import SessionSelection from "../../../pages/select-session/SessionSelection";
import { Session } from "../../../types/Session";
import { SessionState } from "../../../types/Session";
import apiClient from "../../../utils/api/ApiClientFactory";

// --- Mocks ---

let onSessionsUpdateCallback: (sessions: Session[]) => void;

vi.mock("../../../utils/api/ApiClientFactory", () => ({
  default: {
    deleteSession: vi.fn(),
    connectToSession: vi.fn(),
    fetchSessions: vi.fn(),
    onSessionsUpdate: vi.fn().mockImplementation((callback) => {
      onSessionsUpdateCallback = callback;
      return Promise.resolve(vi.fn());
    }),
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

vi.mock("@tauri-apps/plugin-dialog", () => ({ open: vi.fn() }));
vi.mock("@tauri-apps/plugin-fs", () => ({ readTextFile: vi.fn() }));

// --- Test Data ---
const mockSessions: Session[] = [
  {
    name: "MockSession foo",
    id: 0n,
    state: SessionState.Running,
    owner: "john_lennon",
    with_access: [],
  },
  {
    name: "MockSession bar",
    id: 1n,
    state: SessionState.Abandoned,
    owner: "john_lennon",
    with_access: [],
  },
];

// --- Tests ---
describe("SessionSelection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem("selectedProject", "test-project");
  });

  const setup = () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SessionSelection />
      </MemoryRouter>
    );
    return { user };
  };

  test("should display sessions when the onSessionsUpdate callback is fired", async () => {
    // Arrange
    (apiClient.fetchSessions as Mock).mockResolvedValue(undefined);
    setup();

    // Act
    onSessionsUpdateCallback(mockSessions);

    // Assert
    expect(await screen.findByText("MockSession foo")).toBeInTheDocument();
    expect(screen.getByText("MockSession bar")).toBeInTheDocument();
  });

  test("should handle errors during the initial session fetch", async () => {
    // Arrange
    const fetchError = new Error("Failed to fetch sessions");
    (apiClient.fetchSessions as Mock).mockRejectedValue(fetchError);

    // Act
    setup();

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error when fetching sessions: ${fetchError.message}`,
        { variant: "error" }
      );
    });
  });

  test("should allow connection to an existing session", async () => {
    // Arrange
    (apiClient.connectToSession as Mock).mockResolvedValue(undefined);
    const { user } = setup();

    // Act
    onSessionsUpdateCallback(mockSessions);
    const sessionButton = await screen.findByText("MockSession foo");
    await user.click(sessionButton);

    // Assert
    expect(apiClient.connectToSession).toHaveBeenCalledWith(0n);
    expect(mockedNavigate).toHaveBeenCalledWith("/select-view");
  });

  test("should handle error when trying to connect to an existing session", async () => {
    // Arrange
    const connectionError = new Error("beep boop");
    (apiClient.connectToSession as Mock).mockRejectedValue(connectionError);
    const { user } = setup();

    // Act
    onSessionsUpdateCallback(mockSessions);
    const sessionButton = await screen.findByText("MockSession foo");
    await user.click(sessionButton);

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error connecting to session: ${connectionError.message}`,
        { variant: "error" }
      );
    });
    expect(mockedNavigate).not.toHaveBeenCalled();
  });

  test("should be able to delete a session", async () => {
    // Arrange
    (apiClient.deleteSession as Mock).mockResolvedValue(undefined);
    const { user } = setup();

    // Act
    onSessionsUpdateCallback(mockSessions);
    const deleteButton = await screen.findByLabelText("delete-0");
    await user.click(deleteButton);

    // Assert
    expect(apiClient.deleteSession).toHaveBeenCalledWith(0n);
  });

  test("should handle errors when failing to delete a session", async () => {
    // Arrange
    const deleteError = new Error("Session does not exist");
    (apiClient.deleteSession as Mock).mockRejectedValue(deleteError);
    const { user } = setup();

    // Act
    onSessionsUpdateCallback(mockSessions);
    const deleteButton = await screen.findByLabelText("delete-0");
    await user.click(deleteButton);

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        `Error deleting session: ${deleteError.message}`,
        { variant: "error" }
      );
    });
  });
});
