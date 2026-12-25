import type { PostgresStore } from 'bgio-postgres';
import { Sequelize, UniqueConstraintError, ValidationErrorItem } from 'sequelize';
import { TeamsRepository } from '../../../online-backend/src/server/db';
import { TeamModel } from '../../../online-backend/src/server/model';

type NewTeam = Parameters<TeamsRepository['insertTeam']>[0];

const UNIQUE = ['teamId', 'joinCode', 'credentials'] as const;

/** The live server's team repository with no database behind it, so that the
 * live import runs on an organiser's machine with nothing of the live server
 * up. The model's own validators run as on an insert; the unique constraints,
 * which live in postgres, are checked here. */
export class MemoryTeams extends TeamsRepository {
  readonly teams: TeamModel[] = [];

  constructor() {
    // Never connected: sequelize needs a dialect to define the model with.
    super({ sequelize: new Sequelize({ dialect: 'postgres', logging: false }) } as unknown as PostgresStore);
  }

  override connect() { return Promise.resolve(); }

  override listTeams() { return Promise.resolve([...this.teams]); }

  override async insertTeam({ teamname, competitionId, email, other, startWindow, teamId, joinCode, credentials }: NewTeam) {
    const team = TeamModel.build({
      teamName: teamname, competitionId, email, other, teamId, joinCode, credentials,
      startOpensAt: startWindow?.opensAt ?? null, startClosesAt: startWindow?.closesAt ?? null,
      relayMatchID: null, strategyMatchID: null, pageState: 'DISCLAIMER',
    });
    await team.validate();
    const taken: string[] = UNIQUE.filter(field => this.teams.some(other => other[field] === team[field]));
    // As the database has it; the import has already taken a team it knows for
    // that team, so this is a name the file holds twice.
    if (this.teams.some(other => other.competitionId === competitionId && other.teamName === teamname)) taken.push('teamName');
    if (taken.length > 0) {
      throw new UniqueConstraintError({ errors: taken.map(path =>
        new ValidationErrorItem(`${path} must be unique`, 'unique violation', path, '', team, 'not_unique', '', [])) });
    }
    this.teams.push(team);
    return team;
  }

  override async updateTeam(team: TeamModel, changes: Parameters<TeamsRepository['updateTeam']>[1]) {
    team.set(changes);
    await team.validate();
  }
}
