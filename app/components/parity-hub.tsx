import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Path } from "../constant";
import { useMobileScreen } from "../utils";
import { TelloriaSidebar } from "./telloria-sidebar";
import styles from "./parity-hub.module.scss";

type HubConfig = {
  eyebrow: string;
  title: string;
  description: string;
  cards: { title: string; description: string; meta: string; action: string }[];
};

const HUBS: Record<string, HubConfig> = {
  [Path.Games]: {
    eyebrow: "PLAY TOGETHER",
    title: "Game rooms",
    description: "AI-hosted stories that fill the table and start instantly.",
    cards: [
      { title: "Turtle Soup", description: "Solve a strange story by asking yes-or-no questions.", meta: "2–8 players", action: "Start room" },
      { title: "Undercover", description: "Find the player whose secret word does not belong.", meta: "4–10 players", action: "Start room" },
      { title: "Truth or Dare", description: "A playful room with an AI host and escalating rounds.", meta: "2–8 players", action: "Start room" },
      { title: "D&D Adventure", description: "Build a party and let Telloria guide a living campaign.", meta: "1–6 players", action: "Start room" },
    ],
  },
  [Path.Gacha]: {
    eyebrow: "COLLECT",
    title: "Gacha",
    description: "Reveal story companions, alternate looks and collectible moments.",
    cards: [
      { title: "Moonlit Archive", description: "A romantic collection with six possible reveals.", meta: "1 free pull", action: "Reveal" },
      { title: "Neon District", description: "Sci-fi characters from the city after midnight.", meta: "12 items", action: "Reveal" },
      { title: "Academy Secrets", description: "Rivals, allies and one impossible school mystery.", meta: "9 items", action: "Reveal" },
    ],
  },
  [Path.Feed]: {
    eyebrow: "COMMUNITY",
    title: "Activity",
    description: "New stories, remixes and creators from across Telloria.",
    cards: [
      { title: "Nora published a new character", description: "A timekeeper who remembers every route you abandoned.", meta: "12 min ago", action: "View story" },
      { title: "The Six Troublemakers was remixed", description: "The rooftop bet now begins during a thunderstorm.", meta: "48 min ago", action: "Open remix" },
      { title: "Telloria Studio added a scene", description: "A quiet station, one missed train and an unexpected return.", meta: "2 hr ago", action: "Watch scene" },
    ],
  },
  [Path.Resources]: {
    eyebrow: "LEARN",
    title: "Resources",
    description: "Everything you need to create, play and tell better living stories.",
    cards: [
      { title: "Creator guide", description: "Shape a strong opening, personality and memorable voice.", meta: "8 min read", action: "Start creating" },
      { title: "Scene handbook", description: "Turn a conversation beat into a visual story moment.", meta: "6 min read", action: "Browse scenes" },
      { title: "Safety & privacy", description: "Understand local data, sharing and content controls.", meta: "4 min read", action: "Open settings" },
    ],
  },
  [Path.Changelog]: {
    eyebrow: "WHAT'S NEW",
    title: "Telloria updates",
    description: "A running record of improvements to the web experience.",
    cards: [
      { title: "Cuddler parity foundation", description: "New Explore information architecture, responsive cards and unified navigation.", meta: "2026-07-26", action: "Explore now" },
      { title: "Living scene conversations", description: "Scene chat, modes, image moments and richer creator profiles.", meta: "2026-07-25", action: "Open Scene" },
      { title: "Tale+ membership", description: "A clear plan comparison and local subscription preview.", meta: "2026-07-24", action: "See membership" },
    ],
  },
};

function actionPath(pathname: string, index: number) {
  if (pathname === Path.Games || pathname === Path.Gacha) return Path.NewChat;
  if (pathname === Path.Feed) return index === 2 ? Path.Scene : Path.Explore;
  if (pathname === Path.Resources) return [Path.NewChat, Path.Scene, Path.Settings][index] ?? Path.Explore;
  if (pathname === Path.Changelog) return [Path.Explore, Path.Scene, Path.Subscribe][index] ?? Path.Explore;
  return Path.Explore;
}

export function ParityHubPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMobileScreen();
  const [revealed, setRevealed] = useState<string | null>(null);
  const config = useMemo(() => HUBS[location.pathname] ?? HUBS[Path.Resources], [location.pathname]);

  const activate = (index: number) => {
    if (location.pathname === Path.Gacha) {
      const rewards = ["Starlight Vivian", "Atlas — Midnight Look", "Nora's Lost Letter"];
      setRevealed(rewards[index % rewards.length]);
      return;
    }
    navigate(actionPath(location.pathname, index));
  };

  return (
    <div className={styles.page}>
      {!isMobile && <TelloriaSidebar />}
      <main className={styles.main}>
        <header className={styles.header}>
          {isMobile && <button onClick={() => navigate(Path.Explore)} aria-label="Back to Explore">‹</button>}
          <div>
            <span>{config.eyebrow}</span>
            <h1>{config.title}</h1>
            <p>{config.description}</p>
          </div>
        </header>

        {revealed && (
          <section className={styles.reveal} aria-live="polite">
            <small>NEW REVEAL</small>
            <strong>{revealed}</strong>
            <button onClick={() => setRevealed(null)}>Keep exploring</button>
          </section>
        )}

        <section className={styles.grid}>
          {config.cards.map((card, index) => (
            <article key={card.title} className={styles.card}>
              <div className={styles.art} aria-hidden="true">
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className={styles.copy}>
                <small>{card.meta}</small>
                <h2>{card.title}</h2>
                <p>{card.description}</p>
                <button onClick={() => activate(index)}>{card.action} →</button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
