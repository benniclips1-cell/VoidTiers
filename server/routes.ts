import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { insertPlayerRankSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/player-ranks", async (req, res) => {
    try {
      const ranks = await storage.getPlayerRanks();
      res.json(ranks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch player ranks" });
    }
  });

  app.post("/api/player-ranks", async (req, res) => {
    try {
      const parsed = insertPlayerRankSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error });
      }
      const rank = await storage.createPlayerRank(parsed.data);
      res.json(rank);
    } catch (error) {
      res.status(500).json({ error: "Failed to create player rank" });
    }
  });

  app.get("/api/players", async (req, res) => {
    try {
      const players = await storage.getPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  return httpServer;
}
