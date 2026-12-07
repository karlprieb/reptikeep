import { File, FileMode } from "expo-file-system";

import {
  clearManagedFiles,
  deleteManagedFile,
  managedDirectory,
  managedFileUri,
  safeFileId,
} from "@/utils/managed-files";

export const DOCUMENT_EXTENSIONS = ["pdf", "jpg", "png", "heic"] as const;
export type DocumentExtension = (typeof DOCUMENT_EXTENSIONS)[number];

export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export interface DocumentSource {
  extension: DocumentExtension;
  size: number;
}

const MANAGED_DIRECTORY_NAME = "animal-documents";
const STAGING_SUFFIX = ".staging";
const HEAD_BYTES = 32;

const HEIF_BRANDS = [
  "heic",
  "heix",
  "heim",
  "heis",
  "hevc",
  "hevx",
  "hevm",
  "hevs",
  "mif1",
  "msf1",
];

const MIME_TYPES: Record<DocumentExtension, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  png: "image/png",
  heic: "image/heic",
};

const UTIS: Record<DocumentExtension, string> = {
  pdf: "com.adobe.pdf",
  jpg: "public.jpeg",
  png: "public.png",
  heic: "public.heic",
};

export class UnsupportedDocumentError extends Error {}

export class DocumentTooLargeError extends Error {
  constructor(readonly size: number) {
    super("Document exceeds the maximum size");
  }
}

export function managedAnimalDocumentUri(
  documentId: string,
  extension: DocumentExtension,
): string {
  return new File(
    managedDirectory(MANAGED_DIRECTORY_NAME),
    `${safeFileId(documentId)}.${extension}`,
  ).uri;
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

export function sniffDocumentExtension(
  head: Uint8Array,
): DocumentExtension | undefined {
  if (ascii(head, 0, 4) === "%PDF") return "pdf";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpg";
  if (
    head[0] === 0x89 &&
    head[1] === 0x50 &&
    head[2] === 0x4e &&
    head[3] === 0x47
  )
    return "png";
  if (ascii(head, 4, 4) !== "ftyp") return undefined;

  const boxSize =
    ((head[0] << 24) | (head[1] << 16) | (head[2] << 8) | head[3]) >>> 0;
  const end = Math.min(head.length, boxSize || head.length);
  const brands = [ascii(head, 8, 4)];
  for (let offset = 16; offset + 4 <= end; offset += 4)
    brands.push(ascii(head, offset, 4));

  return brands.some((brand) => HEIF_BRANDS.includes(brand))
    ? "heic"
    : undefined;
}

export function documentMimeType(extension: DocumentExtension): string {
  return MIME_TYPES[extension];
}

export function documentUti(extension: DocumentExtension): string {
  return UTIS[extension];
}

function measureSource(uri: string): number {
  const source = new File(uri);
  if (!source.exists) throw new Error("Document file is unreadable");

  const size = source.size ?? 0;
  if (size > MAX_DOCUMENT_BYTES) throw new DocumentTooLargeError(size);

  return size;
}

function readHead(uri: string): Uint8Array {
  const handle = new File(uri).open(FileMode.ReadOnly);
  try {
    return handle.readBytesSync(HEAD_BYTES);
  } finally {
    handle.close();
  }
}

export function inspectDocumentSource(uri: string): DocumentSource {
  const size = measureSource(uri);
  const extension = sniffDocumentExtension(readHead(uri));
  if (!extension) throw new UnsupportedDocumentError("Unsupported file type");

  return { extension, size };
}

export async function importAnimalDocument(
  sourceUri: string,
  documentId: string,
  extension: DocumentExtension,
): Promise<{ uri: string; size: number }> {
  const size = measureSource(sourceUri);
  const directory = managedDirectory(MANAGED_DIRECTORY_NAME);
  directory.create({ idempotent: true, intermediates: true });

  const filename = `${safeFileId(documentId)}.${extension}`;
  const stagingFile = new File(directory, `${filename}${STAGING_SUFFIX}`);
  const destination = new File(directory, filename);

  try {
    await new File(sourceUri).copy(stagingFile, { overwrite: true });
    await stagingFile.move(destination, { overwrite: true });
    return { uri: destination.uri, size };
  } catch (error) {
    if (stagingFile.exists) stagingFile.delete();
    throw error;
  }
}

export function writeAnimalDocument(
  documentId: string,
  extension: DocumentExtension,
  bytes: Uint8Array,
): string {
  const directory = managedDirectory(MANAGED_DIRECTORY_NAME);
  directory.create({ idempotent: true, intermediates: true });

  const destination = new File(
    directory,
    `${safeFileId(documentId)}.${extension}`,
  );
  destination.writeSync(bytes);

  return destination.uri;
}

export function getAnimalDocumentUri(document: string): string {
  return managedFileUri(MANAGED_DIRECTORY_NAME, document);
}

export function readAnimalDocumentBytes(
  document: string,
): Promise<Uint8Array> | undefined {
  const file = new File(getAnimalDocumentUri(document));
  return file.exists ? file.bytes() : undefined;
}

export function deleteManagedAnimalDocument(document?: string): void {
  deleteManagedFile(MANAGED_DIRECTORY_NAME, document);
}

export function clearManagedAnimalDocuments(): void {
  clearManagedFiles(MANAGED_DIRECTORY_NAME);
}
