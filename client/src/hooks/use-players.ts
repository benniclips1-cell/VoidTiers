import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// We need to define the response types manually here because we are using z.custom<any> in the schema 
// (which is a limitation of the provided schema in the prompt). 
// In a real scenario, we'd infer this from Zod.

export interface Ranking {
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
}

export interface Player {
  id: number;
  username: string;
  skinUrl: string;
  region: string;
  rankName: string;
  rankColor: string;
  points: number;
  updatedAt: string;
  retired: boolean;
  rankings: Ranking[];
}

export function usePlayers(params?: { search?: string; region?: string }) {
  const queryKey = [api.players.list.path, params?.search, params?.region].filter(Boolean);
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build query string manually since wouter doesn't handle complex object params automatically in the same way
      const urlParams = new URLSearchParams();
      if (params?.search) urlParams.append("search", params.search);
      if (params?.region) urlParams.append("region", params.region);
      
      const url = `${api.players.list.path}?${urlParams.toString()}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch players");
      return (await res.json()) as Player[];
    },
  });
}

export function usePlayer(id: number) {
  return useQuery({
    queryKey: [api.players.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.players.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch player");
      return (await res.json()) as Player;
    },
  });
}
