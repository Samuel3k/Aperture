import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import { LoginForm } from "../../pages/Login";
import apiClient from "../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../utils/api/ApiClientFactory", () => ({
  default: {
    login: vi.fn(),
    register: vi.fn(),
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

  test("should render all form elements using test IDs", () => {
    setup();
    expect(screen.getByTestId("email-input")).toBeInTheDocument();
    expect(screen.getByTestId("password-input")).toBeInTheDocument();
    expect(screen.getByTestId("login-button")).toBeInTheDocument();
    expect(screen.getByTestId("register-link")).toBeInTheDocument();
    expect(screen.getByTestId("edit-config-button")).toBeInTheDocument();
  });

  test("should successfully log in and navigate on valid credentials", async () => {
    // Arrange
    const { user } = setup();
    (apiClient.login as Mock).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve({ success: true }), 100)
        )
    );

    // Act
    await user.type(screen.getByTestId("email-input"), "test@example.com");
    await user.type(screen.getByTestId("password-input"), "password123");
    await user.click(screen.getByTestId("login-button"));

    // Assert
    await waitFor(() => {
      const loginButton = screen.getByTestId("login-button");
      expect(loginButton).toBeDisabled();
    });

    expect(apiClient.login).toHaveBeenCalledWith(
      "test@example.com",
      "password123"
    );

    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/select-project");
    });
  });

  test("should display an error message on failed login", async () => {
    // Arrange
    const { user } = setup();
    (apiClient.login as Mock).mockRejectedValue(
      new Error("Invalid credentials")
    );

    // Act
    await user.type(screen.getByTestId("email-input"), "wrong@example.com");
    await user.type(screen.getByTestId("password-input"), "wrongpassword");
    await user.click(screen.getByTestId("login-button"));

    // Assert
    const errorAlert = await screen.findByTestId("error-alert");
    expect(errorAlert).toBeInTheDocument();
    expect(errorAlert).toHaveTextContent("Invalid credentials");

    expect(screen.getByTestId("login-button")).not.toBeDisabled();
  });

  test("should navigate to the register page when register link is clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<h1>Register Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

    // Act
    await user.click(screen.getByTestId("register-link"));

    // Assert:
    const registerHeading = await screen.findByRole("heading", {
      name: /register page/i,
    });
    expect(registerHeading).toBeInTheDocument();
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
