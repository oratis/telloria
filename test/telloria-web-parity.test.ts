import { Path } from "../app/constant";
import {
  LOREBOOK_ENTRY_TYPES,
  createDefaultLorebook,
  readLorebook,
  writeLorebook,
} from "../app/data/lorebook";

describe("Telloria Web parity contracts", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("exposes the primary Cuddler-compatible user routes", () => {
    expect([
      Path.Explore,
      Path.Games,
      Path.Scene,
      Path.Gacha,
      Path.Feed,
      Path.Character,
      Path.Profile,
      Path.Inbox,
      Path.Membership,
      Path.Credits,
      Path.Settings,
      Path.Resources,
      Path.Changelog,
      Path.Download,
      Path.Support,
      Path.Privacy,
      Path.Terms,
    ]).toEqual([
      "/explore",
      "/games",
      "/scene",
      "/gacha",
      "/feed",
      "/character",
      "/profile",
      "/inbox",
      "/membership",
      "/credits",
      "/settings",
      "/resources",
      "/changelog",
      "/download",
      "/support",
      "/privacy",
      "/terms",
    ]);
  });

  test("supports all nine lorebook entry types", () => {
    expect(LOREBOOK_ENTRY_TYPES).toEqual([
      "character",
      "location",
      "faction",
      "item",
      "event",
      "rule",
      "relationship",
      "secret",
      "other",
    ]);
  });

  test("persists lorebook visibility and entries locally", () => {
    const lorebook = createDefaultLorebook("Miko");
    lorebook.visibility = "hint";
    lorebook.entries[0].title = "Changed title";

    writeLorebook("miko", lorebook);

    const saved = readLorebook("miko", "Miko");
    expect(saved).toMatchObject({
      name: "Miko's world",
      visibility: "hint",
    });
    expect(saved.entries[0]).toMatchObject({ title: "Changed title" });
  });
});
