import type { VercelRequest, VercelResponse } from "@vercel/node";
import { insertQuotationRequestSchema } from "../shared/schema";
import { generateQuotation } from "../server/services/gemini";
import { storage } from "../server/storage";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'POST') {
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
  } else if (req.method === 'GET') {
    try {
      const { requestId } = req.query;
      
      if (!requestId || typeof requestId !== 'string') {
        return res.status(400).json({ error: "Request ID is required" });
      }
      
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
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}