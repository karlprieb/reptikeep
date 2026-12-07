import { observable } from "@legendapp/state";
import { syncObservable } from "@legendapp/state/sync";

import type { ActivityType } from "@/constants/theme";

import type { ActivityRecord } from "./activity-store";
import type { FeedingActivity } from "./feeding";
import type { HabitatActivity } from "./habitat";
import { persistedAsWritten, persistPlugin } from "./persist";

type AnimalSummary = {
  lastFedAt?: string;
  lastWaterAt?: string;
  lastCleanAt?: string;
  lastByType?: Partial<Record<ActivityType, string>>;
};

export const summaries$ = observable<Record<string, AnimalSummary>>({});

syncObservable(summaries$, {
  persist: {
    name: "activity-summary",
    plugin: persistPlugin,
    transform: persistedAsWritten(),
  },
});

export const summaryState$ = observable<{ dirty?: boolean }>({ dirty: true });

syncObservable(summaryState$, {
  persist: { name: "activity-summary-state", plugin: persistPlugin },
});

function latest(a: string | undefined, b: string): string {
  if (a === undefined) return b;

  return Date.parse(b) > Date.parse(a) ? b : a;
}

function latestFor<T extends ActivityRecord>(
  records: Record<string, T>,
  animalId: string,
  qualifies: (record: T) => boolean,
): string | undefined {
  let newest: string | undefined;

  for (const record of Object.values(records)) {
    if (record.animalId !== animalId || !qualifies(record)) continue;
    newest = latest(newest, record.occurredAt);
  }

  return newest;
}

const always = () => true;
export const wasAccepted = (feeding: FeedingActivity) => !feeding.refused;
export const changedWater = (habitat: HabitatActivity) => habitat.water;
export const cleanedEnclosure = (habitat: HabitatActivity) =>
  habitat.cleaning === true;

type SummaryField = Exclude<keyof AnimalSummary, "lastByType">;

type SummaryRule<T extends ActivityRecord> = {
  field: SummaryField;
  qualifies: (record: T) => boolean;
};

const SUMMARY_RULES: {
  feed: SummaryRule<FeedingActivity>[];
  habitat: SummaryRule<HabitatActivity>[];
} = {
  feed: [{ field: "lastFedAt", qualifies: wasAccepted }],
  habitat: [
    { field: "lastWaterAt", qualifies: changedWater },
    { field: "lastCleanAt", qualifies: cleanedEnclosure },
  ],
};

function rulesFor(type: ActivityType): SummaryRule<ActivityRecord>[] {
  const rules = SUMMARY_RULES as Partial<
    Record<ActivityType, SummaryRule<ActivityRecord>[]>
  >;
  return rules[type] ?? [];
}

export function summarize<T extends ActivityRecord>(
  type: ActivityType,
  animalId: string,
  records: Record<string, T>,
): void {
  const current = summaries$[animalId].peek() ?? {};
  const next: AnimalSummary = {
    ...current,
    lastByType: {
      ...current.lastByType,
      [type]: latestFor(records, animalId, always),
    },
  };

  for (const { field, qualifies } of rulesFor(type)) {
    next[field] = latestFor(records, animalId, qualifies);
  }

  summaries$.set({ ...summaries$.peek(), [animalId]: next });
}

export function summarizeAll<T extends ActivityRecord>(
  type: ActivityType,
  records: Record<string, T>,
): void {
  const rules = rulesFor(type);
  const byAnimal: Record<
    string,
    { newest?: string } & Partial<Record<SummaryField, string>>
  > = {};

  for (const record of Object.values(records)) {
    const entry = (byAnimal[record.animalId] ??= {});
    entry.newest = latest(entry.newest, record.occurredAt);

    for (const { field, qualifies } of rules) {
      if (qualifies(record)) {
        entry[field] = latest(entry[field], record.occurredAt);
      }
    }
  }

  const current = summaries$.peek();
  const updated: Record<string, AnimalSummary> = { ...current };
  for (const [animalId, entry] of Object.entries(byAnimal)) {
    const existing = current[animalId] ?? {};
    const next: AnimalSummary = {
      ...existing,
      lastByType: { ...existing.lastByType, [type]: entry.newest },
    };
    for (const { field } of rules) next[field] = entry[field];

    updated[animalId] = next;
  }
  summaries$.set(updated);
}

export function lastActivityAt(summary: AnimalSummary): string | undefined {
  let newest: string | undefined;

  for (const at of Object.values(summary.lastByType ?? {})) {
    if (at) newest = latest(newest, at);
  }

  return newest;
}

export function summaryLookups(summaries: Record<string, AnimalSummary>): {
  lastFed: Record<string, string>;
  lastWater: Record<string, string>;
  lastClean: Record<string, string>;
  lastActivity: Record<string, string>;
} {
  const lastFed: Record<string, string> = {};
  const lastWater: Record<string, string> = {};
  const lastClean: Record<string, string> = {};
  const lastActivity: Record<string, string> = {};

  for (const [animalId, summary] of Object.entries(summaries)) {
    if (summary.lastFedAt) lastFed[animalId] = summary.lastFedAt;
    if (summary.lastWaterAt) lastWater[animalId] = summary.lastWaterAt;
    if (summary.lastCleanAt) lastClean[animalId] = summary.lastCleanAt;

    const newest = lastActivityAt(summary);
    if (newest) lastActivity[animalId] = newest;
  }

  return { lastFed, lastWater, lastClean, lastActivity };
}

export function forgetAnimalSummary(animalId: string): void {
  const { [animalId]: removed, ...rest } = summaries$.peek();
  if (!removed) return;

  summaries$.set(rest);
}

export function clearSummaries(): void {
  summaries$.set({});
}
