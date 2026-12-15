CREATE TABLE "general_settings" (
	"user_id" uuid PRIMARY KEY,
	"first_day" smallint DEFAULT 1 NOT NULL,
	CONSTRAINT "general_settings_first_day" CHECK ("first_day" in (0, 1, 6))
);
