import { db, supabase } from "./db";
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
    // Use the Supabase API path /rest/v1/player_ranks via supabase client
    try {
      console.log("Fetching ranks from Supabase (table: player_ranks)...");
      const { data, error } = await supabase
        .from('player_ranks')
        .select('*')
        .order('rank_points', { ascending: false });
      
      if (error) {
        console.error("Supabase specific error:", error);
        throw error;
      }
      
      console.log(`Supabase returned ${data?.length || 0} rows from player_ranks`);
      if (data && data.length > 0) {
        console.log("Sample data row:", JSON.stringify(data[0]));
      }
      
      if (!data || data.length === 0) {
        console.log("Supabase returned no data, checking Drizzle...");
        return await db.select().from(playerRanks).orderBy(desc(playerRanks.rankPoints));
      }
      
      return data.map(item => ({
        id: item.id,
        minecraftName: item.minecraft_name || "Unknown",
        rankName: item.rank_name || "Unranked",
        rankPoints: Number(item.rank_points || 0),
        gamemode: item.gamemode || "Unknown",
        region: item.region || "NA",
        retired: item.retired ?? 0,
        updatedAt: item.updated_at ? new Date(item.updated_at) : new Date()
      })) as PlayerRank[];
    } catch (error) {
      console.error("Supabase error, falling back to Drizzle:", error);
      try {
        return await db.select().from(playerRanks).orderBy(desc(playerRanks.rankPoints));
      } catch (drizzleError) {
        console.error("Drizzle also failed:", drizzleError);
        return [];
      }
    }
  }

  async createPlayerRank(rank: InsertPlayerRank): Promise<PlayerRank> {
    try {
      const { data, error } = await supabase
        .from('player_ranks')
        .insert([rank])
        .select()
        .single();
      
      if (error) throw error;
      return data as PlayerRank;
    } catch (error) {
      console.error("Supabase error, falling back to Drizzle:", error);
      const [newRank] = await db.insert(playerRanks).values(rank).returning();
      return newRank;
    }
  }

  async getPlayers(): Promise<PlayerWithRankings[]> {
    try {
      const ranks = await this.getPlayerRanks();
      
      // Group ranks by player to match the expected frontend structure
      const playersMap = new Map<string, PlayerWithRankings>();
      
      for (const rank of ranks) {
        if (!rank.minecraftName) continue; // Skip ranks without a name

        if (!playersMap.has(rank.minecraftName)) {
          playersMap.set(rank.minecraftName, {
            id: rank.id, // Using the first rank ID as player ID
            username: rank.minecraftName,
            skinUrl: `https://mc-heads.net/avatar/${rank.minecraftName}`,
            region: rank.region || "NA",
            rankName: rank.rankName || "Unranked",
            rankColor: "text-primary",
            points: 0, // Initialize points
            updatedAt: rank.updatedAt ? (typeof rank.updatedAt === 'string' ? rank.updatedAt : rank.updatedAt.toISOString()) : new Date().toISOString(),
            retired: false, // Will be computed after all rankings are added
            rankings: []
          });
        }
        
        const player = playersMap.get(rank.minecraftName)!;
        const g = rank.gamemode?.toLowerCase();
        const gamemode = (g === 'crystal' || g === 'crytsal' || g === 'unknown') ? 'Vanilla' : (rank.gamemode || "Unknown");
        
        // Define rank points mapping
        const RANK_POINTS_MAP: Record<string, number> = {
          'HT1': 60, 'LT1': 45, 'HT2': 30, 'LT2': 20, 'HT3': 10,
          'LT3': 6, 'HT4': 4, 'LT4': 3, 'HT5': 2, 'LT5': 1
        };

        const tierLabel = rank.rankName || "Unranked";
        const calculatedPoints = RANK_POINTS_MAP[tierLabel.toUpperCase()] || 0;

        const isRankingRetired = (rank as any).retired === 1 || (rank as any).retired === true;

        player.rankings.push({
          id: rank.id,
          playerId: player.id,
          categoryId: 0, // Mock ID
          tierLabel: tierLabel,
          tierColor: "bg-primary/20 text-primary border-primary/50",
          retired: isRankingRetired,
          category: {
            id: 0,
            name: gamemode,
            slug: gamemode.toLowerCase().replace(/\s+/g, '-'),
            icon: gamemode.toLowerCase().replace(/\s+/g, '-'),
            type: "gamemode"
          }
        });
        
        // Only count points from non-retired gamemode rankings
        if (!isRankingRetired) {
          player.points += calculatedPoints;
        }
      }
      
      // Compute player-level retired: only if ALL rankings are retired
      for (const player of playersMap.values()) {
        if (player.rankings.length > 0) {
          player.retired = player.rankings.every(r => r.retired);
        }
      }

      // Map points to rank names based on new thresholds
      const playersArray = Array.from(playersMap.values());
      for (const player of playersArray) {
        const p = player.points;
        if (p >= 300) player.rankName = "Combat Grandmaster";
        else if (p >= 200) player.rankName = "Combat Master";
        else if (p >= 150) player.rankName = "Combat Ace";
        else if (p >= 100) player.rankName = "Combat Expert";
        else if (p >= 50) player.rankName = "Combat Veteran";
        else if (p >= 25) player.rankName = "Combat Skilled";
        else player.rankName = "Combat Novice";
      }
      
      return playersArray.sort((a, b) => b.points - a.points);
    } catch (error) {
      console.error("Error in getPlayers:", error);
      return [];
    }
  }

  async getCategories(): Promise<{ id: number, name: string, slug: string, icon: string, type: string }[]> {
    try {
      // Definitive list of all expected gamemodes to ensure they appear even if no ranks exist yet
      const baseGamemodes = [
        "Vanilla", "UHC", "Pot", "NethOP", "SMP", "Sword", "Axe", "Mace", "LTMs"
      ];

      let dbGamemodes: string[] = [];
      try {
        // Try to fetch from Supabase first
        const { data, error } = await supabase
          .from('player_ranks')
          .select('gamemode');
        
        if (!error && data) {
          dbGamemodes = data.map(d => {
            const g = d.gamemode?.toLowerCase();
            if (g === 'crystal' || g === 'crytsal' || g === 'unknown') return 'Vanilla';
            return d.gamemode;
          });
        } else {
          // Fallback to Drizzle if Supabase fails
          const drizzleGamemodes = await db.select({ 
            gamemode: playerRanks.gamemode 
          }).from(playerRanks).groupBy(playerRanks.gamemode);
          dbGamemodes = drizzleGamemodes.map(d => {
            const g = d.gamemode?.toLowerCase();
            if (g === 'crystal' || g === 'crytsal' || g === 'unknown') return 'Vanilla';
            return d.gamemode;
          });
        }
      } catch (dbError) {
        console.error("Database error in getCategories:", dbError);
      }
      
      const allGamemodes = Array.from(new Set([...baseGamemodes, ...dbGamemodes.filter((g): g is string => !!g)]));
      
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
    } catch (error) {
      console.error("Error in getCategories:", error);
      return [{ id: 1, name: "Overall", slug: "overall", icon: "overall", type: "overall" }];
    }
  }
}

export const storage = new DatabaseStorage();
