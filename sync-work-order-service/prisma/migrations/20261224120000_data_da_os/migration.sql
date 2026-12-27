-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SyncState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lastCompleteAt" DATETIME NOT NULL
);
INSERT INTO "new_SyncState" ("id", "lastCompleteAt") SELECT "id", "lastCompleteAt" FROM "SyncState";
DROP TABLE "SyncState";
ALTER TABLE "new_SyncState" RENAME TO "SyncState";
CREATE TABLE "new_WorkOrder" (
    "jobNum" TEXT NOT NULL PRIMARY KEY,
    "organizationCode" TEXT,
    "workOrderDescription" TEXT,
    "statusCode" TEXT,
    "equipamentCode" TEXT,
    "equipamentDescription" TEXT,
    "departmentCode" TEXT,
    "classCode" TEXT,
    "problemCode" TEXT,
    "schedgroupCode" TEXT,
    "schedgroupDescription" TEXT,
    "assignedToPersonCode" TEXT,
    "assignedToPersonName" TEXT,
    "targetDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_WorkOrder" ("assignedToPersonCode", "assignedToPersonName", "classCode", "createdAt", "departmentCode", "equipamentCode", "equipamentDescription", "jobNum", "organizationCode", "problemCode", "schedgroupCode", "schedgroupDescription", "statusCode", "updatedAt", "workOrderDescription") SELECT "assignedToPersonCode", "assignedToPersonName", "classCode", "createdAt", "departmentCode", "equipamentCode", "equipamentDescription", "jobNum", "organizationCode", "problemCode", "schedgroupCode", "schedgroupDescription", "statusCode", "updatedAt", "workOrderDescription" FROM "WorkOrder";
DROP TABLE "WorkOrder";
ALTER TABLE "new_WorkOrder" RENAME TO "WorkOrder";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

