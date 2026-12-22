import { ComponentProps, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { relayStrategy, Problem } from "game/relay-judge";
import { InProgressRelay, localRelayClient } from "common-frontend";
import { clientRepository } from "./client-repository";
import { findPracticeSet, loadProblemSet } from "./practice-sets";

// The teamName is the id of the practice set the selector picked, so it
// identifies which problem set to load.
export function RelayClient({ teamName }: {
  teamName?: string,
  matchID?: string,
  credentials?: string,
}) {
  const { t } = useTranslation();
  const ClientWithBot = useMemo(() => {
    if (!teamName) {
      return null;
    }
    let problems: Problem[];
    // loadProblemSet throws on an id the site does not list — reachable through
    // a stale stored teamState, never through the round selector.
    try {
      problems = loadProblemSet(teamName);
    } catch {
      return null;
    }
    // The board gets a button leading back to the round selector
    const Board = (props: ComponentProps<typeof InProgressRelay>) =>
      <InProgressRelay {...props} selectRoundOnEnd />;
    return localRelayClient({
      // The game name ends up in the localStorage key, so every test keeps its own saved match
      gameName: `relay_${teamName}`,
      board: Board,
      judge: relayStrategy(problems),
      durationMinutes: findPracticeSet(teamName)?.relay.durationMinutes,
      onReport: report => { clientRepository.handleGameReport(report); },
    });
  }, [teamName]);

  if (!ClientWithBot) {
    return <p>{t('relay.error.missingTest', { test: teamName })}</p>;
  }
  return <ClientWithBot />;
}
