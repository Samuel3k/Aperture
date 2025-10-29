import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import NoteAddIcon from "@mui/icons-material/NoteAdd";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Box, IconButton } from "@mui/material";
import { RichTreeView } from "@mui/x-tree-view/RichTreeView";
import { enqueueSnackbar } from "notistack";
import React, { useCallback, useEffect, useState } from "react";

import { FileSystemNode } from "../../../types/FileSystem";
import apiClient from "../../../utils/api/ApiClientFactory";
import { DevPanel } from "../DevPanel";
import CreateNodeDialog from "./CreateNodeDialog";

interface FileSystemProps {
  onSetActiveFile: (node: FileSystemNode) => void;
}

// Helper function to find a node by its path in the tree
const findNode = (
  nodes: FileSystemNode[],
  path: string
): FileSystemNode | null => {
  for (const node of nodes) {
    if (node.path === path) {
      return node;
    }
    if (node.children) {
      const found = findNode(node.children, path);
      if (found) {
        return found;
      }
    }
  }
  return null;
};

function FileSystem({ onSetActiveFile }: FileSystemProps) {
  const [items, setItems] = useState<FileSystemNode[]>([]);
  const [selectedNodePath, setSelectedNodePath] = useState<string | null>(null);

  // State for dialogs
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createDialogType, setCreateDialogType] = useState<
    "file" | "directory"
  >("file");

  const fetchFiles = useCallback(async () => {
    try {
      await apiClient.syncFileSystem();
    } catch (err: unknown) {
      console.log(`Failed to fetch file system: ${err.message}`, { variant: "error" });
    }
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    apiClient
      .onFileSystemUpdate((newItems) => {
        console.log("BBBBB");
        setItems(newItems);
      })
      .then((unlistenFn) => {
        unsubscribe = unlistenFn;
      })
      .catch((err) => {
        enqueueSnackbar(
          `Error subscribing to filesystem updates: ${err.message}`,
          {
            variant: "error",
          }
        );
      });

    fetchFiles();

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [fetchFiles]);

  const handleCreate = (nodeName: string) => {
    const parent =
      selectedNodePath &&
      findNode(items, selectedNodePath)?.type === "directory"
        ? selectedNodePath
        : "";
    const newPath = parent ? `${parent}/${nodeName}` : nodeName;

    apiClient
      .createFileSystemNode(newPath, createDialogType)
      .catch(console.error);
  };

  const handleDelete = () => {
    if (!selectedNodePath) {
      enqueueSnackbar("Please select a file or folder to delete.", {
        variant: "info",
      });
      return;
    }
    apiClient.deleteFileSystemNode(selectedNodePath).catch(console.error);
  };

  const handleNodeSelect = (
    _event: React.SyntheticEvent | null,
    itemId: string | null
  ) => {
    setSelectedNodePath(itemId);

    if (itemId) {
      const node = findNode(items, itemId);
      if (node && node.type === "file") {
        onSetActiveFile(node);
      }
    }
  };

  const openCreateDialog = (type: "file" | "directory") => {
    setCreateDialogType(type);
    setCreateDialogOpen(true);
  };

  return (
    <DevPanel>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 10px",
        }}
      >
        <FolderOpenOutlinedIcon />
        <Box>
          <IconButton
            data-testid="refresh-button"
            title="Refresh"
            size="small"
            onClick={fetchFiles}
          >
            <RefreshIcon />
          </IconButton>
          <IconButton
            data-testid="new-file-button"
            title="New File"
            size="small"
            onClick={() => openCreateDialog("file")}
          >
            <NoteAddIcon />
          </IconButton>
          <IconButton
            data-testid="new-folder-button"
            title="New Folder"
            size="small"
            onClick={() => openCreateDialog("directory")}
          >
            <CreateNewFolderIcon />
          </IconButton>
          <IconButton
            data-testid="delete-node-button"
            title="Delete"
            size="small"
            onClick={handleDelete}
          >
            <DeleteOutlineOutlinedIcon />
          </IconButton>
        </Box>
      </Box>
      <RichTreeView
        items={items}
        getItemId={(item) => item.path}
        getItemLabel={(item) => item.label}
        getItemChildren={(item) => item.children ?? []}
        onSelectedItemsChange={handleNodeSelect}
      />

      <CreateNodeDialog
        open={createDialogOpen}
        type={createDialogType}
        onClose={() => setCreateDialogOpen(false)}
        onCreate={handleCreate}
      />
    </DevPanel>
  );
}

export default FileSystem;
