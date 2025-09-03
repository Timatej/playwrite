-- All comments should be in English.
-- Prisma baseline migration

CREATE TABLE "Room" (
  "id" VARCHAR(32) PRIMARY KEY,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "slotMinutes" INTEGER NOT NULL DEFAULT 30
);

CREATE TABLE "Participant" (
  "id" TEXT PRIMARY KEY,
  "roomId" VARCHAR(32) NOT NULL,
  "name" TEXT NOT NULL,
  "colorHex" TEXT NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT "Participant_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Participant_roomId_name_key" ON "Participant" ("roomId", "name");

CREATE TABLE "Selection" (
  "id" TEXT PRIMARY KEY,
  "roomId" VARCHAR(32) NOT NULL,
  "participantId" TEXT NOT NULL,
  "startUtc" TIMESTAMPTZ(6) NOT NULL,
  "endUtc" TIMESTAMPTZ(6) NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT "Selection_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Selection_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Selection_room_participant_time_unique" ON "Selection" ("roomId", "participantId", "startUtc", "endUtc");
CREATE INDEX "Selection_roomId_idx" ON "Selection" ("roomId");
CREATE INDEX "Selection_participantId_idx" ON "Selection" ("participantId");
CREATE INDEX "Selection_startUtc_idx" ON "Selection" ("startUtc");

