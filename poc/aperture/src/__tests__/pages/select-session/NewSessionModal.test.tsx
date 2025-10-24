import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router";
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";
import NewSessionModal from "../../../pages/select-session/NewSessionModal";
import apiClient from "../../../utils/api/ApiClientFactory";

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

vi.mock("react-router", async () => {
    const actual = await import("react-router");
    return {
      ...actual,
      useNavigate: vi.fn(),
    };
});
  
describe("NewSessionModal", () => {
    const mockOnClose = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    const setup = () => {
        const user = userEvent.setup();
        render(
            <MemoryRouter>
                <NewSessionModal
                    modalOpen={true}
                    onClose={mockOnClose}
                />
            </MemoryRouter>
        );
        return { user };
    }
    test("should create session successfully and close modal", async () => {
        // Arrange
        (apiClient.createSession as Mock).mockResolvedValue(undefined);
        const mockNavigate = vi.fn();
        (useNavigate as Mock).mockReturnValue(mockNavigate);

        const { user } = setup();
        const configInput = screen.getByLabelText("configeditor");
        const nameInput = screen.getByText("Session name");
        const saveButton = screen.getByText("Save");

        // Act
        await user.type(configInput, "ubuntu:latest");
        await user.type(nameInput, "testSession");
        await user.click(saveButton);

        // Assert
        expect(apiClient.createSession).toHaveBeenCalledWith("testSession", "ubuntu:latest");
        await waitFor(() => {
              expect(mockOnClose).toHaveBeenCalledTimes(1);
        });
        expect(mockNavigate).toHaveBeenCalledWith("/select-view");
    });
    test("should handle error when creating session", async () => {
        (apiClient.createSession as Mock).mockResolvedValue(undefined);
        const mockNavigate = vi.fn();
        (useNavigate as Mock).mockReturnValue(mockNavigate);

        const { user } = setup();
        const configInput = screen.getByLabelText("configeditor");
        const nameInput = screen.getByText("Session name");
        const saveButton = screen.getByText("Save");

        // Act
        await user.type(configInput, "ubuntu:latest");
        await user.type(nameInput, "testSession");
        await user.click(saveButton);

        // Assert
        expect(mockOnClose).not.toHaveBeenCalled();
        expect(mockNavigate).not.toHaveBeenCalled();
    })
});