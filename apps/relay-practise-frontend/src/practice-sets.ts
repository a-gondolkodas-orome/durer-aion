import { createRegistry } from "problem-bank";
import * as edition01Final from "problem-bank/banks/edition-01-final";
import * as edition02Final from "problem-bank/banks/edition-02-final";
import * as edition03Final from "problem-bank/banks/edition-03-final";
import * as edition04Final from "problem-bank/banks/edition-04-final";
import * as edition05Final from "problem-bank/banks/edition-05-final";
import * as edition06Final from "problem-bank/banks/edition-06-final";
import * as edition07Final from "problem-bank/banks/edition-07-final";
import * as edition07Local from "problem-bank/banks/edition-07-local";
import * as edition08Final from "problem-bank/banks/edition-08-final";
import * as edition08Local from "problem-bank/banks/edition-08-local";
import * as edition09Final from "problem-bank/banks/edition-09-final";
import * as edition09Local from "problem-bank/banks/edition-09-local";
import * as edition10Final from "problem-bank/banks/edition-10-final";
import * as edition10Local from "problem-bank/banks/edition-10-local";
import * as edition11Final from "problem-bank/banks/edition-11-final";
import * as edition11Local from "problem-bank/banks/edition-11-local";
import * as edition12Final from "problem-bank/banks/edition-12-final";
import * as edition12Local from "problem-bank/banks/edition-12-local";
import * as edition13Final from "problem-bank/banks/edition-13-final";
import * as edition14Final from "problem-bank/banks/edition-14-final";
import * as edition18Final from "problem-bank/banks/edition-18-final";
import * as edition18Online from "problem-bank/banks/edition-18-online";
import * as edition19Final from "problem-bank/banks/edition-19-final";
import * as edition19Local from "problem-bank/banks/edition-19-local";
import * as edition19Online from "problem-bank/banks/edition-19-online";
import * as edition20Local from "problem-bank/banks/edition-20-local";
import * as edition20Online from "problem-bank/banks/edition-20-online";
import { judgeProblems } from "game/relay-judge";
import type { Problem } from "game/relay-judge";
import type { CompetitionConfig, CompetitionId, RelayConfig } from "schemas";

// The banks this site serves, each named, so that no other bank is bundled
// into it. Every one of them must be released already: this is a public site.
export const registry = createRegistry([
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
  edition14Final,
  edition18Final,
  edition18Online,
  edition19Final,
  edition19Local,
  edition19Online,
  edition20Local,
  edition20Online,
]);

