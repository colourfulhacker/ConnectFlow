import { GoogleGenAI } from "@google/genai";
import { type QuotationRequest } from "@shared/schema";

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

export async function generateQuotation(request: QuotationRequest): Promise<QuotationAnalysis> {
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
