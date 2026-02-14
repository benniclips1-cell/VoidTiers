import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const playerRanks = pgTable("player_ranks", {
  id: serial("id").primaryKey(),
  discordId: varchar("discord_id", { length: 255 }).notNull(),
  minecraftName: varchar("minecraft_name", { length: 16 }).notNull(),
  minecraftUuid: varchar("minecraft_uuid", { length: 36 }),
  gamemode: varchar("gamemode", { length: 50 }).notNull(),
  rankName: varchar("rank_name", { length: 10 }).notNull(),
  rankPoints: integer("rank_points").notNull().default(0),
  region: varchar("region", { length: 10 }),
  testerId: varchar("tester_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  skinUrl: text("skin_url").notNull(), // URL to player head/avatar
  region: text("region").notNull(), // NA, EU, AS, etc.
  rankName: text("rank_name").notNull(), // e.g. "Combat Grandmaster"
  rankColor: text("rank_color").notNull(), // Hex code or tailwind class for the rank color
  points: integer("points").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Overall, LTMs, Vanilla, UHC, Pot, etc.
  slug: text("slug").notNull().unique(), // overall, ltms, vanilla, uhc
  icon: text("icon").notNull(), // Lucide icon name or image URL
  type: text("type").notNull().default('gamemode'), // gamemode, weapon, etc.
});

// Stores the tier (HT1, LT1, etc.) for a player in a specific category
export const rankings = pgTable("rankings", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => players.id),
  categoryId: integer("category_id").notNull().references(() => categories.id),
  tierLabel: text("tier_label").notNull(), // HT1, LT1, HT2, LT2, etc.
  tierColor: text("tier_color").notNull(), // Color for the badge background
});

// === RELATIONS ===

export const playersRelations = relations(players, ({ many }) => ({
  rankings: many(rankings),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  rankings: many(rankings),
}));

export const rankingsRelations = relations(rankings, ({ one }) => ({
  player: one(players, {
    fields: [rankings.playerId],
    references: [players.id],
  }),
  category: one(categories, {
    fields: [rankings.categoryId],
    references: [categories.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertPlayerRankSchema = createInsertSchema(playerRanks).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertPlayerSchema = createInsertSchema(players).omit({ id: true, updatedAt: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true });
export const insertRankingSchema = createInsertSchema(rankings).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Player = typeof players.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Ranking = typeof rankings.$inferSelect;
export type PlayerRank = typeof playerRanks.$inferSelect;
export type InsertPlayerRank = z.infer<typeof insertPlayerRankSchema>;

export type PlayerWithRankings = Player & {
  rankings: (Ranking & { category: Category })[];
};

export type RankingResponse = Ranking & {
  category: Category;
};

export type PlayerResponse = Player & {
  rankings: RankingResponse[];
};
