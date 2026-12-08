import { JournalEntry, Journal, Mood } from "./types.js";

const STORAGE_KEY = "journal_entries";

export function loadEntries(): Journal {
  try {
    const data = localStorage.getItem(STORAGE_KEY);

    // location.getItem returns a string or null
    if (data === null) return [];

    //  Parse and assert type
    const parsed = JSON.parse(data);

    // Type guard: check if parsed is an array of JournalEntry
    if (!Array.isArray(parsed)) {
      console.error("Stored data is not an array of journal entries");
      return [];
    }

    // Drop any stored items that are not valid journal entries
    return parsed.filter(isJournalEntry);

    //
  } catch (error) {
    console.error("Failed to load journal entries", error);
    return [];
  }
}

export function saveEntries(entries: Journal): void {
  try {
    const serialized = JSON.stringify(entries);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.error("Failed to save journal entries", error);
  }
}

// Runtime validation function
function isJournalEntry(obj: any): obj is JournalEntry {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof obj.id === "string" &&
    typeof obj.title === "string" &&
    typeof obj.content === "string" &&
    Object.values(Mood).includes(obj.mood) &&
    typeof obj.timestamp === "number"
  );
}
