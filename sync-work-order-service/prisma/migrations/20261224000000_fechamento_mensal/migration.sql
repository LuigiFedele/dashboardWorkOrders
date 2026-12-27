-- AlterTable
ALTER TABLE "WorkOrder" ADD COLUMN "closedAt" DATETIME;

-- CreateTable
CREATE TABLE "SyncState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "firstCompleteAt" DATETIME NOT NULL,
    "lastCompleteAt" DATETIME NOT NULL
);

