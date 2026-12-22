import type { CompetitionConfig, RelayConfig } from "schemas";
import { startedWarnings } from "./competition_edit";

const before: CompetitionConfig = {
  id: "aaaaaaaaaa--verseny",
  languages: ["hu", "en"],
  relay: { durationMinutes: 60, problems: [{ problemId: "bbbbbbbbbb--a", points: 3 }, { problemId: "cccccccccc--b", points: 4 }] },
  metadata: { kind: "other", label: { hu: "Gyakorlás" } },
};

it("warns of nothing while no team has started", () => {
  expect(startedWarnings(before, { ...before, languages: ["hu"], relay: undefined }, 0)).toEqual([]);
});

it("counts the started teams, and names each change they meet", () => {
  const after: CompetitionConfig = {
    ...before,
    languages: ["hu"],
    relay: undefined,
    strategy: { durationMinutes: 30, gameId: "sablon" },
  };
  expect(startedWarnings(before, after, 12)).toEqual([
    expect.stringMatching(/^12 résztvevő már elindított meccset ebben a versenyben: /),
    "Az angol nyelv kikerül: aki ezt választotta, a verseny másik nyelvén látja.",
    "A váltó kikerül: az ezután indulók már nem kapják meg, a már elindított meccsek megmaradnak.",
    "A stratégiás játék bekerül: a már végzett résztvevők is elindíthatják.",
  ]);
});

it("warns of a relay whose problems, order or points change", () => {
  const [first, second] = before.relay?.problems ?? [];
  const relay = (problems: RelayConfig["problems"], durationMinutes = 60) =>
    startedWarnings(before, { ...before, relay: { durationMinutes, problems } }, 1);
  const changes = expect.stringContaining("A váltó feladatai, sorrendjük vagy pontjuk változik");
  expect(relay([second, first])).toContainEqual(changes);
  expect(relay([first, { ...second, points: 5 }])).toContainEqual(changes);
  expect(relay([first])).toContainEqual(changes);
  expect(relay([first, second])).toEqual([expect.stringMatching(/^1 résztvevő /)]);
});

it("warns of a strategy game or a duration that changes", () => {
  const withGame: CompetitionConfig = { ...before, strategy: { durationMinutes: 30, gameId: "sablon" } };
  expect(startedWarnings(withGame, {
    ...withGame,
    relay: { durationMinutes: 45, problems: withGame.relay?.problems ?? [] },
    strategy: { durationMinutes: 20, gameId: "masik" },
  }, 1)).toEqual([
    expect.stringMatching(/^1 résztvevő /),
    "A stratégiás játék változik (sablon → masik): az ezután indulók már az újat játsszák, a már indultak a régit.",
    "A váltó hossza változik (60 → 45 perc): a már indultak a régi idővel játszanak.",
    "A stratégiás játék hossza változik (30 → 20 perc): a már indultak a régi idővel játszanak.",
  ]);
});
