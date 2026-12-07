import { File } from "expo-file-system";
import { zipSync } from "fflate";

import { animals$, type Animal } from "@/state/animal";
import { reminders$ } from "@/state/reminders";
import { DEFAULT_LABEL_DEFAULTS, settings$ } from "@/state/settings";
import { activityStores } from "@/state/activity-stores";
import { addDocument, documents$, type AnimalDocument } from "@/state/document";
import {
  animalPhotoRevisions$,
  managedAnimalPhotoUri,
} from "@/utils/animal-photo-storage";
import { createBackup, parseBackup, restoreBackup } from "@/utils/backup";
import { TEXT_LIMITS } from "@/utils/text-limits";

const mockFiles = new Map<string, Uint8Array>();
const mockDirectories = new Set<string>();
let mockFailCopyDestination: string | undefined;

jest.mock("expo-sharing", () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

jest.mock("expo-file-system", () => {
  const joinUri = (parts: ({ uri: string } | string)[]) =>
    parts
      .map((part) => (typeof part === "string" ? part : part.uri))
      .map((value, index) =>
        index === 0 ? value.replace(/\/$/, "") : value.replace(/^\//, ""),
      )
      .join("/");

  class MockDirectory {
    uri: string;

    constructor(...parts: ({ uri: string } | string)[]) {
      this.uri = joinUri(parts);
    }

    get exists() {
      return mockDirectories.has(this.uri);
    }

    create() {
      mockDirectories.add(this.uri);
    }

    delete() {
      mockDirectories.delete(this.uri);
      for (const uri of [...mockFiles.keys()])
        if (uri.startsWith(`${this.uri}/`)) mockFiles.delete(uri);
    }
  }

  class MockFile {
    uri: string;

    constructor(...parts: ({ uri: string } | string)[]) {
      this.uri = joinUri(parts);
    }

    get exists() {
      return mockFiles.has(this.uri);
    }

    get name() {
      return this.uri.split("/").pop() ?? "";
    }

    get size() {
      return mockFiles.get(this.uri)?.byteLength;
    }

    get parentDirectory() {
      return new MockDirectory(this.uri.slice(0, this.uri.lastIndexOf("/")));
    }

    async bytes() {
      const bytes = mockFiles.get(this.uri);
      if (!bytes) throw new Error(`missing file ${this.uri}`);
      return bytes;
    }

    bytesSync() {
      const bytes = mockFiles.get(this.uri);
      if (!bytes) throw new Error(`missing file ${this.uri}`);
      return bytes;
    }

    writeSync(bytes: Uint8Array) {
      mockDirectories.add(this.uri.slice(0, this.uri.lastIndexOf("/")));
      mockFiles.set(this.uri, bytes);
    }

    // Matches SDK 58: write resolves later, so an unawaited write races what follows.
    write(bytes: Uint8Array) {
      return Promise.resolve().then(() => this.writeSync(bytes));
    }

    async copy(destination: MockFile) {
      if (destination.uri === mockFailCopyDestination)
        throw new Error("copy failed");
      const bytes = mockFiles.get(this.uri);
      if (!bytes) throw new Error(`missing file ${this.uri}`);
      mockFiles.set(destination.uri, bytes);
    }

    rename(newName: string) {
      const directory = this.uri.slice(0, this.uri.lastIndexOf("/"));
      const bytes = mockFiles.get(this.uri)!;
      mockFiles.delete(this.uri);
      mockFiles.set(`${directory}/${newName}`, bytes);
    }

    delete() {
      mockFiles.delete(this.uri);
    }
  }

  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      document: { uri: "file:///documents" },
      cache: { uri: "file:///cache" },
    },
  };
});

const DOCUMENTS_DIRECTORY = "file:///documents/animal-documents";

const PDF_BYTES = new Uint8Array([
  0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34,
]);
const JPG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
]);

function isoBmff(major: string, ...compatible: string[]): Uint8Array {
  const brands = [major, "\0\0\0\0", ...compatible].join("");
  const header = `\0\0\0${String.fromCharCode(8 + brands.length)}ftyp${brands}`;
  return Uint8Array.from(header, (character) => character.charCodeAt(0));
}

