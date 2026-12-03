import { createRegistry } from "problem-bank";
import { judgeProblems } from "game/relay-judge";
import { referenceBanks, rehearsedRoundBanks } from "./rehearsed-round";
import { referenceTeams } from "./reference-teams";
import { teamData } from "./teamData";

// A test team whose competition its build's round does not have could not log
// in, and one whose relay names a problem the round's banks lack could not
// start it. The two builds' rounds are rehearsed-round.ts's.
describe.each([
  ["the rehearsed round", teamData, rehearsedRoundBanks],
  ["the reference competitions", referenceTeams, referenceBanks],
])("%s", (_, teams, banks) => {
  const { competitions, problems } = createRegistry(banks);

  test.each(teams)("$teamname enters a competition of the round", ({ competitionId }) => {
    expect(competitions.has(competitionId)).toBe(true);
  });

  test.each(teams)("$teamname's relay has every problem it names", ({ competitionId }) => {
    const competition = competitions.get(competitionId);
    const relay = competition?.relay;
    if (competition === undefined || relay === undefined) return;
    expect(() => judgeProblems(relay, competition.languages, problems)).not.toThrow();
  });
});

test("every test team has a join code of its own, across both builds", () => {
  const codes = [...teamData, ...referenceTeams].map(team => team.join_code);
  expect(new Set(codes).size).toBe(codes.length);
});
