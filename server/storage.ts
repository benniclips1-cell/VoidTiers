import { db } from "./db";
import {
  playerRanks,
  type PlayerRank,
  type InsertPlayerRank
} from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getPlayerRanks(): Promise<PlayerRank[]>;
  createPlayerRank(rank: InsertPlayerRank): Promise<PlayerRank>;
}

export class DatabaseStorage implements IStorage {
  async getPlayerRanks(): Promise<PlayerRank[]> {
    return await db.select().from(playerRanks).orderBy(desc(playerRanks.rankPoints));
  }

  async createPlayerRank(rank: InsertPlayerRank): Promise<PlayerRank> {
    const [newRank] = await db.insert(playerRanks).values(rank).returning();
    return newRank;
  }
}

export const storage = new DatabaseStorage();
