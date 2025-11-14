import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { transcribeAudio } from "./openai";
import { insertTranscriptionSchema } from "@shared/schema";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";

const upload = multer({
  dest: "/tmp/uploads/",
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "audio/mpeg",
      "audio/wav",
      "audio/mp4",
      "audio/ogg",
      "audio/webm",
      "audio/flac",
      "audio/aac",
      "audio/x-m4a",
    ];
    
    if (allowedMimes.includes(file.mimetype) || file.mimetype.startsWith("audio/")) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only audio files are allowed."));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // GET all transcriptions with optional search
  app.get("/api/transcriptions", async (req, res) => {
    try {
      const searchQuery = req.query.search as string | undefined;
      const transcriptions = await storage.getTranscriptions(searchQuery);
      res.json(transcriptions);
    } catch (error) {
      console.error("Error fetching transcriptions:", error);
      res.status(500).json({ error: "Failed to fetch transcriptions" });
    }
  });

  // POST upload and transcribe audio
  app.post("/api/transcriptions", upload.single("audio"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file provided" });
      }

      const filePath = req.file.path;
      const filename = req.file.originalname;

      // Transcribe the audio using OpenAI Whisper
      const { text, duration } = await transcribeAudio(filePath);

      // Clean up the uploaded file
      await fs.unlink(filePath).catch(() => {});

      // Save transcription to storage
      const transcription = await storage.createTranscription({
        filename,
        text,
        duration: Math.round(duration),
      });

      res.json(transcription);
    } catch (error: any) {
      console.error("Error transcribing audio:", error);
      
      // Clean up file if it exists
      if (req.file?.path) {
        await fs.unlink(req.file.path).catch(() => {});
      }

      res.status(500).json({ 
        error: error.message || "Failed to transcribe audio" 
      });
    }
  });

  // DELETE transcription
  app.delete("/api/transcriptions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTranscription(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Transcription not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting transcription:", error);
      res.status(500).json({ error: "Failed to delete transcription" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
