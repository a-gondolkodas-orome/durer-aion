-- The tables of the teacher accounts as sync() made them on 2026-12-23, when the first migration could
-- be written: what schema.test.ts upgrades. Never edited: a change since is a migration.

CREATE TABLE IF NOT EXISTS "Teachers" (
  "id" UUID,
  "name" VARCHAR(255) NOT NULL,
  "tokenHash" VARCHAR(255) NOT NULL UNIQUE,
  "revokedAt" TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TeacherPracticeLinks" (
  "competitionId" VARCHAR(255),
  "token" VARCHAR(255) NOT NULL UNIQUE,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("competitionId")
);
