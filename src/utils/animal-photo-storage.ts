import { observable } from "@legendapp/state";
import { useValue } from "@legendapp/state/react";
import { File } from "expo-file-system";

import { processAnimalPhoto } from "@/utils/image-processing";
import {
  clearManagedFiles,
  deleteManagedFile,
  isManagedFile,
  managedDirectory,
  managedFileUri,
  safeFileId,
} from "@/utils/managed-files";

export interface AnimalPhotoSource {
  uri: string;
}

const MANAGED_DIRECTORY_NAME = "animal-photos";
const MANAGED_EXTENSION = ".webp";
const STAGING_SUFFIX = ".staging";

export function managedAnimalPhotoUri(animalId: string): string {
  return new File(
    managedDirectory(MANAGED_DIRECTORY_NAME),
    `${safeFileId(animalId)}${MANAGED_EXTENSION}`,
  ).uri;
}

function deleteCacheFile(uri: string): void {
  try {
    new File(uri).delete();
  } catch {}
}

export const animalPhotoRevisions$ = observable<Record<string, number>>({});

export function bumpAnimalPhotoRevision(uri: string): void {
  animalPhotoRevisions$[uri].set((n) => (n ?? 0) + 1);
}

export async function importAnimalPhoto(
  source: AnimalPhotoSource,
  animalId: string,
): Promise<string> {
  const processedUri = await processAnimalPhoto(source.uri);
  const directory = managedDirectory(MANAGED_DIRECTORY_NAME);
  directory.create({ idempotent: true, intermediates: true });

  const filename = `${safeFileId(animalId)}${MANAGED_EXTENSION}`;
  const stagingFile = new File(directory, `${filename}${STAGING_SUFFIX}`);
  const destination = new File(directory, filename);

  try {
    await new File(processedUri).copy(stagingFile, { overwrite: true });
    await stagingFile.move(destination, { overwrite: true });
    bumpAnimalPhotoRevision(destination.uri);
    return destination.uri;
  } catch (error) {
    if (stagingFile.exists) stagingFile.delete();
    throw error;
  } finally {
    deleteCacheFile(processedUri);
  }
}

export function getAnimalPhotoUri(photo: string): string {
  return managedFileUri(MANAGED_DIRECTORY_NAME, photo);
}

export function useAnimalPhotoUri(photo: string): string {
  const uri = getAnimalPhotoUri(photo);
  const revision = useValue(animalPhotoRevisions$[uri]);
  return revision ? `${uri}?v=${revision}` : uri;
}

export function isManagedAnimalPhoto(uri: string): boolean {
  return isManagedFile(MANAGED_DIRECTORY_NAME, uri);
}

export function deleteManagedAnimalPhoto(photo?: string): void {
  deleteManagedFile(MANAGED_DIRECTORY_NAME, photo);
}

export function clearManagedAnimalPhotos(): void {
  clearManagedFiles(MANAGED_DIRECTORY_NAME);
}
