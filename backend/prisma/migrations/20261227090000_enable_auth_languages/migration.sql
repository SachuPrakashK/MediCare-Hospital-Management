-- Enable the initial authentication languages while preserving existing IDs and translations.
INSERT INTO "Language" ("id", "code", "name", "nativeName", "enabled", "translationCoverage", "isDefault", "updatedAt")
VALUES
  (gen_random_uuid()::text, 'ar', 'Arabic', 'العربية', true, 0, false, CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'hi', 'Hindi', 'हिन्दी', true, 0, false, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO UPDATE
SET "enabled" = true, "nativeName" = EXCLUDED."nativeName", "updatedAt" = CURRENT_TIMESTAMP;
