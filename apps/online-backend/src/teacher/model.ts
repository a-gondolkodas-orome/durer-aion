import { DataTypes, Model, type InferAttributes, type InferCreationAttributes, type ModelAttributes, type Sequelize } from "sequelize";
import type { OmitTimestamps } from "../server/model";

/** A teacher an organiser gave a link to (#573). The row stays when the
 *  account is revoked, since the competitions and problems the teacher wrote
 *  name it (`teacherAuthor`) until they are purged. */
export class TeacherModel extends Model<
  InferAttributes<TeacherModel, OmitTimestamps>,
  InferCreationAttributes<TeacherModel, OmitTimestamps>
> {
  declare id: string;
  declare name: string;
  /** The SHA-256 of the link's token, hex (`session.ts`): the token itself is
   *  shown once, when it is issued, and stored nowhere. */
  declare tokenHash: string;
  declare revokedAt: Date | null;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

const teacherAttributes: ModelAttributes<TeacherModel, InferAttributes<TeacherModel, OmitTimestamps>> = {
  id: { type: DataTypes.UUID, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  tokenHash: { type: DataTypes.STRING, allowNull: false, unique: true },
  revokedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
};

/** Defines the table on the server's connection and creates it if it is
 *  missing. Apart from `TeamsRepository`, so the core knows nothing of it. */
export async function openTeacherTable(sequelize: Sequelize): Promise<void> {
  TeacherModel.init(teacherAttributes, { sequelize, tableName: "Teachers" });
  await TeacherModel.sync();
}

/** Whether `id` has the shape of `Teachers.id`. Postgres refuses to compare a
 *  `uuid` column with anything else, so an id of another shape is answered
 *  as no one's before the query rather than failing it. */
export function isTeacherId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/** The `createdBy` a teacher's competitions and problems are stored with. */
export function teacherAuthor(teacherId: string): string {
  return `teacher:${teacherId}`;
}

/** The name the organisers' page of a competition gives a teacher's
 *  `createdBy`, the core's `AuthorName`; undefined for any other. */
export async function teacherAuthorName(createdBy: string): Promise<string | undefined> {
  if (!createdBy.startsWith("teacher:")) return undefined;
  const teacher = await TeacherModel.findByPk(createdBy.slice("teacher:".length), { attributes: ["name"] });
  return teacher === null ? undefined : `${teacher.name} (tanár)`;
}
