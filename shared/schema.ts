import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITION ===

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
  retired: integer("retired").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// === BASE SCHEMAS ===

export const insertPlayerRankSchema = createInsertSchema(playerRanks).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

// === EXPLICIT API CONTRACT TYPES ===

export type PlayerRank = typeof playerRanks.$inferSelect;
export type InsertPlayerRank = z.infer<typeof insertPlayerRankSchema>;

// Helpers for the frontend to map the new schema to the old structure
export type PlayerWithRankings = {
  id: number;
  username: string;
  skinUrl: string;
  region: string;
  rankName: string;
  rankColor: string;
  points: number;
  updatedAt: string;
  retired: boolean;
  rankings: {
    id: number;
    playerId: number;
    categoryId: number;
    tierLabel: string;
    tierColor: string;
    retired: boolean;
    category: {
      id: number;
      name: string;
      slug: string;
      icon: string;
      type: string;
    };
  }[];
};