const HEIC_BYTES = isoBmff("heic", "mif1");
const MP4_BYTES = isoBmff("isom", "iso2", "avc1", "mp41");

const animal: Animal = {
  id: "animal-1",
  createdAt: "2026-01-01T00:00:00.000Z",
  name: "Zé",
  sex: "female",
};

const invoice: AnimalDocument = {
  id: "doc-invoice",
  animalId: "animal-1",
  createdAt: "2026-02-01T00:00:00.000Z",
  title: "Nota fiscal 4471",
  kind: "invoice",
  issuedDate: "2025-03-12",
  file: `${DOCUMENTS_DIRECTORY}/doc-invoice.pdf`,
  extension: "pdf",
  size: PDF_BYTES.byteLength,
};

const certificate: AnimalDocument = {
  id: "doc-origin",
  animalId: "animal-1",
  createdAt: "2026-02-02T00:00:00.000Z",
  title: "Certificado de origem",
  kind: "origin",
  file: `${DOCUMENTS_DIRECTORY}/doc-origin.jpg`,
  extension: "jpg",
  size: JPG_BYTES.byteLength,
};

function seed(): void {
  animals$.set({ [animal.id]: animal });
  documents$.set({ [invoice.id]: invoice, [certificate.id]: certificate });
  mockFiles.set(invoice.file, PDF_BYTES);
  mockFiles.set(certificate.file, JPG_BYTES);
  mockDirectories.add(DOCUMENTS_DIRECTORY);
}

function writeArchive(
  contents: Record<string, Uint8Array | [Uint8Array, { level: 0 }]>,
): File {
  const archive = new File("file:///cache/handmade/backup.zip");
  archive.writeSync(zipSync(contents, { level: 0 }));
  return archive;
}

function json(value: unknown): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(value));
}

function manifest(schemaVersion: number, inventory: Record<string, number>) {
  return {
    format: "app.reptikeep.backup",
    schemaVersion,
    createdAt: "2026-08-05T00:00:00.000Z",
    scopes: { husbandry: "all", preferences: "absent" },
    inventory,
  };
}

function husbandryOnly(
  documents?: Record<string, unknown>,
  medical?: Record<string, unknown>,
) {
  return {
    animals: {
      [animal.id]: {
        id: animal.id,
        createdAt: animal.createdAt,
        name: animal.name,
        sex: animal.sex,
      },
    },
    feedings: {},
    weights: {},
    sheds: {},
    defecations: {},
    habitats: {},
    ...(medical ? { medical } : {}),
    ...(documents ? { documents } : {}),
  };
}

function exportedDocument(overrides: Record<string, unknown> = {}) {
  return {
    id: invoice.id,
    animalId: invoice.animalId,
    createdAt: invoice.createdAt,
    title: invoice.title,
    kind: invoice.kind,
    issuedDate: invoice.issuedDate,
    file: `documents/${invoice.id}.pdf`,
    extension: "pdf",
    size: PDF_BYTES.byteLength,
    ...overrides,
  };
}

beforeEach(() => {
  mockFiles.clear();
  mockDirectories.clear();
  mockFailCopyDestination = undefined;
  animals$.set({});
  documents$.set({});
  animalPhotoRevisions$.set({});
  for (const store of Object.values(activityStores)) store.clear();
});