// The competitions this site lists, ids alone: the menu is built from their
// metadata. Released rounds only, for the same reason as the banks.
const listedIds: readonly CompetitionId[] = [
  "w2b34gqoin--01-final-b",
  "6am5fsmne9--01-final-c",
  "6k1mw3k7hg--01-final-d",
  "khdxtg0pdf--02-final-b",
  "0f2sb1p6ac--02-final-c",
  "g3j0ii7mck--02-final-d",
  "2aacema4xc--03-final-b",
  "9hxguwf0l8--03-final-c",
  "8ruekrq6sb--03-final-d",
  "4wgxbrn0t4--04-final-b",
  "67pc1pame2--04-final-c",
  "oft89akwjn--04-final-d",
  "olwrsuyal9--05-final-a",
  "xte4u7n3sk--05-final-b",
  "5km5p9nezn--05-final-c",
  "yl107tp18h--05-final-d",
  "brzrrsj6dl--06-final-a",
  "8z2d46pbk4--06-final-b",
  "irr749k51s--06-final-c",
  "hd1te124s9--06-final-d",
  "pyy0ajnbqk--07-final-a",
  "hv9jl6i3ym--07-final-b",
  "r0ztthwwxb--07-final-c",
  "s6hbysgvtf--07-local-a",
  "9f0243kxkm--07-local-b",
  "eewtetfejl--08-final-a",
  "cpeit5hvuu--08-final-b",
  "qslfctgd7d--08-final-c",
  "xk5almiba6--08-final-d",
  "xdykhxjpqq--08-local-a",
  "0j6wur1i20--08-local-b",
  "e25esz2zpi--09-final-a",
  "1dto5izqmt--09-final-b",
  "5hh97hg21t--09-final-c",
  "5z7b62112w--09-final-c-plus",
  "827evd78ec--09-final-d",
  "62sdl5yetn--09-final-d-plus",
  "tvzhj3b2vq--09-local-a",
  "y7ev80b2v8--09-local-b",
  "cuwkeyj1mk--10-final-a",
  "5r6cvs3584--10-final-b",
  "p5rdmaw615--10-final-c",
  "4vmajkiien--10-final-c-plus",
  "wp2hq2fuc1--10-final-d",
  "jvt4qcgb8i--10-final-d-plus",
  "k75yk8w78i--10-local-a",
  "sviksw8sks--10-local-b",
  "8tkx4uq3m1--11-final-a",
  "vt8a13oavu--11-final-b",
  "1lw0brrs50--11-final-c",
  "ggzlsmnq3h--11-final-c-plus",
  "ljsvt5yb4w--11-final-d",
  "29i0tzwfbo--11-final-d-plus",
  "v3f919p3ya--11-local-a",
  "d1acvde8qh--11-local-b",
  "1jmnx7vnl8--12-final-a",
  "890cyy3cu8--12-final-b",
  "no9z8yjv29--12-final-c",
  "mqag87rxp0--12-final-d",
  "34jauhu011--12-final-e",
  "rvvvrr2zom--12-final-e-plus",
  "u3dfpsf6u9--12-local-a",
  "5aoxpqqc6p--12-local-b",
  "izsnwidcv0--13-final-a",
  "ll9x1n2mo1--13-final-b",
  "lboiy1isf6--13-final-c",
  "xpdxne81bw--13-final-d",
  "hc80e4lrah--13-final-e",
  "jub63698tz--13-final-e-plus",
  "gkzko9kin8--14-final-c",
  "2tp03zdo03--14-final-d",
  "9wy0z6ceyl--14-final-e",
  "h16ip3a59p--14-final-e-plus",
  "b4uaup3uss--18-final-a",
  "gd7zxycpra--18-final-b",
  "2axbgsshhf--18-final-c",
  "ahitqn9udv--18-final-d",
  "ek8heer7oh--18-final-e",
  "mxfsbn8sk1--18-final-e-plus",
  "gsf5vsom0c--18-online-c",
  "h7pdslziao--18-online-d",
  "tvm0xfqqrb--18-online-e",
  "pwlact1bnl--19-final-a",
  "re1xlvetk3--19-final-b",
  "sl0zz4yfxx--19-final-c",
  "i6yeve081w--19-final-d",
  "iaot009k1e--19-final-e",
  "6ly035dwdi--19-final-e-plus",
  "blu96oa7am--19-local-a",
  "lpy5gs5lou--19-local-b",
  "oxhy1gzqgo--19-online-c",
  "wa72dtu688--19-online-d",
  "j9y0ga3led--19-online-e",
  "bwwv2ucdu5--20-local-a",
  "acsre4qkvy--20-local-b",
  "mkhi1nnoim--20-online-c",
  "u4lw7pcca1--20-online-d",
  "wkr6zml6mu--20-online-e",
];

// Each listed competition with a relay, the only kind this site can play.
type PracticeSet = CompetitionConfig & { relay: RelayConfig };

const hasRelay = (competition: CompetitionConfig): competition is PracticeSet => competition.relay !== undefined;

export const practiceSets: readonly PracticeSet[] = listedIds.map(id => {
  const competition = registry.competitions.get(id);
  if (competition === undefined || !hasRelay(competition)) {
    throw new Error(`The practice site lists ${id}, which is not a competition with a relay`);
  }
  return competition;
});

export const findPracticeSet = (id: string): PracticeSet | undefined =>
  practiceSets.find(competition => competition.id === id);

// The practice set's relay as the bot serves it: in each of the set's
// languages, as the live round's judge serves one, so the board follows a
// switch of language mid-match.
export const loadProblemSet = (id: string): Problem[] => {
  const set = findPracticeSet(id);
  if (set === undefined) {
    throw new Error(`No practice set ${id}`);
  }
  return judgeProblems(set.relay, set.languages, registry.problems);
};
