import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  ModelAttributes,
} from "sequelize";
import { ENTITY_ID_PATTERN } from "schemas";
import type { CompetitionConfig, PageState, Problem } from "schemas";

// Sequelize adds the timestamp columns itself, and only for names the attribute
// list leaves free. Omitting them from the attribute types therefore keeps them
// out of the exhaustive column lists below without losing the declared fields.
// It also keeps them out of the types a `where` takes, so a query on one names
// it as a column: `where(col("updatedAt"), Op.lt, cutoff)`.
export interface OmitTimestamps {
  omit: "createdAt" | "updatedAt";
}

export class TeamModel extends Model<
  InferAttributes<TeamModel, OmitTimestamps>,
  InferCreationAttributes<TeamModel, OmitTimestamps>
> {
  declare teamId: string;
  declare joinCode: string;
  declare teamName: string;
  /// The competition the team entered. A team entering two competitions is two
  /// rows, with nothing linking them.
  declare competitionId: string;
  /// The team's own start window, in place of its competition's: for a
  /// testing code, or a team writing the round late. Both null without one;
  /// `startClosesAt` is set only with `startOpensAt`. ISO 8601 with an offset,
  /// as `StartWindow` is.
  declare startOpensAt: string | null;
  declare startClosesAt: string | null;
  declare credentials: string;
  declare email: string;

  declare pageState: PageState;

  // The team's current match of each kind, or null: its status is read off the
  // match itself (server/match_status.ts), never stored here.
  declare relayMatchID: string | null;
  declare strategyMatchID: string | null;

  declare other: string;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

/** How much the `other` column holds, and all its validator asks of it.
 *
 * The two were 1024 and 700, and the gap was not headroom but a wall: `other`
 * carries the organisers' notes *and* an audit trail the admin routes append to
 * (`server/router.ts`), and sequelize validates a changed attribute on every
 * save. A team imported with notes near 700 characters therefore had its first
 * reset refused — and, since the route's other assignments were in memory only,
 * refused for good, with a message naming a field the organiser had not touched.
 *
 * The import keeps the lower limit of its own below, which is what leaves room
 * for the trail; the column's width is what the column is allowed to hold.
 */
export const OTHER_MAX_LENGTH = 1024;

/** What the team import accepts, which is deliberately less than the column
 * holds: the difference is the room the audit trail grows into. */
export const OTHER_IMPORT_MAX_LENGTH = 700;

/** A team's notes with one audit note appended, or unchanged when it will not
 * fit.
 *
 * The trail is a convenience and the admin action is the point, so a full field
 * costs the note rather than the reset. Callers pass the field as it came off
 * the row: a team imported from a row with no `Other` column has null there.
 */
export function appendOtherNote(other: string | null | undefined, note: string): string {
  const current = other ?? '';
  const appended = current === '' ? note : `${current} ${note}`;
  return appended.length > OTHER_MAX_LENGTH ? current : appended;
}

// Naming the attributes is what makes the column list exhaustive: a field
// declared above with no column here — or a column here that no field
// declares — is a type error.
export const teamAttributes: ModelAttributes<
  TeamModel,
  InferAttributes<TeamModel, OmitTimestamps>
> = {
  teamId: {
    type: DataTypes.STRING,
    unique: {
      name: "teamID",
      msg: 'TeamId already exists.'
    },
    primaryKey: true,
    validate: {
      isUUID: {
        args: 4,
        msg: 'TeamId must be a UUIDv4.'
      }
    }
  },
  competitionId: {
    type: DataTypes.STRING,
    allowNull: false,
    // With teamName's: a name is unique within its competition only.
    unique: "teamName",
  },
  startOpensAt: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null,
  },
  startClosesAt: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null,
  },
  email: {
    type: DataTypes.STRING,
    validate: {
      len: {
        args: [0, 255],
        msg: 'Email must be between 0 and 255 characters.'
      }
    }
  },
  joinCode: {
    type: DataTypes.STRING,
    unique: {
      name: "joinCode",
      msg: 'JoinCode already exists.'
    },
    validate: {
      is: {
        args: /^[0-9]{3}-[0-9]{4}-[0-9]{3}$/,
        msg: 'JoinCode must be in the format 111-2222-333.'
      }
    }
  },
  teamName: {
    type: DataTypes.STRING,
    unique: {
      name: "teamName",
      msg: 'Teamname already exists in this competition.'
    },
    validate: {
      len: {
        args: [1, 255],
        msg: 'Teamname must be between 1 and 255 characters.'
      }
    }
  },
  credentials: {
    type: DataTypes.STRING,
    unique: {
      name: "credentials",
      msg: 'Credentials already exist.'
    },
    validate: {
      is: {
        args: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
        msg: 'Credentials must be a valid UUIDv4.'
      }
    }
  },
  pageState: {
    type: DataTypes.STRING,
  },
  relayMatchID: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  strategyMatchID: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  other: {
    type: DataTypes.STRING(OTHER_MAX_LENGTH),
    validate: {
      len: {
        args: [0, OTHER_MAX_LENGTH],
        msg: `Other field must be between 0 and ${OTHER_MAX_LENGTH} characters.`
      },
    }
  },
};

