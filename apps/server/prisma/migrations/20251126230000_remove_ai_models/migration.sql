-- Drop AI-only tables and columns (Phase 2 AI removal)

ALTER TABLE "FeedPost" DROP COLUMN IF EXISTS "moderationStatus";

DROP TABLE IF EXISTS "AiAuditLog";
DROP TABLE IF EXISTS "MoodCheckIn";