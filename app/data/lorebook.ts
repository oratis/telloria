export const LOREBOOK_ENTRY_TYPES = [
  "character",
  "location",
  "faction",
  "item",
  "event",
  "rule",
  "relationship",
  "secret",
  "other",
] as const;

export type LorebookEntryType = (typeof LOREBOOK_ENTRY_TYPES)[number];
export type LorebookVisibility = "private" | "hint" | "full";

export type LorebookEntry = {
  id: string;
  title: string;
  type: LorebookEntryType;
  keys: string[];
  content: string;
  enabled: boolean;
};

export type Lorebook = {
  name: string;
  visibility: LorebookVisibility;
  entries: LorebookEntry[];
};

const DEFAULT_ENTRIES: LorebookEntry[] = [
  {
    id: "entry-astral-station",
    title: "Astral Station",
    type: "location",
    keys: ["station", "platform", "last train"],
    content:
      "A terminal between timelines. Its clocks count choices instead of minutes, and platform seven only appears after midnight.",
    enabled: true,
  },
  {
    id: "entry-memory-rule",
    title: "The memory rule",
    type: "rule",
    keys: ["remember", "timeline", "choice"],
    content:
      "Characters remember emotional consequences across timeline resets, but not the exact event that caused them.",
    enabled: true,
  },
  {
    id: "entry-yellow-letter",
    title: "The yellow letter",
    type: "item",
    keys: ["letter", "envelope", "yellow"],
    content:
      "A sealed letter in a yellow envelope. Opening it permanently closes one possible route through the story.",
    enabled: true,
  },
  {
    id: "entry-quiet-pact",
    title: "The quiet pact",
    type: "secret",
    keys: ["promise", "pact", "rooftop"],
    content:
      "Miko promised to protect the user's original timeline, even if that means erasing herself from the next one.",
    enabled: false,
  },
];

export function createDefaultLorebook(characterName: string): Lorebook {
  return {
    name: `${characterName}'s world`,
    visibility: "full",
    entries: DEFAULT_ENTRIES.map((entry) => ({
      ...entry,
      keys: [...entry.keys],
    })),
  };
}

export function lorebookStorageKey(characterId: string) {
  return `telloria-lorebook:${characterId}`;
}

export function readLorebook(
  characterId: string,
  characterName: string,
): Lorebook {
  if (typeof window === "undefined")
    return createDefaultLorebook(characterName);
  try {
    const value = window.localStorage.getItem(lorebookStorageKey(characterId));
    return value
      ? (JSON.parse(value) as Lorebook)
      : createDefaultLorebook(characterName);
  } catch {
    return createDefaultLorebook(characterName);
  }
}

export function writeLorebook(characterId: string, lorebook: Lorebook) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    lorebookStorageKey(characterId),
    JSON.stringify(lorebook),
  );
}

export function formatLorebookType(type: LorebookEntryType) {
  return type[0].toUpperCase() + type.slice(1);
}
