import { createRegistry } from './src/registry';
import * as edition01Final from './banks/edition-01-final';
import * as edition02Final from './banks/edition-02-final';
import * as edition03Final from './banks/edition-03-final';
import * as edition04Final from './banks/edition-04-final';
import * as edition05Final from './banks/edition-05-final';
import * as edition06Final from './banks/edition-06-final';
import * as edition07Final from './banks/edition-07-final';
import * as edition07Local from './banks/edition-07-local';
import * as edition08Final from './banks/edition-08-final';
import * as edition08Local from './banks/edition-08-local';
import * as edition09Final from './banks/edition-09-final';
import * as edition09Local from './banks/edition-09-local';
import * as edition10Final from './banks/edition-10-final';
import * as edition10Local from './banks/edition-10-local';
import * as edition11Final from './banks/edition-11-final';
import * as edition11Local from './banks/edition-11-local';
import * as edition12Final from './banks/edition-12-final';
import * as edition12Local from './banks/edition-12-local';
import * as edition13Final from './banks/edition-13-final';
import * as edition13Local from './banks/edition-13-local';
import * as edition13Online from './banks/edition-13-online';
import * as edition14Final from './banks/edition-14-final';
import * as edition14Local from './banks/edition-14-local';
import * as edition14Online from './banks/edition-14-online';
import * as edition15Final from './banks/edition-15-final';
import * as edition15Local from './banks/edition-15-local';
import * as edition15Online from './banks/edition-15-online';
import * as edition16Final from './banks/edition-16-final';
import * as edition16Local from './banks/edition-16-local';
import * as edition16Online from './banks/edition-16-online';
import * as edition17Final from './banks/edition-17-final';
import * as edition17Local from './banks/edition-17-local';
import * as edition17Online from './banks/edition-17-online';
import * as edition18Final from './banks/edition-18-final';
import * as edition18Local from './banks/edition-18-local';
import * as edition18Online from './banks/edition-18-online';
import * as edition19Final from './banks/edition-19-final';
import * as edition19Local from './banks/edition-19-local';
import * as edition19Online from './banks/edition-19-online';
import * as edition20Local from './banks/edition-20-local';
import * as edition20Online from './banks/edition-20-online';
import * as reference from './banks/reference';

// Every bank, for the live round's server, which serves whichever competition
// a team entered. A site that serves only some, such as the relay practice
// site, builds its own registry from the banks it names instead, so that
// nothing else is bundled into it.
//
// This year's competitions, and the problems only they use, are added in the
// year's private repo until the competition is over (docs/COMPETITIONS.md § Competition
// secrecy); this public one holds rounds that are public already.
export const registry = createRegistry([
  edition20Local,
  edition20Online,
  reference,
], [
  // The archive: served from the code alone, and read-only on the admin page
  // (docs/COMPETITIONS.md § The archive).
  edition01Final,
  edition02Final,
  edition03Final,
  edition04Final,
  edition05Final,
  edition06Final,
  edition07Final,
  edition07Local,
  edition08Final,
  edition08Local,
  edition09Final,
  edition09Local,
  edition10Final,
  edition10Local,
  edition11Final,
  edition11Local,
  edition12Final,
  edition12Local,
  edition13Final,
  edition13Local,
  edition13Online,
  edition14Final,
  edition14Local,
  edition14Online,
  edition15Final,
  edition15Local,
  edition15Online,
  edition16Final,
  edition16Local,
  edition16Online,
  edition17Final,
  edition17Local,
  edition17Online,
  edition18Final,
  edition18Local,
  edition18Online,
  edition19Final,
  edition19Local,
  edition19Online,
]);
