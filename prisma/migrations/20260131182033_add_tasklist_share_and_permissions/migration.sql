/*
  Warnings:

  - You are about to drop the `_TaskListShares` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "_TaskListShares";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "TaskListShare" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "taskListId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "permission" TEXT NOT NULL DEFAULT 'view',
    CONSTRAINT "TaskListShare_taskListId_fkey" FOREIGN KEY ("taskListId") REFERENCES "TaskList" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TaskListShare_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "TaskListShare_taskListId_userId_key" ON "TaskListShare"("taskListId", "userId");
