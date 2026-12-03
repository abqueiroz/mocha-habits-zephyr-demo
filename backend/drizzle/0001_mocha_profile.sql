CREATE TABLE "goal_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"goal_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"amount" integer NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "goal_progress_goal_date_unique" UNIQUE("goal_id","date")
);
--> statement-breakpoint
CREATE TABLE "streak_freezes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "streak_freezes_user_date_unique" UNIQUE("user_id","date")
);
--> statement-breakpoint
ALTER TABLE "goals" ADD COLUMN "objective_total" integer;--> statement-breakpoint
ALTER TABLE "goals" ADD COLUMN "objective_pace" integer;--> statement-breakpoint
ALTER TABLE "goals" ADD COLUMN "objective_unit" text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Hand-edited: users created before this migration get a random public id
-- (Mocha's alphabet, as common/public-id.ts) and a placeholder e-mail before
-- the columns become NOT NULL.
ALTER TABLE "users" ADD COLUMN "public_id" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email" text;--> statement-breakpoint
UPDATE "users" AS "u" SET "public_id" = (SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '') FROM generate_series(1, 10) WHERE "u"."id" IS NOT NULL), "email" = CASE WHEN "n"."rn" = 1 THEN 'visitante@mocha.demo' ELSE 'visitante+' || "u"."id"::text || '@mocha.demo' END FROM (SELECT "id", row_number() OVER (ORDER BY "created_at") AS "rn" FROM "users") AS "n" WHERE "n"."id" = "u"."id";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "public_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "email" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "streak_shields" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "spent_points" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "login_points" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "last_login_bonus_date" date;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "selected_badge_id" text;--> statement-breakpoint
ALTER TABLE "goal_progress" ADD CONSTRAINT "goal_progress_goal_id_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."goals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_progress" ADD CONSTRAINT "goal_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "streak_freezes" ADD CONSTRAINT "streak_freezes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "goal_progress_goal_id_idx" ON "goal_progress" USING btree ("goal_id");--> statement-breakpoint
CREATE INDEX "streak_freezes_user_date_idx" ON "streak_freezes" USING btree ("user_id","date");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_public_id_unique" UNIQUE("public_id");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_unique" UNIQUE("email");