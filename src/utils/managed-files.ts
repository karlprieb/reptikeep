import { Directory, File, Paths } from "expo-file-system";

export function managedDirectory(name: string): Directory {
  return new Directory(Paths.document, name);
}

export function safeFileId(id: string): string {
  const safeId = id.replace(/[^a-z0-9_-]/gi, "");
  if (!safeId) throw new Error("Id cannot be used as a file name");
  return safeId;
}

export function managedFileUri(directoryName: string, stored: string): string {
  const fileName = stored.split("/").pop();
  return fileName
    ? new File(managedDirectory(directoryName), fileName).uri
    : stored;
}

export function isManagedFile(directoryName: string, uri: string): boolean {
  const directoryUri = managedDirectory(directoryName).uri.replace(/\/$/, "");
  if (!uri.startsWith(`${directoryUri}/`)) return false;

  const name = uri.slice(directoryUri.length + 1);
  return name.length > 0 && !name.includes("/");
}

export function deleteManagedFile(
  directoryName: string,
  stored?: string,
): void {
  const fileName = stored?.split("/").pop();
  if (!fileName || fileName === "." || fileName === "..") return;

  const file = new File(managedDirectory(directoryName), fileName);
  if (file.exists) file.delete();
}

export function clearManagedFiles(directoryName: string): void {
  const directory = managedDirectory(directoryName);
  if (directory.exists) directory.delete();
}
