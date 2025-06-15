import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFilterKeywordSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get filter keywords
  app.get("/api/filter-keywords", async (req, res) => {
    try {
      const keywords = await storage.getFilterKeywords();
      res.json(keywords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch keywords" });
    }
  });

  // Add filter keyword
  app.post("/api/filter-keywords", async (req, res) => {
    try {
      const validatedData = insertFilterKeywordSchema.parse(req.body);
      const keyword = await storage.addFilterKeyword(validatedData);
      res.json(keyword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid keyword data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to add keyword" });
      }
    }
  });

  // Remove filter keyword
  app.delete("/api/filter-keywords/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.removeFilterKeyword(id);
      if (success) {
        res.json({ message: "Keyword removed successfully" });
      } else {
        res.status(404).json({ message: "Keyword not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to remove keyword" });
    }
  });

  // Get filter stats
  app.get("/api/filter-stats", async (req, res) => {
    try {
      const stats = await storage.getFilterStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Update filter stats
  app.patch("/api/filter-stats", async (req, res) => {
    try {
      const userId = 0; // Default user for demo
      const stats = await storage.updateFilterStats(userId, req.body);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to update stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
