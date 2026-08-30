"use client";

/**
 * The read-aloud switch and the hook every talking component uses.
 *
 * Off by default and never speaks on its own (DESIGN.md §6): sound only ever
 * follows a tap the kid made — revealing a dialogue line, starting a task,
 * watching the robot answer. Flipping the switch on says one confirmation
 * line so the kid immediately hears that it worked.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { loadReadAloud, nodeText, saveReadAloud, speak, speechSupported, stopSpeaking } from "@/lib/speech";

type Ctx = { on: boolean; say: (line: ReactNode) => void };

const ReadAloudContext = createContext<Ctx>({ on: false, say: () => {} });

export function ReadAloudProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(speechSupported());
    setOn(loadReadAloud());
  }, []);

  const say = useCallback(
    (line: ReactNode) => {
      if (on) speak(nodeText(line));
    },
    [on],
  );

  function toggle() {
    const next = !on;
    setOn(next);
    saveReadAloud(next);
    if (next) speak("Read aloud is on. I will read the words to you.");
    else stopSpeaking();
  }

  return (
    <ReadAloudContext.Provider value={{ on, say }}>
      {children}
      {supported && (
        <button
          type="button"
          className={`ra-toggle ${on ? "ra-on" : ""}`}
          onClick={toggle}
          aria-pressed={on}
          title={on ? "Turn reading out loud off" : "Read the words out loud to me"}
        >
          <span className="ra-icon" aria-hidden>{on ? "🔊" : "🔈"}</span>
          <span className="ra-label">Read aloud: {on ? "ON" : "off"}</span>
        </button>
      )}
    </ReadAloudContext.Provider>
  );
}

/** Say a line right now (call from an event handler). */
export function useSay(): (line: ReactNode) => void {
  return useContext(ReadAloudContext).say;
}

/**
 * Say a line whenever it changes — for text that appears as the lesson moves
 * on rather than because of a tap on the text itself. Speech is cancelled on
 * unmount so leaving a screen shuts the robot up mid-sentence.
 */
export function useSayOnChange(line: ReactNode, key: unknown) {
  const say = useSay();
  useEffect(() => {
    say(line);
    // `key` identifies the line; `line` itself is a fresh node on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, say]);
  useEffect(() => stopSpeaking, []);
}
