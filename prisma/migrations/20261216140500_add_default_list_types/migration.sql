-- CreateEnum
CREATE TYPE "ListType" AS ENUM ('CUSTOM', 'LIKED', 'WATCHLIST');

-- AlterTable
ALTER TABLE "MovieList" ADD COLUMN     "type" "ListType" NOT NULL DEFAULT 'CUSTOM';
