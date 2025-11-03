import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";

import { AvatarMenu } from "../../components/general/AvatarMenu";
import apiClient from "../../utils/api/ApiClientFactory";

// --- Mocks ---
vi.mock("../../utils/api/ApiClientFactory", () => ({
  default: {
    logout: vi.fn(),
    disconnectFromSession: vi.fn(),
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
describe("AvatarMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const setup = () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AvatarMenu />
      </MemoryRouter>
    );
    return { user };
  };

  test("should open the menu when the avatar is clicked and show options", async () => {
    // Arrange
    localStorage.setItem("user_email", "test.testov@gmail.com");
    const { user } = setup();

    // Assert initial state
    expect(screen.queryByTestId("logout-button")).not.toBeInTheDocument();

    // Act
    await user.click(screen.getByTestId("avatar-button"));

    // Assert final state
    expect(screen.getByTestId("logout-button")).toBeInTheDocument();
    expect(screen.getByTestId("username-display")).toBeInTheDocument();
    expect(screen.getByTestId("username-display")).toHaveTextContent("test.testov@gmail.com");
  });

  test("should call logout and navigate when the logout button is clicked", async () => {
    // Arrange
    const { user } = setup();
    (apiClient.logout as Mock).mockReturnValue({ success: true });

    // Act
    await user.click(screen.getByTestId("avatar-button"));
    await user.click(screen.getByTestId("logout-button"));

    // Assert
    expect(apiClient.logout).toHaveBeenCalledTimes(1);
    
    await waitFor(() => {
      expect(screen.queryByTestId("logout-button")).not.toBeInTheDocument();
    });

    expect(mockedNavigate).toHaveBeenCalledWith("/");
  });
});