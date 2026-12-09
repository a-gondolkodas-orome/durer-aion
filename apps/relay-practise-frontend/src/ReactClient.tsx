import { ComponentProps, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { relayStrategy, Problem } from "game/relay-judge";
import { InProgressRelay } from "common-frontend";
import { ClientFactoryRelay } from "./client_factory";
import { findPracticeSet, loadProblemSet } from "./practice-sets";

const description = <p></p>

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
    // The game name ends up in the localStorage key, so every test keeps its own saved match
    const gameName = `relay_${teamName}`;
    // The board gets a button leading back to the round selector
    const Board = (props: ComponentProps<typeof InProgressRelay>) =>
      <InProgressRelay {...props} selectRoundOnEnd />;
    return ClientFactoryRelay(
      gameName,
      Board,
      relayStrategy(problems),
      description,
      findPracticeSet(teamName)?.relay.durationMinutes,
    ).ClientWithBot;
  }, [teamName]);

  if (!ClientWithBot) {
    return <p>{t('relay.error.missingTest', { test: teamName })}</p>;
  }
  return <ClientWithBot />;
}
