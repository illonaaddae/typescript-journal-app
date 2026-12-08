import { JournalEntry, Journal, Mood } from "./types.js";

/**
 * UI Module - Handles all DOM rendering and updates
 */

// Mood emoji mapping
const MOOD_EMOJIS: Record<Mood, string> = {
  [Mood.HAPPY]: "😊",
  [Mood.SAD]: "😢",
  [Mood.MOTIVATED]: "💪",
  [Mood.STRESSED]: "😰",
  [Mood.CALM]: "😌",
};

/**
 * Format timestamp to readable date string
 */
function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return date.toLocaleDateString("en-US", options);
}

/**
 * Create a DOM element for a single journal entry card
 */
function createEntryCard(entry: JournalEntry): HTMLElement {
  const card = document.createElement("div");
  card.className = "entry-card";
  card.dataset.entryId = entry.id;
  card.dataset.mood = entry.mood;

  const header = document.createElement("div");
  header.className = "entry-header";

  const headerText = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "entry-title";
  title.textContent = entry.title;
  const timestamp = document.createElement("p");
  timestamp.className = "entry-timestamp";
  timestamp.textContent = formatDate(entry.timestamp);
  headerText.append(title, timestamp);

  const mood = document.createElement("span");
  mood.className = "entry-mood";
  mood.textContent = MOOD_EMOJIS[entry.mood] ?? "";
  header.append(headerText, mood);

  const content = document.createElement("p");
  content.className = "entry-content";
  content.textContent = entry.content;

  const actions = document.createElement("div");
  actions.className = "entry-actions";
  const editButton = document.createElement("button");
  editButton.className = "btn-edit";
  editButton.dataset.id = entry.id;
  editButton.textContent = "Edit";
  const deleteButton = document.createElement("button");
  deleteButton.className = "btn-delete";
  deleteButton.dataset.id = entry.id;
  deleteButton.textContent = "Delete";
  actions.append(editButton, deleteButton);

  card.append(header, content, actions);
  return card;
}

/**
 * Render all entries to the DOM
 */
export function renderEntries(
  entries: Journal,
  containerId: string = "entries-container"
): void {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Container with id "${containerId}" not found`);
    return;
  }

  // Clear existing content
  container.innerHTML = "";

  // Show empty state if no entries
  if (entries.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <p class="empty-state-text">No journal entries yet. Start writing to track your mood!</p>
      </div>
    `;
    return;
  }

  // Render entries (newest first)
  const sortedEntries = [...entries].sort((a, b) => b.timestamp - a.timestamp);
  container.replaceChildren(...sortedEntries.map(createEntryCard));
}

/**
 * Show a temporary notification message
 */
export function showNotification(
  message: string,
  type: "success" | "error" = "success"
): void {
  // Remove any existing notifications
  const existing = document.querySelector(".notification");
  if (existing) {
    existing.remove();
  }

  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: ${
      type === "success"
        ? "linear-gradient(135deg, #10b981, #059669)"
        : "linear-gradient(135deg, #ef4444, #dc2626)"
    };
    color: white;
    border-radius: 0.75rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    z-index: 1000;
    animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
    font-weight: 500;
  `;

  document.body.appendChild(notification);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

/**
 * Get form data as a partial entry object
 */
export function getFormData(formId: string = "entry-form"): {
  title: string;
  content: string;
  mood: Mood;
} | null {
  const form = document.getElementById(formId) as HTMLFormElement;
  if (!form) {
    console.error(`Form with id "${formId}" not found`);
    return null;
  }

  const formData = new FormData(form);
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const moodValue = formData.get("mood") as string;

  // Validate mood
  const mood = moodValue?.toUpperCase() as Mood;
  if (!Object.values(Mood).includes(mood)) {
    console.error("Invalid mood value");
    return null;
  }

  return { title, content, mood };
}

/**
 * Reset the form
 */
export function resetForm(formId: string = "entry-form"): void {
  const form = document.getElementById(formId) as HTMLFormElement;
  if (form) {
    form.reset();
  }
}

/**
 * Add CSS animation for notifications
 */
const style = document.createElement("style");
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
