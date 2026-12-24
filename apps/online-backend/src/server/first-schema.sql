-- The tables of the core as sync() made them on 2026-12-23, when the first migration could
-- be written: what migrations.test.ts upgrades. Never edited: a change since is a migration.

CREATE TABLE IF NOT EXISTS "Games" (
  "id" VARCHAR(255) UNIQUE,
  "gameName" VARCHAR(255),
  "players" JSON,
  "setupData" JSON,
  "gameover" JSON,
  "nextRoomID" VARCHAR(255),
  "unlisted" BOOLEAN,
  "state" JSON,
  "initialState" JSON,
  "log" JSON,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Teams" (
  "teamId" VARCHAR(255),
  "competitionId" VARCHAR(255) NOT NULL,
  "startOpensAt" VARCHAR(255) DEFAULT NULL,
  "startClosesAt" VARCHAR(255) DEFAULT NULL,
  "email" VARCHAR(255),
  "joinCode" VARCHAR(255),
  "teamName" VARCHAR(255),
  "credentials" VARCHAR(255),
  "pageState" VARCHAR(255),
  "relayMatchID" VARCHAR(255),
  "strategyMatchID" VARCHAR(255),
  "other" VARCHAR(1024),
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  UNIQUE ("teamId"),
  UNIQUE ("competitionId", "teamName"),
  UNIQUE ("joinCode"),
  UNIQUE ("credentials"),
  PRIMARY KEY ("teamId")
);

CREATE TABLE IF NOT EXISTS "CompetitionWindows" (
  "competitionId" VARCHAR(255),
  "opensAt" VARCHAR(255) NOT NULL,
  "closesAt" VARCHAR(255) DEFAULT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("competitionId")
);

CREATE TABLE IF NOT EXISTS "Competitions" (
  "id" VARCHAR(255),
  "body" JSONB NOT NULL,
  "createdBy" VARCHAR(255) DEFAULT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Problems" (
  "id" VARCHAR(255),
  "body" JSONB NOT NULL,
  "createdBy" VARCHAR(255) DEFAULT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ImageUploads" (
  "id" SERIAL,
  "key" VARCHAR(255) NOT NULL,
  "bytes" INTEGER NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("id")
);