/** A competition's start window as an organiser set it on the admin page, in
 *  place of the one its config in code gives (`startWindow`): one row per
 *  competition that has one, none for a competition that follows its config.
 *  ISO 8601 with an offset, as `StartWindow` is. */
export class CompetitionWindowModel extends Model<
  InferAttributes<CompetitionWindowModel, OmitTimestamps>,
  InferCreationAttributes<CompetitionWindowModel, OmitTimestamps>
> {
  declare competitionId: string;
  declare opensAt: string;
  declare closesAt: string | null;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export const competitionWindowAttributes: ModelAttributes<
  CompetitionWindowModel,
  InferAttributes<CompetitionWindowModel, OmitTimestamps>
> = {
  competitionId: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  opensAt: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  closesAt: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null,
  },
};

/** The columns a competition and a problem are stored in alike: the id, and
 *  the rest of the entity as JSON, which is validated as it is read rather than
 *  constrained here (database_sources.ts). `createdBy` is who wrote the row,
 *  null for the organisers, and only its writer changes it (`WriteOptions`,
 *  #573). */
function entityAttributes<M extends Model>() {
  return {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      validate: { is: { args: ENTITY_ID_PATTERN, msg: "The id is malformed." } },
    },
    body: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
  } satisfies ModelAttributes<M>;
}

/** A competition held in the database, beside the ones held in code: its
 *  config without the id, as `CompetitionBank` holds one. */
export class CompetitionModel extends Model<
  InferAttributes<CompetitionModel, OmitTimestamps>,
  InferCreationAttributes<CompetitionModel, OmitTimestamps>
> {
  declare id: string;
  declare body: Omit<CompetitionConfig, "id">;
  declare createdBy: string | null;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export const competitionAttributes: ModelAttributes<
  CompetitionModel,
  InferAttributes<CompetitionModel, OmitTimestamps>
> = entityAttributes<CompetitionModel>();

/** A problem held in the database, as `CompetitionModel` holds a competition. */
export class ProblemModel extends Model<
  InferAttributes<ProblemModel, OmitTimestamps>,
  InferCreationAttributes<ProblemModel, OmitTimestamps>
> {
  declare id: string;
  declare body: Omit<Problem, "id">;
  declare createdBy: string | null;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export const problemAttributes: ModelAttributes<
  ProblemModel,
  InferAttributes<ProblemModel, OmitTimestamps>
> = entityAttributes<ProblemModel>();

/** An uploaded image (image_upload.ts): one row per upload, the
 *  same file twice included, which is what the daily limit counts; its
 *  `createdAt` is when, and Sequelize adds the `id`. */
export class ImageUploadModel extends Model<
  InferAttributes<ImageUploadModel, { omit: "updatedAt" }>,
  InferCreationAttributes<ImageUploadModel, { omit: "updatedAt" }>
> {
  /** The object's key in the bucket, its prefix included. */
  declare key: string;
  declare bytes: number;
  /** Who uploaded it, as a problem's `createdBy` says it: null for the
   *  organisers. */
  declare createdBy: CreationOptional<string | null>;

  /** Set on creation, unless given: a test backdates an upload. */
  declare createdAt: CreationOptional<Date>;
  declare readonly updatedAt: Date;
}

export const imageUploadAttributes: ModelAttributes<
  ImageUploadModel,
  InferAttributes<ImageUploadModel, { omit: "updatedAt" }>
> = {
  key: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  bytes: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null,
  },
  createdAt: DataTypes.DATE,
};
