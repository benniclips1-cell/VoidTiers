import { db } from "./db";
import {
  players,
  categories,
  rankings,
  type Player,
  type Category,
  type Ranking,
  type PlayerWithRankings
} from "@shared/schema";
import { eq, desc, asc } from "drizzle-orm";

export interface IStorage {
  getPlayers(): Promise<PlayerWithRankings[]>;
  getPlayer(id: number): Promise<PlayerWithRankings | undefined>;
  getCategories(): Promise<Category[]>;
  seedData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPlayers(): Promise<PlayerWithRankings[]> {
    const allPlayers = await db.select().from(players).orderBy(desc(players.points));
    
    // Enrich with rankings
    const result: PlayerWithRankings[] = [];
    
    for (const player of allPlayers) {
      const playerRankings = await db
        .select({
          ranking: rankings,
          category: categories,
        })
        .from(rankings)
        .innerJoin(categories, eq(rankings.categoryId, categories.id))
        .where(eq(rankings.playerId, player.id));
        
      result.push({
        ...player,
        rankings: playerRankings.map(r => ({
          ...r.ranking,
          category: r.category
        }))
      });
    }
    
    return result;
  }

  async getPlayer(id: number): Promise<PlayerWithRankings | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    if (!player) return undefined;

    const playerRankings = await db
        .select({
          ranking: rankings,
          category: categories,
        })
        .from(rankings)
        .innerJoin(categories, eq(rankings.categoryId, categories.id))
        .where(eq(rankings.playerId, player.id));

    return {
      ...player,
      rankings: playerRankings.map(r => ({
        ...r.ranking,
        category: r.category
      }))
    };
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.id));
  }

  async seedData(): Promise<void> {
    const existingCategories = await this.getCategories();
    if (existingCategories.length > 0) return;

    // Seed Categories
    const cats = await db.insert(categories).values([
      { name: "Overall", slug: "overall", icon: "https://mctiers.com/assets/icons/overall.png", type: "overall" },
      { name: "LTMs", slug: "ltms", icon: "https://mctiers.com/assets/icons/ltms.png", type: "gamemode" },
      { name: "Vanilla", slug: "vanilla", icon: "https://mctiers.com/assets/icons/vanilla.png", type: "gamemode" },
      { name: "UHC", slug: "uhc", icon: "https://mctiers.com/assets/icons/uhc.png", type: "gamemode" },
      { name: "Pot", slug: "pot", icon: "https://mctiers.com/assets/icons/pot.png", type: "gamemode" },
      { name: "NethOP", slug: "nethop", icon: "https://mctiers.com/assets/icons/nethop.png", type: "gamemode" },
      { name: "SMP", slug: "smp", icon: "https://mctiers.com/assets/icons/smp.png", type: "gamemode" },
      { name: "Sword", slug: "sword", icon: "https://mctiers.com/assets/icons/sword.png", type: "weapon" },
      { name: "Axe", slug: "axe", icon: "https://mctiers.com/assets/icons/axe.png", type: "weapon" },
      { name: "Mace", slug: "mace", icon: "https://mctiers.com/assets/icons/mace.png", type: "weapon" },
    ]).returning();

    // Seed Players
    const seededPlayers = await db.insert(players).values([
      {
        username: "Marlowww",
        skinUrl: "https://mc-heads.net/avatar/Marlowww", 
        region: "NA",
        rankName: "Combat Grandmaster",
        rankColor: "text-yellow-400",
        points: 435
      },
      {
        username: "ItzRealMe",
        skinUrl: "https://mc-heads.net/avatar/ItzRealMe",
        region: "NA",
        rankName: "Combat Master",
        rankColor: "text-yellow-500",
        points: 330
      },
      {
        username: "Swight",
        skinUrl: "https://mc-heads.net/avatar/Swight",
        region: "NA",
        rankName: "Combat Master",
        rankColor: "text-orange-400",
        points: 290
      },
      {
        username: "coldified",
        skinUrl: "https://mc-heads.net/avatar/coldified",
        region: "EU",
        rankName: "Combat Master",
        rankColor: "text-orange-400",
        points: 281
      },
      {
        username: "janekv",
        skinUrl: "https://mc-heads.net/avatar/janekv",
        region: "EU",
        rankName: "Combat Ace",
        rankColor: "text-red-400",
        points: 230
      },
      {
        username: "BlvckWlf",
        skinUrl: "https://mc-heads.net/avatar/BlvckWlf",
        region: "EU",
        rankName: "Combat Ace",
        rankColor: "text-red-400",
        points: 226
      },
    ]).returning();

    // Seed Rankings
    // Helper to get random tier
    const tiers = [
      { label: "HT1", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50" },
      { label: "LT1", color: "bg-yellow-600/20 text-yellow-600 border-yellow-600/50" },
      { label: "HT2", color: "bg-slate-300/20 text-slate-300 border-slate-300/50" },
      { label: "LT2", color: "bg-slate-400/20 text-slate-400 border-slate-400/50" },
      { label: "HT3", color: "bg-orange-700/20 text-orange-700 border-orange-700/50" },
    ];

    for (const player of seededPlayers) {
      // Assign random rankings for random categories
      for (const cat of cats) {
        if (cat.slug === 'overall') continue; // Skip overall for now or manually calculate
        
        if (Math.random() > 0.3) { // 70% chance to have a rank in a category
          const tier = tiers[Math.floor(Math.random() * tiers.length)];
          await db.insert(rankings).values({
            playerId: player.id,
            categoryId: cat.id,
            tierLabel: tier.label,
            tierColor: tier.color,
          });
        }
      }
    }
  }
}

export const storage = new DatabaseStorage();
