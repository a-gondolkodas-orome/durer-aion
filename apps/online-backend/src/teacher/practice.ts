import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import { judgeProblems, type Problem as JudgeProblem } from "game/relay-judge";
import type { DefaultState } from "koa";
import { publicCompetition, type PublicCompetition } from "schemas";
import { apiErrorBody, refuse } from "../server/api_error";
import type { ContentSources } from "../server/database_sources";
import { CompetitionModel } from "../server/model";
import { PracticeLinkModel, teacherOfAuthor } from "./model";
import { newToken, teacherAuthorOf, type TeacherState } from "./session";

/** A competition's practice link as its teacher sees it: the token of
 *  `/gyakorlo/<token>`, or null while practice is off. */
export interface PracticeLinkView {
  token: string | null;
}

/** What a practice link opens: the relay as the browser's own judge plays it. */
export interface PracticeSetView {
  competition: PublicCompetition;
  /** The relay's problems for `relayStrategy`, answers included. */
  problems: JudgeProblem[];
}

/** The competition the link opens, or undefined for a token of no link, one
 *  whose competition is gone, and one of a revoked teacher, whose account is
 *  how abuse is stopped. */
async function linkedCompetitionId(token: string): Promise<string | undefined> {
  const link = await PracticeLinkModel.findOne({ where: { token } });
  const row = link === null ? null : await CompetitionModel.findByPk(link.competitionId, { attributes: ["id", "createdBy"] });
  const teacher = row === null ? null : await teacherOfAuthor(row.createdBy);
  return teacher === null || teacher.revokedAt !== null ? undefined : row?.id;
}

/** Practice links (#573): a teacher turns practice on for a competition of
 *  theirs, and whoever has the link plays its relay in the browser at any
 *  time, with no team and no start window. The browser is the judge, so the
 *  link gives the answers away to anyone who looks for them. */
export function configureTeacherPractice(
  router: Router<DefaultState, Server.AppCtx>,
  sources: ContentSources,
  teacherSession: Router.Middleware<TeacherState, Server.AppCtx>,
) {
  const path = "/teacher/competitions/:competitionId/practice-link";
  /** The address's competition, which must be the teacher's own. */
  async function ownCompetitionId(ctx: Server.AppCtx & { state: unknown }): Promise<string> {
    const { competitionId } = ctx.params as { competitionId: string };
    if (await CompetitionModel.count({ where: { id: competitionId, createdBy: teacherAuthorOf(ctx) } }) === 0) {
      refuse(ctx, 404, "COMPETITION_NOT_FOUND", `No competition with id ${competitionId}.`);
    }
    return competitionId;
  }
  const linkOf = async (competitionId: string): Promise<PracticeLinkView> =>
    ({ token: (await PracticeLinkModel.findByPk(competitionId))?.token ?? null });

  router.get(path, apiErrorBody, teacherSession, async (ctx) => {
    ctx.body = await linkOf(await ownCompetitionId(ctx));
  });

  /** Turns practice on. Already on, it keeps the link the students have. */
  router.put(path, apiErrorBody, teacherSession, async (ctx) => {
    const competitionId = await ownCompetitionId(ctx);
    // Two requests at once keep the first one's token, and both answer it.
    await PracticeLinkModel.bulkCreate([{ competitionId, token: newToken() }], { ignoreDuplicates: true });
    ctx.body = await linkOf(competitionId);
  });

  /** Turns practice off for good: turned on again, it gets a new link. */
  router.delete(path, apiErrorBody, teacherSession, async (ctx) => {
    const competitionId = await ownCompetitionId(ctx);
    await PracticeLinkModel.destroy({ where: { competitionId } });
    ctx.body = await linkOf(competitionId);
  });

  /** The set a link opens, for anyone who has it. No attempt limit: a token is
   *  128 random bits, and a class behind one address opening a link turned off
   *  would lock itself out of the ones that work. */
  router.get("/teacher/practice/:token", apiErrorBody, async (ctx) => {
    const { token } = ctx.params;
    const competitionId = await linkedCompetitionId(token);
    const competition = competitionId === undefined ? undefined : await sources.competitionSource.getCompetition(competitionId);
    if (competition?.relay === undefined) refuse(ctx, 404, "UNKNOWN_PRACTICE_LINK", "No practice set has this link.");
    const { relay, languages } = competition;
    const problems = await sources.problemSource.getProblems(relay.problems.map(({ problemId }) => problemId));
    const view: PracticeSetView = {
      competition: { ...publicCompetition(competition), byOrganisers: false },
      problems: judgeProblems(relay, languages, problems),
    };
    ctx.body = view;
  });
}
