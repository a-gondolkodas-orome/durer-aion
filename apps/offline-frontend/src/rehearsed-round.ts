import { createRegistry } from "problem-bank";
import { judgeProblems } from "game/relay-judge";
import type { Problem } from "game/relay-judge";
import { publicCompetition } from "schemas";
import type { CompetitionId, PublicCompetition } from "schemas";
import { referenceTeams } from "./reference-teams";
import { referenceBanks, rehearsedRoundBanks } from "./round-banks";
import { teamData } from "./teamData";

// The dry run serves the rehearsed round (round-banks.ts). A build with
// VITE_DRY_RUN_ROUND=reference serves the reference competitions instead, at
// /minta-verseny/ (scripts/assemble-site.mjs). The variable is inlined at build
// time, so each build bundles one of the two only.
export const servesReference = import.meta.env.VITE_DRY_RUN_ROUND === "reference";

const registry = createRegistry(servesReference ? referenceBanks : rehearsedRoundBanks);

/// The test teams that may log in, each with its competition's id. The backup
/// page has none: its bundle may hold no join code (vite.config.ts checks), so
/// the condition is one the build can fold.
export const dryRunTeams = import.meta.env.VITE_BACKUP_LOGIN_URL ? [] : servesReference ? referenceTeams : teamData;

/// A competition of the round as the live round serves it to a team;
/// undefined for an id the round does not have.
export function dryRunCompetition(id: CompetitionId): PublicCompetition | undefined {
  const competition = registry.competitions.get(id);
  return competition && publicCompetition(competition);
}

/// The problems the bot judges a competition's relay by.
export function dryRunRelay(id: CompetitionId): Problem[] {
  const relay = registry.competitions.get(id)?.relay;
  const languages = registry.competitions.get(id)?.languages;
  if (relay === undefined || languages === undefined) {
    throw new Error(`The dry run's round has no relay in ${id}`);
  }
  return judgeProblems(relay, languages, registry.problems);
}
