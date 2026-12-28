import * as rehearsedRound from "problem-bank/banks/edition-20-online";
import * as reference from "problem-bank/banks/reference";

// Each build's banks, apart from rehearsed-round.ts so that `npm run
// backup-round:prepare-teams` can read which competitions the backup page serves
// (apps/backup-endpoint).
//
// The round the dry run rehearses is named by its bank: the year's private repo
// names this year's here, and its test teams in teamData.ts. A round made from an
// exported bundle (bank:from-bundle) holds none of the problems its relays reuse
// from code, so the banks that do hold them are listed here beside it;
// teamData.test.ts fails on a relay whose problem none of them has.
export const rehearsedRoundBanks = [rehearsedRound];
export const referenceBanks = [reference];
