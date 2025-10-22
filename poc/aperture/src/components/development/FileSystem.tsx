import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import NoteAddIcon from "@mui/icons-material/NoteAdd";
import { Box, IconButton } from "@mui/material";
import { RichTreeView } from "@mui/x-tree-view/RichTreeView";
import { useState } from "react";

import { FileSystemNode } from "../../types/FileSystem";
import { DevPanel } from "./DevPanel";

const exampleFiles: FileSystemNode[] = [
  {
    path: "src-tauri",
    name: "src-tauri",
    type: "directory",
    children: [
      {
        path: "src-tauri/Cargo.toml",
        name: "Cargo.toml",
        type: "file",
      },
    ],
  },
  {
    path: "README.md",
    name: "README.md",
    type: "file",
  },
];

function FileSystem() {
  const [items, setItems] = useState<FileSystemNode[]>(exampleFiles);

  const handleCreateFile = () => {
    // TODO: Implement file creation logic
    console.log("Create file action triggered");
  };

  const handleCreateFolder = () => {
    // TODO: Implement folder creation logic
    console.log("Create folder action triggered");
  };

  const handleDelete = () => {
    // TODO: Implement file/directory deletion logic
    console.log("Delete action triggered");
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
          <IconButton size="small" onClick={handleCreateFile}>
            <NoteAddIcon />
          </IconButton>
          <IconButton size="small" onClick={handleCreateFolder}>
            <CreateNewFolderIcon />
          </IconButton>
          <IconButton size="small" onClick={handleDelete}>
            <DeleteOutlineOutlinedIcon />
          </IconButton>
        </Box>
      </Box>
      <RichTreeView
        items={items}
        getItemId={(item) => item.path}
        getItemLabel={(item) => item.name}
        getItemChildren={(item) => item.children ?? []}
      />
    </DevPanel>
  );
}

export default FileSystem;
