import { type User, type InsertUser, type QuotationRequest, type InsertQuotationRequest, type QuotationResponse, type InsertQuotationResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createQuotationRequest(request: InsertQuotationRequest): Promise<QuotationRequest>;
  getQuotationRequest(id: string): Promise<QuotationRequest | undefined>;
  createQuotationResponse(response: InsertQuotationResponse): Promise<QuotationResponse>;
  getQuotationResponse(requestId: string): Promise<QuotationResponse | undefined>;
}

export class MemStorage implements IStorage {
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

export const storage = new MemStorage();
