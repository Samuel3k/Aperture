import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import { RegisterForm } from "../../pages/Register";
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
describe("RegisterForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RegisterForm />
      </MemoryRouter>
    );
    return { user };
  };

  test("should render all form elements using test IDs", () => {
    setup();
    expect(screen.getByTestId("email-input")).toBeInTheDocument();
    expect(screen.getByTestId("password-input")).toBeInTheDocument();
    expect(screen.getByTestId("register-button")).toBeInTheDocument();
    expect(screen.getByTestId("login-link")).toBeInTheDocument();
  });

  test("should successfully register and navigate on valid credentials", async () => {
    // Arrange
    const { user } = setup();
    (apiClient.register as Mock).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve({ success: true }), 100)
        )
    );

    // Act
    await user.type(screen.getByTestId("email-input"), "test@example.com");
    await user.type(screen.getByTestId("password-input"), "password123");
    await user.click(screen.getByTestId("register-button"));

    // Assert
    await waitFor(() => {
      const registerButton = screen.getByTestId("register-button");
      expect(registerButton).toBeDisabled();
    });

    expect(apiClient.register).toHaveBeenCalledWith(
      "test@example.com",
      "password123"
    );

    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/");
    });
  });

  test("should display an error message on failed registration", async () => {
    // Arrange
    const { user } = setup();
    (apiClient.register as Mock).mockRejectedValue(
      new Error("Registration failed")
    );

    // Act
    await user.type(screen.getByTestId("email-input"), "fail@example.com");
    await user.type(screen.getByTestId("password-input"), "weakpassword");
    await user.click(screen.getByTestId("register-button"));

    // Assert
    const errorAlert = await screen.findByTestId("error-alert");
    expect(errorAlert).toBeInTheDocument();
    expect(errorAlert).toHaveTextContent("Registration failed");
    expect(screen.getByTestId("register-button")).not.toBeDisabled();
  });

  test("should navigate to the login page when login link is clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/" element={<h1>Login Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

    // Act
    await user.click(screen.getByTestId("login-link"));

    // Assert
    const loginHeading = await screen.findByRole("heading", {
      name: /login page/i,
    });
    expect(loginHeading).toBeInTheDocument();
  });
});
