import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { insertCsvFileSchema, csvFileSchema } from "@shared/schema";
import { z } from "zod";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload CSV file
  app.post("/api/csv/upload", upload.single('csvFile'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No CSV file provided" });
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const { filename } = req.body;
      
      if (!filename) {
        return res.status(400).json({ message: "Filename is required" });
      }

      // Store original CSV data
      const originalData = { content: csvContent };
      
      // Create initial record (gantt data will be processed on frontend)
      const csvFile = await storage.createCsvFile({
        filename,
        originalData,
        ganttData: { tasks: [] }
      });

      res.json({ 
        id: csvFile.id, 
        filename: csvFile.filename,
        csvContent 
      });
    } catch (error) {
      console.error("CSV upload error:", error);
      res.status(500).json({ message: "Failed to upload CSV file" });
    }
  });

  // Update Gantt data for a CSV file
  app.put("/api/csv/:id/gantt", async (req, res) => {
    try {
      const { id } = req.params;
      const body = csvFileSchema.parse(req.body);

      const existingFile = await storage.getCsvFile(id);
      if (!existingFile) {
        return res.status(404).json({ message: "CSV file not found" });
      }

      const updatedFile = await storage.createCsvFile({
        filename: existingFile.filename,
        originalData: existingFile.originalData,
        ganttData: { tasks: body.tasks } as Record<string, any>
      });

      res.json(updatedFile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid Gantt data format", 
          errors: error.errors 
        });
      }
      console.error("Gantt update error:", error);
      res.status(500).json({ message: "Failed to update Gantt data" });
    }
  });

  // Get all CSV files
  app.get("/api/csv", async (req, res) => {
    try {
      const csvFiles = await storage.getAllCsvFiles();
      res.json(csvFiles);
    } catch (error) {
      console.error("Get CSV files error:", error);
      res.status(500).json({ message: "Failed to retrieve CSV files" });
    }
  });

  // Get specific CSV file
  app.get("/api/csv/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const csvFile = await storage.getCsvFile(id);
      
      if (!csvFile) {
        return res.status(404).json({ message: "CSV file not found" });
      }

      res.json(csvFile);
    } catch (error) {
      console.error("Get CSV file error:", error);
      res.status(500).json({ message: "Failed to retrieve CSV file" });
    }
  });

  // Delete CSV file
  app.delete("/api/csv/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existingFile = await storage.getCsvFile(id);
      
      if (!existingFile) {
        return res.status(404).json({ message: "CSV file not found" });
      }

      await storage.deleteCsvFile(id);
      res.json({ message: "CSV file deleted successfully" });
    } catch (error) {
      console.error("Delete CSV file error:", error);
      res.status(500).json({ message: "Failed to delete CSV file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
