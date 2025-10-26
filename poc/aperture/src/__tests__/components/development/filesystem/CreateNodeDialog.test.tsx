import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";

import CreateNodeDialog from "../../../../components/development/filesystem/CreateNodeDialog";

describe("CreateNodeDialog", () => {
  const mockOnClose = vi.fn();
  const mockOnCreate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = (type: "file" | "directory") => {
    const user = userEvent.setup();
    render(
      <CreateNodeDialog
        open={true}
        type={type}
        onClose={mockOnClose}
        onCreate={mockOnCreate}
      />
    );
    return { user };
  };

  test("should render the dialog for creating a file", () => {
    // Arrange
    setup("file");

    // Assert
    expect(screen.getByText("Create new file")).toBeInTheDocument();
    expect(
      screen.getByLabelText("file name", { exact: false })
    ).toBeInTheDocument();
  });

  test("should render the dialog for creating a directory", () => {
    // Arrange
    setup("directory");

    // Assert
    expect(screen.getByText("Create new directory")).toBeInTheDocument();
    expect(
      screen.getByLabelText("directory name", { exact: false })
    ).toBeInTheDocument();
  });

  test("should call onCreate and onClose when create button is clicked with a valid name", async () => {
    // Arrange
    const { user } = setup("file");
    const input = screen.getByTestId("node-name-input");
    const createButton = screen.getByTestId("create-node-button");
    const nodeName = "new-test-file.js";

    // Act
    await user.type(input, nodeName);
    await user.click(createButton);

    // Assert
    expect(mockOnCreate).toHaveBeenCalledWith(nodeName);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("should call onCreate and onClose when Enter is pressed in the input", async () => {
    // Arrange
    const { user } = setup("file");
    const input = screen.getByTestId("node-name-input");
    const nodeName = "enter-pressed-file.js";

    // Act
    await user.type(input, `${nodeName}{enter}`);

    // Assert
    expect(mockOnCreate).toHaveBeenCalledWith(nodeName);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("should call onClose when cancel button is clicked", async () => {
    // Arrange
    const { user } = setup("file");
    const cancelButton = screen.getByTestId("cancel-create-node-button");

    // Act
    await user.click(cancelButton);

    // Assert
    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(mockOnCreate).not.toHaveBeenCalled();
  });

  test("create button should be disabled when the name is empty", () => {
    // Arrange
    setup("file");
    const createButton = screen.getByTestId("create-node-button");

    // Assert
    expect(createButton).toBeDisabled();
  });
});