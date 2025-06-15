import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFilterKeywordSchema } from "@shared/schema";
import { contentAnalyzer, type AnalysisRequest } from "./content-analyzer";
import { contentLogger } from "./content-logger";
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

  // Comprehensive content analysis endpoint
  app.post("/api/analyze-content", async (req, res) => {
    try {
      const analysisRequest: AnalysisRequest = req.body;
      const result = await contentAnalyzer.analyzeContent(analysisRequest);
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        message: "Content analysis failed", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Multi-content analysis for tweets with images/videos
  app.post("/api/analyze-multi-content", async (req, res) => {
    try {
      const { text, imageUrls, videoUrls, keywords } = req.body;
      const result = await contentAnalyzer.analyzeMultiContent(
        text || '',
        imageUrls || [],
        videoUrls || [],
        keywords || []
      );
      
      // Log if content should be blocked
      if (result.overallMatch) {
        const contentId = `multi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        contentLogger.logBlockedContent(
          contentId,
          'mixed',
          { text, imageUrls, videoUrls },
          result.results,
          result.results.flatMap(r => r.detectedKeywords),
          'web'
        );
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        message: "Multi-content analysis failed", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Get blocked content logs
  app.get("/api/blocked-content", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = contentLogger.getBlockedContent(undefined, limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch blocked content logs" });
    }
  });

  // Get content filtering statistics
  app.get("/api/content-stats", async (req, res) => {
    try {
      const stats = contentLogger.getStatistics();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch content statistics" });
    }
  });

  // Search blocked content logs
  app.get("/api/search-logs", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query required" });
      }
      const results = contentLogger.searchLogs(query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  // Export logs
  app.get("/api/export-logs", async (req, res) => {
    try {
      const format = req.query.format as string || 'json';
      const data = contentLogger.exportLogs(undefined, format as 'json' | 'csv');
      
      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=blocked-content.csv');
      } else {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=blocked-content.json');
      }
      
      res.send(data);
    } catch (error) {
      res.status(500).json({ message: "Export failed" });
    }
  });

  // Clear logs
  app.delete("/api/blocked-content", async (req, res) => {
    try {
      const clearedCount = contentLogger.clearLogs();
      res.json({ message: `Cleared ${clearedCount} log entries` });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear logs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
