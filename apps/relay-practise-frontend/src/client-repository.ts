import { LocalRelayRepository } from "common-frontend";
import { findPracticeSet } from "./practice-sets";
import { trackRelayFinished, trackRelayStarted } from "./tracking";

// The site's banks, played locally: a set is one the site serves,
// listed or not, and each start and finish is counted in umami.
export const clientRepository = new LocalRelayRepository({
  durationMinutes: id => findPracticeSet(id)?.relay.durationMinutes,
  onStarted: trackRelayStarted,
  onFinished: trackRelayFinished,
});
