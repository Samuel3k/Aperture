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
        // TODO: project selection screen
        // Arrange
        (apiClient.createSession as Mock).mockResolvedValue(undefined);
        const mockNavigate = vi.fn();
        (useNavigate as Mock).mockReturnValue(mockNavigate);

        const { user } = setup();
        const configEditor = screen.getByLabelText("configeditor");
        const configInput = configEditor.querySelector("textarea") as HTMLElement;
        const nameInput = screen.getByTestId("config-name-input");
        const saveButton = screen.getByText("Save");

        // Act
        await user.type(configInput, "ubuntu:latest");
        await user.type(nameInput, "testSession");
        await user.click(saveButton);

        // Assert
        await waitFor(() => {
              expect(mockOnClose).toHaveBeenCalledTimes(1);
        });
        expect(apiClient.createSession).toHaveBeenCalledWith("testSession", "ubuntu:latest");
        expect(mockNavigate).toHaveBeenCalledWith("/select-view");
    });
    test("should handle error when creating session", async () => {
        const creationError = new Error("Not enough resources");
        (apiClient.createSession as Mock).mockRejectedValue(creationError);
        const mockNavigate = vi.fn();
        (useNavigate as Mock).mockReturnValue(mockNavigate);

        const { user } = setup();
        const configInput = screen.getByLabelText("configeditor");
        const nameInput = screen.getByLabelText("config-name-input");
        const saveButton = screen.getByText("Save");

        // Act
        await user.type(configInput, "ubuntu:latest");
        await user.type(nameInput, "testSession");
        await user.click(saveButton);

        // Assert
        expect(mockOnClose).not.toHaveBeenCalled();
        expect(mockNavigate).not.toHaveBeenCalled();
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
        const cancelButton = screen.getByText("Cancel");

        // Act
        await user.click(cancelButton);

        // Assert
        expect(mockOnClose).toHaveBeenCalledTimes(1);
    })
});
