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
    expect.stringMatching(/^12 csapat már elindított meccset ebben a versenyben: /),
    "Az angol nyelv kikerül: aki ezt választotta, a verseny másik nyelvén látja.",
    "A váltó kikerül: az ezután indulók már nem kapják meg, a már elindított meccsek megmaradnak.",
    "A stratégiás játék bekerül: a már végzett csapatok is elindíthatják.",
  ]);
});

it("warns of a relay whose problems, order or points change, and not of its duration", () => {
  const [first, second] = before.relay?.problems ?? [];
  const relay = (problems: RelayConfig["problems"], durationMinutes = 60) =>
    startedWarnings(before, { ...before, relay: { durationMinutes, problems } }, 1);
  const changes = expect.stringContaining("A váltó feladatai, sorrendjük vagy pontjuk változik");
  expect(relay([second, first])).toContainEqual(changes);
  expect(relay([first, { ...second, points: 5 }])).toContainEqual(changes);
  expect(relay([first])).toContainEqual(changes);
  expect(relay([first, second], 45)).toEqual([expect.stringMatching(/^1 csapat /)]);
});
