/**
 * Read-aloud: browser-native speech for kids who read slowly (DESIGN.md §6a).
 * Nothing here is a dependency — the Web Speech API ships with the browser,
 * so the static-export, zero-backend rule is untouched. Speech is opt-in and
 * the choice is remembered in its own localStorage key.
 */
import { Children, isValidElement, type ReactNode } from "react";

const KEY = "rs:readaloud";

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function loadReadAloud(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

export function saveReadAloud(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // storage blocked — the toggle still works for this session
  }
}

/**
 * Pull the plain words out of a rendered line. Dialogue lines are often JSX
 * with <b> and emoji spans inside, and only the text is worth speaking.
 */
export function nodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return Children.toArray(node.props.children).map(nodeText).join(" ");
  }
  return "";
}

/** Emoji and decorative marks read as gibberish ("grinning face"), so drop them. */
export function speakable(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, " ")
    .replace(/[▶→↓↺✓✗·]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stopSpeaking() {
  if (!speechSupported()) return;
  window.speechSynthesis.cancel();
}

/**
 * Say one line, interrupting whatever was being said — the kid has moved on.
 * Slowed a little and pitched up slightly: a friendly classroom voice.
 */
export function speak(text: string) {
  if (!speechSupported()) return;
  const words = speakable(text);
  if (!words) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(words);
  u.rate = 0.95;
  u.pitch = 1.1;
  u.lang = "en";
  window.speechSynthesis.speak(u);
}
