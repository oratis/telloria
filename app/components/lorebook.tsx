import { useEffect, useState } from "react";
import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import { Path } from "../constant";
import {
  LOREBOOK_ENTRY_TYPES,
  createDefaultLorebook,
  formatLorebookType,
  readLorebook,
  writeLorebook,
  type Lorebook,
  type LorebookEntry,
  type LorebookEntryType,
  type LorebookVisibility,
} from "../data/lorebook";
import { getCharacterById } from "../data/scene-chat";
import styles from "./lorebook.module.scss";

export function LoreBadge({
  count,
  onClick,
}: {
  count: number;
  onClick: () => void;
}) {
  return (
    <button className={styles.badge} onClick={onClick}>
      <span>▤</span>
      <span>World lore</span>
      <small>{count}</small>
    </button>
  );
}

export function LorebookViewer({
  characterId,
  onClose,
}: {
  characterId: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const character = getCharacterById(characterId);
  const [lorebook, setLorebook] = useState<Lorebook>(() =>
    createDefaultLorebook(character.name),
  );

  useEffect(() => {
    setLorebook(readLorebook(character.id, character.name));
  }, [character.id, character.name]);

  const enabled = lorebook.entries.filter((entry) => entry.enabled);
  const visibleEntries = lorebook.visibility === "full" ? enabled : [];

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <section
        className={styles.viewer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lorebook-viewer-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <small>WORLD LORE</small>
            <h2 id="lorebook-viewer-title">{lorebook.name}</h2>
          </div>
          <div>
            <button
              aria-label="Edit lorebook"
              onClick={() =>
                navigate(`${Path.Character}/${character.id}/lorebook`)
              }
            >
              ✎
            </button>
            <button aria-label="Close lorebook" onClick={onClose}>
              ×
            </button>
          </div>
        </header>

        <p className={styles.viewerIntro}>
          {enabled.length} active entries help {character.name} stay consistent.
        </p>

        {lorebook.visibility === "private" ? (
          <div className={styles.privateState}>
            <span>◇</span>
            <b>This lorebook is private</b>
            <p>
              The creator uses private world notes to keep this character
              consistent.
            </p>
          </div>
        ) : lorebook.visibility === "hint" ? (
          <div className={styles.privateState}>
            <span>▤</span>
            <b>{enabled.length} world entries</b>
            <p>
              The creator shares entry titles but keeps their contents hidden.
            </p>
            <div className={styles.hintList}>
              {enabled.map((entry) => (
                <span key={entry.id}>{entry.title}</span>
              ))}
            </div>
          </div>
        ) : (
          <ul className={styles.viewerList}>
            {visibleEntries.map((entry) => (
              <li key={entry.id}>
                <div>
                  <h3>{entry.title}</h3>
                  <span>{formatLorebookType(entry.type)}</span>
                </div>
                <div className={styles.keys}>
                  {entry.keys.map((key) => (
                    <span key={key}>{key}</span>
                  ))}
                </div>
                <p>{entry.content}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function newEntry(): LorebookEntry {
  return {
    id: `entry-${Date.now()}`,
    title: "Untitled entry",
    type: "other",
    keys: [],
    content: "",
    enabled: true,
  };
}

export function LorebookEditorPage({ characterId }: { characterId: string }) {
  const navigate = useNavigate();
  const character = getCharacterById(characterId);
  const [lorebook, setLorebook] = useState<Lorebook>(() =>
    createDefaultLorebook(character.name),
  );
  const [selectedId, setSelectedId] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const value = readLorebook(character.id, character.name);
    setLorebook(value);
    setSelectedId(value.entries[0]?.id ?? "");
  }, [character.id, character.name]);

  const selected =
    lorebook.entries.find((entry) => entry.id === selectedId) ?? null;

  const updateEntry = (patch: Partial<LorebookEntry>) => {
    setSaved(false);
    setLorebook((value) => ({
      ...value,
      entries: value.entries.map((entry) =>
        entry.id === selectedId ? { ...entry, ...patch } : entry,
      ),
    }));
  };

  const addEntry = () => {
    const entry = newEntry();
    setLorebook((value) => ({ ...value, entries: [...value.entries, entry] }));
    setSelectedId(entry.id);
    setSaved(false);
  };

  const removeEntry = () => {
    setLorebook((value) => {
      const entries = value.entries.filter((entry) => entry.id !== selectedId);
      setSelectedId(entries[0]?.id ?? "");
      return { ...value, entries };
    });
    setSaved(false);
  };

  const save = () => {
    writeLorebook(character.id, lorebook);
    setSaved(true);
  };

  return (
    <div className={styles.editorPage}>
      <header className={styles.editorHeader}>
        <button onClick={() => navigate(`${Path.Character}/${character.id}`)}>
          ←
        </button>
        <div>
          <small>{character.name.toUpperCase()}</small>
          <h1>Lorebook</h1>
        </div>
        <button className={styles.saveButton} onClick={save}>
          {saved ? "Saved" : "Save"}
        </button>
      </header>

      <div className={styles.editorLayout}>
        <aside className={styles.entryList}>
          <div>
            <span>{lorebook.entries.length} entries</span>
            <button onClick={addEntry}>+ Add</button>
          </div>
          {lorebook.entries.map((entry) => (
            <button
              key={entry.id}
              className={clsx({ [styles.active]: selectedId === entry.id })}
              onClick={() => setSelectedId(entry.id)}
            >
              <span>{entry.title || "Untitled entry"}</span>
              <small>{formatLorebookType(entry.type)}</small>
            </button>
          ))}
        </aside>

        <main className={styles.entryEditor}>
          <section className={styles.bookSettings}>
            <label>
              Lorebook name
              <input
                value={lorebook.name}
                onChange={(event) => {
                  setSaved(false);
                  setLorebook((value) => ({
                    ...value,
                    name: event.target.value,
                  }));
                }}
              />
            </label>
            <label>
              Reader visibility
              <select
                value={lorebook.visibility}
                onChange={(event) => {
                  setSaved(false);
                  setLorebook((value) => ({
                    ...value,
                    visibility: event.target.value as LorebookVisibility,
                  }));
                }}
              >
                <option value="private">Private</option>
                <option value="hint">Titles only</option>
                <option value="full">Full entries</option>
              </select>
            </label>
          </section>

          {selected ? (
            <section className={styles.fields}>
              <div className={styles.fieldTop}>
                <label className={styles.enabled}>
                  <input
                    type="checkbox"
                    checked={selected.enabled}
                    onChange={(event) =>
                      updateEntry({ enabled: event.target.checked })
                    }
                  />
                  Active
                </label>
                <button onClick={removeEntry}>Delete entry</button>
              </div>
              <label>
                Entry title
                <input
                  value={selected.title}
                  onChange={(event) =>
                    updateEntry({ title: event.target.value })
                  }
                  placeholder="Give this piece of lore a name"
                />
              </label>
              <label>
                Entry type
                <select
                  value={selected.type}
                  onChange={(event) =>
                    updateEntry({
                      type: event.target.value as LorebookEntryType,
                    })
                  }
                >
                  {LOREBOOK_ENTRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {formatLorebookType(type)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Trigger keywords
                <input
                  value={selected.keys.join(", ")}
                  onChange={(event) =>
                    updateEntry({
                      keys: event.target.value
                        .split(",")
                        .map((value) => value.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="station, platform, last train"
                />
                <small>Separate keywords with commas.</small>
              </label>
              <label>
                Lore content
                <textarea
                  value={selected.content}
                  onChange={(event) =>
                    updateEntry({ content: event.target.value })
                  }
                  placeholder="What should the character remember?"
                />
              </label>
            </section>
          ) : (
            <section className={styles.noEntry}>
              <span>▤</span>
              <h2>Create your first entry</h2>
              <button onClick={addEntry}>Add entry</button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