describe("backup export", () => {
  it("carries every document of an exported animal at the current schema", async () => {
    seed();

    const parsed = await parseBackup(await createBackup());

    expect(parsed.manifest.schemaVersion).toBe(6);
    expect(parsed.manifest.inventory.documents).toBe(2);
    expect(Object.keys(parsed.documents).sort()).toEqual([
      "doc-invoice",
      "doc-origin",
    ]);
    expect(parsed.documents["doc-invoice"].bytes).toEqual(PDF_BYTES);
    expect(parsed.data.documents!["doc-invoice"]).toEqual(exportedDocument());
  });

  it("round-trips a medical activity link", async () => {
    seed();
    const medical = {
      id: "medical-1",
      animalId: animal.id,
      createdAt: "2026-02-03T00:00:00.000Z",
      occurredAt: "2026-02-03T00:00:00.000Z",
      summary: "Annual exam",
    };
    activityStores.medical.add(medical);
    documents$.set({
      ...documents$.peek(),
      [invoice.id]: {
        ...invoice,
        kind: "medical",
        activityType: "medical",
        activityId: medical.id,
      },
    });

    const parsed = await parseBackup(await createBackup());
    expect(parsed.data.medical).toEqual({ [medical.id]: medical });
    expect(parsed.data.documents![invoice.id]).toMatchObject({
      activityType: "medical",
      activityId: medical.id,
    });
  });

  it("leaves out documents of animals excluded from a selective export", async () => {
    seed();

    const parsed = await parseBackup(
      await createBackup({ animalIds: [], includePreferences: true }),
    );

    expect(parsed.data.documents).toBeUndefined();
    expect(Object.keys(parsed.documents)).toHaveLength(0);
  });

  it("refuses to export when a document file has gone missing", async () => {
    seed();
    mockFiles.delete(invoice.file);

    await expect(createBackup()).rejects.toThrow("missing");
  });

  it("skips malformed persisted documents", async () => {
    seed();
    documents$.set({
      ...documents$.peek(),
      corrupt: { animalId: animal.id } as AnimalDocument,
    });

    const parsed = await parseBackup(await createBackup());

    expect(parsed.manifest.inventory.documents).toBe(2);
    expect(parsed.data.documents).toEqual({
      [invoice.id]: exportedDocument(),
      [certificate.id]: {
        ...certificate,
        file: `documents/${certificate.id}.jpg`,
      },
    });
  });
});

