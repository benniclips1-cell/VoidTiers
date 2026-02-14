import { db } from "./db";
import {
  playerRanks,
  type PlayerRank,
  type InsertPlayerRank,
  type PlayerWithRankings
} from "@shared/schema";
import { desc, sql } from "drizzle-orm";

export interface IStorage {
  getPlayerRanks(): Promise<PlayerRank[]>;
  createPlayerRank(rank: InsertPlayerRank): Promise<PlayerRank>;
  getPlayers(): Promise<PlayerWithRankings[]>;
  getCategories(): Promise<{ id: number, name: string, slug: string, icon: string, type: string }[]>;
}

export class DatabaseStorage implements IStorage {
  async getPlayerRanks(): Promise<PlayerRank[]> {
    return await db.select().from(playerRanks).orderBy(desc(playerRanks.rankPoints));
  }

  async createPlayerRank(rank: InsertPlayerRank): Promise<PlayerRank> {
    const [newRank] = await db.insert(playerRanks).values(rank).returning();
    return newRank;
  }

  async getPlayers(): Promise<PlayerWithRankings[]> {
    const ranks = await this.getPlayerRanks();
    
    // Group ranks by player to match the expected frontend structure
    const playersMap = new Map<string, PlayerWithRankings>();
    
    for (const rank of ranks) {
      if (!playersMap.has(rank.minecraftName)) {
        playersMap.set(rank.minecraftName, {
          id: rank.id, // Using the first rank ID as player ID
          username: rank.minecraftName,
          skinUrl: `https://mc-heads.net/avatar/${rank.minecraftName}`,
          region: rank.region || "NA",
          rankName: rank.rankName,
          rankColor: "text-primary",
          points: rank.rankPoints,
          updatedAt: rank.updatedAt.toISOString(),
          rankings: []
        });
      }
      
      const player = playersMap.get(rank.minecraftName)!;
      player.rankings.push({
        id: rank.id,
        playerId: player.id,
        categoryId: 0, // Mock ID
        tierLabel: rank.rankName,
        tierColor: "bg-primary/20 text-primary border-primary/50",
        category: {
          id: 0,
          name: rank.gamemode,
          slug: rank.gamemode.toLowerCase().replace(/\s+/g, '-'),
          icon: rank.gamemode.toLowerCase().replace(/\s+/g, '-'),
          type: "gamemode"
        }
      });
      
      // Points should be total points across all modes
      player.points += rank.rankPoints;
    }
    
    return Array.from(playersMap.values()).sort((a, b) => b.points - a.points);
  }

  async getCategories(): Promise<{ id: number, name: string, slug: string, icon: string, type: string }[]> {
    // Definitive list of all expected gamemodes to ensure they appear even if no ranks exist yet
    const baseGamemodes = [
      "Vanilla", "UHC", "Pot", "NethOP", "SMP", "Sword", "Axe", "Mace", "LTMs"
    ];

    const dbGamemodes = await db.select({ 
      gamemode: playerRanks.gamemode 
    }).from(playerRanks).groupBy(playerRanks.gamemode);
    
    const allGamemodes = Array.from(new Set([...baseGamemodes, ...dbGamemodes.map(g => g.gamemode)]));
    
    const categories = [
      { id: 1, name: "Overall", slug: "overall", icon: "overall", type: "overall" },
      ...allGamemodes.map((name, idx) => ({
        id: idx + 2,
        name: name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        icon: name.toLowerCase().replace(/\s+/g, '-'),
        type: "gamemode"
      }))
    ];
    
    return categories;
  }
}

export const storage = new DatabaseStorage();
