import express, { type Request, Response, NextFunction, type Express } from "express";
import { createServer, type Server } from "http";
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { createServer as createViteServer, createLogger } from "vite";
import viteConfig from "../vite.config";
import { insertQuotationRequestSchema, type User, type InsertUser, type QuotationRequest, type InsertQuotationRequest, type QuotationResponse, type InsertQuotationResponse } from "@shared/schema";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Storage Implementation
interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createQuotationRequest(request: InsertQuotationRequest): Promise<QuotationRequest>;
  getQuotationRequest(id: string): Promise<QuotationRequest | undefined>;
  createQuotationResponse(response: InsertQuotationResponse): Promise<QuotationResponse>;
  getQuotationResponse(requestId: string): Promise<QuotationResponse | undefined>;
}

class MemStorage implements IStorage {
  private users: Map<string, User>;
  private quotationRequests: Map<string, QuotationRequest>;
  private quotationResponses: Map<string, QuotationResponse>;

  constructor() {
    this.users = new Map();
    this.quotationRequests = new Map();
    this.quotationResponses = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createQuotationRequest(insertRequest: InsertQuotationRequest): Promise<QuotationRequest> {
    const id = randomUUID();
    const request: QuotationRequest = { 
      ...insertRequest,
      features: [...insertRequest.features] as string[],
      techPreferences: insertRequest.techPreferences ?? null,
      complianceNeeds: insertRequest.complianceNeeds ?? null,
      id, 
      createdAt: new Date() 
    };
    this.quotationRequests.set(id, request);
    return request;
  }

  async getQuotationRequest(id: string): Promise<QuotationRequest | undefined> {
    return this.quotationRequests.get(id);
  }

  async createQuotationResponse(insertResponse: InsertQuotationResponse): Promise<QuotationResponse> {
    const id = randomUUID();
    const response: QuotationResponse = { 
      ...insertResponse,
      suggestedStack: [...insertResponse.suggestedStack] as string[],
      dependencies: [...insertResponse.dependencies] as string[],
      risks: [...insertResponse.risks] as string[],
      mvpPlan: [...insertResponse.mvpPlan] as { milestone: string; duration: string; deliverables: string[]; }[],
      id, 
      createdAt: new Date() 
    };
    this.quotationResponses.set(id, response);
    return response;
  }

  async getQuotationResponse(requestId: string): Promise<QuotationResponse | undefined> {
    return Array.from(this.quotationResponses.values()).find(
      (response) => response.requestId === requestId,
    );
  }
}

const storage = new MemStorage();

// AI Service Implementation
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface QuotationAnalysis {
  estimatedCost: number;
  timeline: string;
  teamSize: number;
  suggestedStack: string[];
  dependencies: string[];
  risks: string[];
  mvpPlan: {
    milestone: string;
    duration: string;
    deliverables: string[];
  }[];
  aiAnalysis: string;
}

async function generateQuotation(request: QuotationRequest): Promise<QuotationAnalysis> {
  try {
    const systemPrompt = `You are an expert software development consultant and project estimator specializing in e-commerce, edutech, and fintech solutions. 

Analyze the project requirements and provide a comprehensive quotation with the following considerations:

COST ESTIMATION FACTORS:
- Project complexity based on features and industry
- Expected user base and scalability requirements
- Timeline constraints and development urgency
- Technology stack complexity and integration needs
- Compliance and security requirements

TIMELINE CALCULATION:
- Factor in planning, development, testing, and deployment phases
- Consider team size and parallel development workstreams
- Account for iterative feedback and refinement cycles
- Include buffer time for unexpected challenges

TECHNOLOGY RECOMMENDATIONS:
- Choose modern, scalable technologies appropriate for the industry
- Consider performance, security, and maintenance requirements
- Factor in team expertise and development speed
- Prioritize proven technologies for mission-critical applications

MVP PLANNING:
- Break down development into logical milestones
- Prioritize core functionality for initial release
- Plan progressive feature rollouts
- Ensure each milestone delivers user value

Provide realistic estimates based on industry standards and best practices. Be thorough in your analysis and recommendations.`;

    const userPrompt = `
PROJECT DETAILS:
Industry: ${request.industry}
Project Summary: ${request.projectSummary}
Expected Users: ${request.expectedUsers}
Timeline: ${request.timeline}
Budget Range: ${request.budgetRange}
Key Features: ${request.features.join(', ')}
Technology Preferences: ${request.techPreferences || 'None specified'}
Compliance Needs: ${request.complianceNeeds || 'Standard requirements'}

Please provide a detailed analysis and quotation in the specified JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            estimatedCost: { type: "number" },
            timeline: { type: "string" },
            teamSize: { type: "number" },
            suggestedStack: {
              type: "array",
              items: { type: "string" }
            },
            dependencies: {
              type: "array",
              items: { type: "string" }
            },
            risks: {
              type: "array",
              items: { type: "string" }
            },
            mvpPlan: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  milestone: { type: "string" },
                  duration: { type: "string" },
                  deliverables: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["milestone", "duration", "deliverables"]
              }
            },
            aiAnalysis: { type: "string" }
          },
          required: [
            "estimatedCost",
            "timeline", 
            "teamSize",
            "suggestedStack",
            "dependencies",
            "risks",
            "mvpPlan",
            "aiAnalysis"
          ]
        },
      },
      contents: userPrompt,
    });

    const rawJson = response.text;
    console.log(`Gemini Response: ${rawJson}`);

    if (rawJson) {
      const analysis: QuotationAnalysis = JSON.parse(rawJson);
      
      // Validate and adjust the response
      if (analysis.estimatedCost < 1000) {
        analysis.estimatedCost = Math.max(analysis.estimatedCost, 10000);
      }
      
      if (analysis.teamSize < 1) {
        analysis.teamSize = Math.max(analysis.teamSize, 2);
      }

      return analysis;
    } else {
      throw new Error("Empty response from Gemini AI");
    }
  } catch (error) {
    console.error("Error generating quotation with Gemini:", error);
    
    // Fallback quotation based on basic analysis
    return generateFallbackQuotation(request);
  }
}

function generateFallbackQuotation(request: QuotationRequest): QuotationAnalysis {
  // Basic cost estimation based on budget range and features
  const budgetMap: Record<string, number> = {
    "₹8L-₹20L": 1200000,
    "₹20L-₹40L": 2800000,
    "₹40L-₹80L": 6000000,
    "₹80L+": 9600000,
  };

  const timelineMap: Record<string, string> = {
    "1-2 months": "8 weeks",
    "3-6 months": "16 weeks", 
    "6-12 months": "32 weeks",
    "12+ months": "48 weeks",
  };

  const industryStacks: Record<string, string[]> = {
    ecommerce: ["React", "Node.js", "PostgreSQL", "Stripe", "AWS", "Redis"],
    edutech: ["React", "Node.js", "MongoDB", "WebRTC", "AWS", "Socket.io"],
    fintech: ["React", "Node.js", "PostgreSQL", "Blockchain", "AWS", "Redis"],
    healthcare: ["React", "Node.js", "PostgreSQL", "HIPAA", "AWS", "Encryption"],
    default: ["React", "Node.js", "PostgreSQL", "AWS", "Docker"]
  };

  const estimatedCost = budgetMap[request.budgetRange] || 50000;
  const timeline = timelineMap[request.timeline] || "16 weeks";
  const teamSize = request.features.length > 6 ? 4 : request.features.length > 3 ? 3 : 2;
  const suggestedStack = industryStacks[request.industry] || industryStacks.default;

  return {
    estimatedCost,
    timeline,
    teamSize,
    suggestedStack,
    dependencies: [
      "Client requirements finalization",
      "Design system approval",
      "Third-party API access",
      "Production environment setup"
    ],
    risks: [
      "Scope creep during development",
      "Third-party integration delays", 
      "Performance optimization challenges",
      "Compliance requirement changes"
    ],
    mvpPlan: [
      {
        milestone: "Foundation & Setup",
        duration: "2 weeks",
        deliverables: ["Project setup", "Database design", "Authentication system", "Basic UI framework"]
      },
      {
        milestone: "Core Features",
        duration: "6 weeks", 
        deliverables: ["Main functionality", "API development", "Frontend implementation", "Basic testing"]
      },
      {
        milestone: "Integration & Testing",
        duration: "4 weeks",
        deliverables: ["Third-party integrations", "Comprehensive testing", "Performance optimization", "Security audit"]
      },
      {
        milestone: "Deployment & Launch",
        duration: "2 weeks",
        deliverables: ["Production deployment", "Documentation", "User training", "Go-live support"]
      }
    ],
    aiAnalysis: `Based on your ${request.industry} project requirements, this estimation considers the complexity of implementing ${request.features.length} key features for ${request.expectedUsers} expected users. The project scope includes modern web development practices, security considerations, and scalability planning. The timeline accounts for iterative development with regular client feedback and testing phases.`
  };
}


// Vite utilities
const viteLogger = createLogger();

function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}

async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      let template = fs.readFileSync(clientTemplate, "utf-8");
      template = await vite.transformIndexHtml(url, template);


      res.status(200).set({ "Content-Type": "text/html" }).end(template);
    } catch (e) {
      if (e instanceof Error) {
        vite.ssrFixStacktrace(e);
        console.log(e.stack);
        res.status(500).end(e.message);
      }
    }
  });
}

function serveStatic(app: Express) {
  const distPath = path.resolve(import.meta.dirname, "..", "client", "dist");
  
  if (!fs.existsSync(distPath)) {
    throw new Error(`Could not find the build directory: ${distPath}`);
  }

  app.use(express.static(distPath, { maxAge: '1y', etag: false }));
  
  app.get("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

(async () => {
  // Register API routes directly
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

  const server = createServer(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