describe("backup restore", () => {
  it("restores documents and their bytes onto managed paths", async () => {
    seed();
    const archive = await createBackup();

    animals$.set({});
    documents$.set({});
    mockFiles.delete(invoice.file);
    mockFiles.delete(certificate.file);

    const restored = await restoreBackup(archive);

    expect(restored.documents).toBe(2);
    expect(documents$.peek()["doc-invoice"]).toEqual({
      ...exportedDocument(),
      file: `${DOCUMENTS_DIRECTORY}/doc-invoice.pdf`,
    });
    expect(mockFiles.get(`${DOCUMENTS_DIRECTORY}/doc-invoice.pdf`)).toEqual(
      PDF_BYTES,
    );
    expect(mockFiles.get(`${DOCUMENTS_DIRECTORY}/doc-origin.jpg`)).toEqual(
      JPG_BYTES,
    );
  });

  it("keeps an over-long title identical across a round trip", async () => {
    seed();
    addDocument({ ...invoice, title: "N".repeat(TEXT_LIMITS.title + 40) });
    const stored = documents$.peek()[invoice.id].title;
    expect(stored).toHaveLength(TEXT_LIMITS.title);

    const archive = await createBackup();
    documents$.set({});

    await restoreBackup(archive);

    expect(documents$.peek()[invoice.id].title).toBe(stored);
  });

  it("explicitly clears medical state when restoring a v3 backup", async () => {
    activityStores.medical.add({
      id: "medical-current",
      animalId: animal.id,
      createdAt: "2026-02-03T00:00:00.000Z",
      occurredAt: "2026-02-03T00:00:00.000Z",
      summary: "Current exam",
    });
    const archive = writeArchive({
      "manifest.json": json(
        manifest(3, { animals: 1, records: 0, photos: 0, documents: 0 }),
      ),
      "data.json": json(husbandryOnly({})),
    });

    await restoreBackup(archive);

    expect(activityStores.medical.$.peek()).toEqual({});
  });

  it("clears documents and their files when restoring a v1 backup", async () => {
    seed();
    const archive = writeArchive({
      "manifest.json": json(manifest(1, { animals: 1, records: 0, photos: 0 })),
      "data.json": json(husbandryOnly()),
    });

    const restored = await restoreBackup(archive);

    expect(restored.documents).toBe(0);
    expect(documents$.peek()).toEqual({});
    expect(mockFiles.has(invoice.file)).toBe(false);
    expect(mockFiles.has(certificate.file)).toBe(false);
  });

  it("keeps a restored file when the replaced record has a stale container path", async () => {
    seed();
    const archive = await createBackup();
    documents$.set({
      [invoice.id]: {
        ...invoice,
        file: `file:///old-container/Documents/animal-documents/${invoice.id}.pdf`,
      },
    });

    await restoreBackup(archive);

    expect(mockFiles.get(invoice.file)).toEqual(PDF_BYTES);
  });

  it("restores a pre-v6 backup without the birthdays key as on by default", async () => {
    const archive = writeArchive({
      "manifest.json": json({
        ...manifest(5, { animals: 1, records: 0, photos: 0, documents: 0 }),
        scopes: { husbandry: "all", preferences: "present" },
      }),
      "data.json": json({
        ...husbandryOnly({}, {}),
        settings: {
          language: "system",
          reptileSort: { field: "name", direction: "asc" },
          reptileView: "cards",
        },
        loggingDefaults: {
          mealMeasure: "weight",
          frozen: false,
          weightUnit: "g",
          poopType: "both",
        },
        reminders: { hour: 8, minute: 30 },
        careSchedules: {},
      }),
    });

    await restoreBackup(archive);

    expect(reminders$.peek()).toEqual({
      hour: 8,
      minute: 30,
      birthdays: true,
    });
  });

  it("keeps label print settings, which backups do not carry, when restoring preferences", async () => {
    const letter = { ...DEFAULT_LABEL_DEFAULTS, paper: "letter" as const };
    settings$.labelDefaults.set(letter);
    const archive = writeArchive({
      "manifest.json": json({
        ...manifest(6, { animals: 0, records: 0, photos: 0, documents: 0 }),
        scopes: { husbandry: "absent", preferences: "present" },
      }),
      "data.json": json({
        settings: {
          language: "system",
          reptileSort: { field: "name", direction: "desc" },
          reptileView: "single",
        },
        loggingDefaults: {
          mealMeasure: "weight",
          frozen: false,
          weightUnit: "g",
          poopType: "both",
        },
        reminders: { hour: 9, minute: 0, birthdays: true },
        careSchedules: {},
      }),
    });

    await restoreBackup(archive);

    expect(settings$.peek()).toMatchObject({
      reptileSort: { field: "name", direction: "desc" },
      reptileView: "cards",
      labelDefaults: letter,
    });
  });

  it("puts back a document the backup overwrote when a later step fails, and clears its staging copy", async () => {
    seed();
    const replacement = new Uint8Array([...PDF_BYTES, 0x0a]);
    const archive = writeArchive({
      "manifest.json": json(
        manifest(2, { animals: 1, records: 0, photos: 1, documents: 1 }),
      ),
      "data.json": json({
        ...husbandryOnly({
          [invoice.id]: exportedDocument({ size: replacement.byteLength }),
        }),
        animals: {
          [animal.id]: { ...animal, photo: `photos/${animal.id}.webp` },
        },
      }),
      [`documents/${invoice.id}.pdf`]: replacement,
      [`photos/${animal.id}.webp`]: WEBP_BYTES,
    });
    mockFailCopyDestination = managedAnimalPhotoUri(animal.id);

    await expect(restoreBackup(archive)).rejects.toThrow("copy failed");

    expect(mockFiles.get(invoice.file)).toEqual(PDF_BYTES);
    expect(mockFiles.get(certificate.file)).toEqual(JPG_BYTES);
    expect(
      [...mockFiles.keys()].filter((uri) =>
        uri.startsWith("file:///cache/reptikeep-backup-"),
      ),
    ).toEqual([]);
  });

  it("removes documents whose animals the backup replaces", async () => {
    seed();
    const archive = writeArchive({
      "manifest.json": json(
        manifest(2, { animals: 1, records: 0, photos: 0, documents: 0 }),
      ),
      "data.json": json(husbandryOnly({})),
    });

    await restoreBackup(archive);

    expect(documents$.peek()).toEqual({});
    expect(mockFiles.has(invoice.file)).toBe(false);
  });

  it("removes an extension-changed document when state replacement fails", async () => {
    seed();
    const data = {
      ...husbandryOnly({
        [invoice.id]: exportedDocument({
          file: `documents/${invoice.id}.jpg`,
          extension: "jpg",
          size: JPG_BYTES.byteLength,
        }),
      }),
      animals: {
        [animal.id]: {
          ...animal,
          photo: `photos/${animal.id}.webp`,
        },
      },
    };
    const archive = writeArchive({
      "manifest.json": json(
        manifest(2, { animals: 1, records: 0, photos: 1, documents: 1 }),
      ),
      "data.json": json(data),
      [`documents/${invoice.id}.jpg`]: JPG_BYTES,
      [`photos/${animal.id}.webp`]: WEBP_BYTES,
    });
    mockFailCopyDestination = `file:///documents/animal-photos/${animal.id}.webp`;

    await expect(restoreBackup(archive)).rejects.toThrow("copy failed");

    expect(documents$.peek()).toEqual({
      [invoice.id]: invoice,
      [certificate.id]: certificate,
    });
    expect(mockFiles.get(invoice.file)).toEqual(PDF_BYTES);
    expect(mockFiles.has(`${DOCUMENTS_DIRECTORY}/${invoice.id}.jpg`)).toBe(
      false,
    );
  });

  it("bumps a photo's revision after a successful restore writes it", async () => {
    const managedUri = managedAnimalPhotoUri(animal.id);
    const archive = writeArchive({
      "manifest.json": json(
        manifest(4, { animals: 1, records: 0, photos: 1, documents: 0 }),
      ),
      "data.json": json({
        ...husbandryOnly({}, {}),
        animals: {
          [animal.id]: { ...animal, photo: `photos/${animal.id}.webp` },
        },
      }),
      [`photos/${animal.id}.webp`]: WEBP_BYTES,
    });

    await restoreBackup(archive);

    expect(mockFiles.get(managedUri)).toEqual(WEBP_BYTES);
    expect(animalPhotoRevisions$[managedUri].peek()).toBe(1);
  });

  it("bumps the old photo's revision again when a later step fails and rollback restores it", async () => {
    const managedUri = managedAnimalPhotoUri(animal.id);
    animals$.set({ [animal.id]: { ...animal, photo: managedUri } });
    mockFiles.set(managedUri, WEBP_BYTES);

    const archive = writeArchive({
      "manifest.json": json(
        manifest(4, { animals: 1, records: 0, photos: 1, documents: 0 }),
      ),
      "data.json": json({
        ...husbandryOnly({}, {}),
        animals: {
          [animal.id]: { ...animal, photo: `photos/${animal.id}.webp` },
        },
      }),
      [`photos/${animal.id}.webp`]: WEBP_BYTES,
    });
    mockFailCopyDestination = managedUri;

    await expect(restoreBackup(archive)).rejects.toThrow("copy failed");

    expect(mockFiles.get(managedUri)).toEqual(WEBP_BYTES);
    expect(animalPhotoRevisions$[managedUri].peek()).toBe(1);
  });
});

