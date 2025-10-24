import { beforeEach, describe, expect, Mock, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import userEvent from "@testing-library/user-event";
import SessionSelection from "../../../pages/select-session/SessionSelection";
import { mockIPC } from '@tauri-apps/api/mocks';
import { SessionState } from "../../../types/Session";
import apiClient from "../../../utils/api/ApiClientFactory";
import { emit } from "@tauri-apps/api/event";


vi.mock("../../../utils/api/ApiClientFactory", () => ({
    default: {
      deleteSession: vi.fn(),
      connectToSession: vi.fn(),
      fetchSessions: vi.fn(),
    },
  }));
  
const mockSessions = [
    {
        name: "MockSession foo",
        id: 0,
        state: SessionState.Running
    },
    {
        name: "MockSession bar",
        id: 1,
        state: SessionState.Abandoned
    }
]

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
  
describe("SessionsSelection", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const setup = () => {
        const user = userEvent.setup();
        render(
            <MemoryRouter>
                <SessionSelection />
            </MemoryRouter>
    );
    return { user };
    }

    test("should fetch sessions and display after available event", async () => {
        
        // Arrange
        (apiClient.fetchSessions as Mock).mockResolvedValue(undefined);
        mockIPC(() => {}, { shouldMockEvents: true });
        // Act
        setup();
        const mockSessionsSerialized = mockSessions.map(s => ({
            ...s,
            id: s.id.toString(),
        }));
        emit("available", JSON.stringify(mockSessionsSerialized));

        //Assert
        expect(await screen.findByText("MockSession foo")).toBeInTheDocument();
        expect(await screen.findByText("MockSession bar")).toBeInTheDocument();
        
    });

    test("should handle errors during session fetching", async () => {

        // Arrange
        const fetchError = new Error("Failed to fetch projects");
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
        expect(screen.queryByText("MockSession foo")).not.toBeInTheDocument();
      });
    
    test("should allow connection to existing session", async () => {

        // Arrange
        const mockNavigate = vi.fn();
        (useNavigate as Mock).mockReturnValue(mockNavigate);


        (apiClient.connectToSession as Mock).mockResolvedValue(undefined);
        (apiClient.fetchSessions as Mock).mockResolvedValue(undefined);
        mockIPC(() => {}, { shouldMockEvents: true });
        const mockSessionsSerialized = mockSessions.map(s => ({
            ...s,
            id: s.id.toString(),
        }));
        const { user } = setup();

        emit("available", JSON.stringify(mockSessionsSerialized));

        
        await screen.findByText("MockSession foo");
        const sessionButton = screen.getByText("MockSession foo");


        // Act
        await user.click(sessionButton)
        
        // Assert
        expect(mockNavigate).toHaveBeenCalledWith("/select-view");

    });
    test("should handle error when trying to connect to existing session", async () => {
        // Arrange
        const mockNavigate = vi.fn();
        (useNavigate as Mock).mockReturnValue(mockNavigate);

        const connectionError = new Error("beep boop");
        (apiClient.connectToSession as Mock).mockRejectedValue(connectionError);
        (apiClient.fetchSessions as Mock).mockResolvedValue(undefined);
        mockIPC(() => {}, { shouldMockEvents: true });
        const mockSessionsSerialized = mockSessions.map(s => ({
            ...s,
            id: s.id.toString(),
        }));
        const { user } = setup();

        emit("available", JSON.stringify(mockSessionsSerialized));

        
        await screen.findByText("MockSession foo");
        const sessionButton = screen.getByText("MockSession foo");


        // Act
        await user.click(sessionButton)
        
        // Assert
        await waitFor(() => {
            expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
              `Error connecting to session: ${connectionError.message}`,
              { variant: "error" }
            );
          });
        expect(mockNavigate).not.toHaveBeenCalled();
    });
    test("should be able to delete a session", async () => {
         // Arrange
         (apiClient.deleteSession as Mock).mockResolvedValue(undefined);
         (apiClient.fetchSessions as Mock).mockResolvedValue(undefined);

         mockIPC(() => {}, { shouldMockEvents: true });
         const mockSessionsSerialized = mockSessions.map(s => ({
             ...s,
             id: s.id.toString(),
         }));
         const { user } = setup();
 
         emit("available", JSON.stringify(mockSessionsSerialized));
 
         
         await screen.findByText("MockSession foo");
         const deleteButton = screen.getByLabelText("delete-0");

         // Act
         await user.click(deleteButton);

         // Assert
         expect(apiClient.deleteSession).toHaveBeenCalledWith(0n);
    });
    test("should handle errors when failing to delete a session", async () => {
        // Arrange
        const deleteError = new Error("Session does not exist");
        (apiClient.deleteSession as Mock).mockRejectedValue(deleteError);
        (apiClient.fetchSessions as Mock).mockResolvedValue(undefined);

        mockIPC(() => {}, { shouldMockEvents: true });
        const mockSessionsSerialized = mockSessions.map(s => ({
            ...s,
            id: s.id.toString(),
        }));
        const { user } = setup();

        emit("available", JSON.stringify(mockSessionsSerialized));

        
        await screen.findByText("MockSession foo");
        const deleteButton = screen.getByLabelText("delete-0");

        // Act
        await user.click(deleteButton);

        // Assert
        await waitFor(() => {
            expect(mockedEnqueueSnackbar).toHaveBeenCalledWith(
              `Error deleting session: ${deleteError.message}`,
              { variant: "error" }
            );
          });
    })
})