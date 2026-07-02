-- CreateEnum
CREATE TYPE "ShortlistStatus" AS ENUM ('NONE', 'SHORTLISTED', 'MAYBE', 'REJECTED');

-- CreateTable
CREATE TABLE "Profile" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "dob" TIMESTAMP(3),
    "currentCity" TEXT,
    "education" TEXT,
    "occupation" TEXT,
    "monthlyIncome" INTEGER NOT NULL DEFAULT 0,
    "monthlyIncomeRaw" TEXT,
    "maritalStatus" TEXT,
    "category" TEXT NOT NULL,
    "sourcePage" INTEGER,
    "photoFile" TEXT,
    "status" "ShortlistStatus" NOT NULL DEFAULT 'NONE',
    "notes" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Profile_currentCity_idx" ON "Profile"("currentCity");

-- CreateIndex
CREATE INDEX "Profile_status_idx" ON "Profile"("status");

-- CreateIndex
CREATE INDEX "Profile_monthlyIncome_idx" ON "Profile"("monthlyIncome");