describe("backup validation", () => {
  const inventory = { animals: 1, records: 0, photos: 0, documents: 1 };

  it.each([
    { activityType: "medical" },
    { activityId: "medical-1" },
    { activityType: "medical", activityId: "missing" },
    { activityType: "medical", activityId: 1 },
    { activityType: "medical", activityId: true },
  ])("rejects malformed v4 document links: %p", async (link) => {
    const archive = writeArchive({
      "manifest.json": json(manifest(4, inventory)),
      "data.json": json({
        ...husbandryOnly(
          { [invoice.id]: exportedDocument(link) },
          {
            "medical-1": {
              id: "medical-1",
              animalId: animal.id,
              createdAt: "2026-02-03T00:00:00.000Z",
              occurredAt: "2026-02-03T00:00:00.000Z",
              summary: "Exam",
            },
          },
        ),
      }),
      [`documents/${invoice.id}.pdf`]: PDF_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("invalid document");
  });

  it("rejects cross-animal and non-medical backup links", async () => {
    for (const document of [
      exportedDocument({
        kind: "invoice",
        activityType: "medical",
        activityId: "medical-1",
      }),
      exportedDocument({
        animalId: "animal-2",
        activityType: "medical",
        activityId: "medical-1",
      }),
    ]) {
      const archive = writeArchive({
        "manifest.json": json(manifest(4, inventory)),
        "data.json": json({
          ...husbandryOnly(
            { [invoice.id]: document },
            {
              "medical-1": {
                id: "medical-1",
                animalId: animal.id,
                createdAt: "2026-02-03T00:00:00.000Z",
                occurredAt: "2026-02-03T00:00:00.000Z",
                summary: "Exam",
              },
            },
          ),
          animals: {
            ...husbandryOnly().animals,
            "animal-2": { ...animal, id: "animal-2" },
          },
        }),
        [`documents/${invoice.id}.pdf`]: PDF_BYTES,
      });

      await expect(parseBackup(archive)).rejects.toThrow("invalid document");
    }
  });

  it("rejects a document whose bytes do not match its declared type", async () => {
    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(husbandryOnly({ [invoice.id]: exportedDocument() })),
      "documents/doc-invoice.pdf": JPG_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("invalid document");
  });

  it("accepts a real HEIC but rejects a video renamed to .heic", async () => {
    const heic = {
      file: `documents/${invoice.id}.heic`,
      extension: "heic",
      size: HEIC_BYTES.byteLength,
    };

    await expect(
      parseBackup(
        writeArchive({
          "manifest.json": json(manifest(2, inventory)),
          "data.json": json(
            husbandryOnly({ [invoice.id]: exportedDocument(heic) }),
          ),
          [`documents/${invoice.id}.heic`]: HEIC_BYTES,
        }),
      ),
    ).resolves.toBeTruthy();

    await expect(
      parseBackup(
        writeArchive({
          "manifest.json": json(manifest(2, inventory)),
          "data.json": json(
            husbandryOnly({
              [invoice.id]: exportedDocument({
                ...heic,
                size: MP4_BYTES.byteLength,
              }),
            }),
          ),
          [`documents/${invoice.id}.heic`]: MP4_BYTES,
        }),
      ),
    ).rejects.toThrow("invalid document");
  });

  it("rejects a document file with no matching record", async () => {
    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(husbandryOnly({})),
      "documents/doc-invoice.pdf": PDF_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("unclaimed document");
  });

  it("rejects a document record with no file in the archive", async () => {
    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(husbandryOnly({ [invoice.id]: exportedDocument() })),
    });

    await expect(parseBackup(archive)).rejects.toThrow("invalid document");
  });

  it("rejects a document whose declared size was tampered with", async () => {
    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(
        husbandryOnly({ [invoice.id]: exportedDocument({ size: 1 }) }),
      ),
      "documents/doc-invoice.pdf": PDF_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("invalid document");
  });

  it("rejects a document belonging to an animal outside the backup", async () => {
    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(
        husbandryOnly({
          [invoice.id]: exportedDocument({ animalId: "animal-absent" }),
        }),
      ),
      "documents/doc-invoice.pdf": PDF_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("invalid document");
  });

  it("rejects an unsupported document format at the archive path level", async () => {
    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(husbandryOnly({})),
      "documents/doc-invoice.docx": PDF_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("invalid file path");
  });

  it("rejects a document over the size limit", async () => {
    const huge = new Uint8Array(10 * 1024 * 1024 + 1);
    for (let index = 0; index < huge.length; index += 1) huge[index] = index;
    huge.set(PDF_BYTES);

    const archive = writeArchive({
      "manifest.json": json(manifest(2, inventory)),
      "data.json": json(
        husbandryOnly({
          [invoice.id]: exportedDocument({ size: huge.byteLength }),
        }),
      ),
      "documents/doc-invoice.pdf": [huge, { level: 0 }],
    });

    await expect(parseBackup(archive)).rejects.toThrow("safety limits");
  });

  it("rejects a v2 backup that claims documents in a preferences-only scope", async () => {
    const archive = writeArchive({
      "manifest.json": json({
        ...manifest(2, inventory),
        scopes: { husbandry: "absent", preferences: "absent" },
      }),
      "data.json": json({}),
      "documents/doc-invoice.pdf": PDF_BYTES,
    });

    await expect(parseBackup(archive)).rejects.toThrow("unexpected document");
  });
});
