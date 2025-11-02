import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import { LoginForm } from "../../pages/Login";
import apiClient from "../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../utils/api/ApiClientFactory", () => ({
  default: {
    login: vi.fn(),
    detectConfig: vi.fn(),
    connect: vi.fn(),
    requestProjects: vi.fn(),
    setClientConfig: vi.fn(),
  },
}));

const mockedNavigate = vi.fn();
vi.mock("react-router", async () => {
  const original =
    await vi.importActual<typeof import("react-router")>("react-router");
  return {
    ...original,
    useNavigate: () => mockedNavigate,
  };
});

const mockedEnqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
  useSnackbar: () => ({ enqueueSnackbar: mockedEnqueueSnackbar }),
}));

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
}));

// --- Tests ---
describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginForm />
      </MemoryRouter>
    );
    return { user };
  };

  test("should render initial state correctly", () => {
    setup();
    expect(screen.getByTestId("select-config-button")).toBeInTheDocument();
    expect(screen.getByTestId("login-button")).toBeInTheDocument();
    expect(screen.getByTestId("login-button")).toBeDisabled();
    expect(screen.getByTestId("edit-config-button")).toBeInTheDocument();
  });

  test("should successfully login and navigate after selecting a file", async () => {
    // Arrange
    const FAKE_CONFIG_PATH = "/Users/test/config.toml";
    const { user } = setup();
    (apiClient.connect as Mock).mockResolvedValue(undefined);
    (apiClient.login as Mock).mockResolvedValue({ success: true });
    vi.mocked(await import("@tauri-apps/plugin-dialog")).open.mockResolvedValue(
      FAKE_CONFIG_PATH
    );

    // Act
    const selectFileButton = screen.getByTestId("select-config-button");
    await user.click(selectFileButton);

    // Assert file selection
    await waitFor(() => {
      expect(apiClient.setClientConfig).toHaveBeenCalledWith(FAKE_CONFIG_PATH);
    });
    expect(await screen.findByTestId("config-file-chip")).toHaveTextContent(
      "config.toml"
    );
    const loginButton = screen.getByTestId("login-button");
    expect(loginButton).not.toBeDisabled();

    // Act login
    await user.click(loginButton);

    // Assert login process
    expect(apiClient.connect).toHaveBeenCalledTimes(1);
    expect(apiClient.login).toHaveBeenCalledTimes(1);
    expect(apiClient.requestProjects).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/select-project");
    });
  });

  test("should display an error message on failed connection", async () => {
    // Arrange
    const FAKE_CONFIG_PATH = "/Users/test/config.toml";
    const { user } = setup();
    const connectionError = new Error("Connection failed");
    (apiClient.connect as Mock).mockRejectedValue(connectionError);
    vi.mocked(await import("@tauri-apps/plugin-dialog")).open.mockResolvedValue(
      FAKE_CONFIG_PATH
    );

    // Act
    await user.click(screen.getByTestId("select-config-button"));
    const loginButton = await screen.findByTestId("login-button");
    await user.click(loginButton);

    // Assert
    await waitFor(() => {
      expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
        connectionError.message,
        { variant: "error" }
      );
    });
    expect(mockedNavigate).not.toHaveBeenCalled();
    expect(screen.getByTestId("login-button")).not.toBeDisabled();
  });

  test("should navigate to the config editor when edit config button is clicked", async () => {
    // Arrange
    const { user } = setup();

    // Act
    await user.click(screen.getByTestId("edit-config-button"));

    // Assert
    expect(mockedNavigate).toHaveBeenCalledWith("/client-config");
  });
});
