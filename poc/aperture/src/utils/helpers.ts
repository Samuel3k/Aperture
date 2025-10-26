export function getFileName(path: string) {
  // Handle both forward slashes (Unix) and backslashes (Windows)
  const lastSlashIndex = path.lastIndexOf('/');
  const lastBackslashIndex = path.lastIndexOf('\\');

  const lastSeparatorIndex = Math.max(lastSlashIndex, lastBackslashIndex);

  if (lastSeparatorIndex !== -1) {
    return path.substring(lastSeparatorIndex + 1);
  } else {
    return path;
  }
}
