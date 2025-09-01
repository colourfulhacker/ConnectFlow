import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuotationRequestSchema } from "@shared/schema";
import { generateQuotation } from "./services/gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  // Quotation request endpoint
  app.post("/api/quotation", async (req, res) => {
    try {
      const validatedData = insertQuotationRequestSchema.parse(req.body);
      
      // Store the quotation request
      const request = await storage.createQuotationRequest(validatedData);
      
      // Generate AI-powered quotation
      const quotationResponse = await generateQuotation(request);
      
      // Store the response
      const response = await storage.createQuotationResponse({
        requestId: request.id,
        ...quotationResponse,
      });

      res.json({
        requestId: request.id,
        quotation: response,
      });
    } catch (error) {
      console.error("Error generating quotation:", error);
      res.status(500).json({ 
        error: "Failed to generate quotation",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get quotation by request ID
  app.get("/api/quotation/:requestId", async (req, res) => {
    try {
      const { requestId } = req.params;
      const response = await storage.getQuotationResponse(requestId);
      
      if (!response) {
        return res.status(404).json({ error: "Quotation not found" });
      }

      res.json(response);
    } catch (error) {
      console.error("Error fetching quotation:", error);
      res.status(500).json({ 
        error: "Failed to fetch quotation",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
