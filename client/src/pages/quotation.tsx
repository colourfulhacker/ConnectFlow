import { useState } from "react";
import QuotationForm from "@/components/quotation/quotation-form";
import QuotationResults from "@/components/quotation/quotation-results";
import { type QuotationResponse } from "@shared/schema";

export default function Quotation() {
  const [quotationResult, setQuotationResult] = useState<QuotationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="pt-24 min-h-screen" data-testid="quotation-page">
      <section className="py-24 bg-secondary/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-up">
            <div className="inline-flex items-center px-4 py-2 rounded-full glass mb-6">
              <span className="text-sm font-medium text-primary">🤖 Powered by Gemini AI</span>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-7xl mb-8 tracking-tight" data-testid="quotation-title">
              Get Instant 
              <span className="text-gradient"> AI Quotation</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed font-light" data-testid="quotation-subtitle">
              Advanced AI analyzes your requirements to provide detailed cost estimation, technical recommendations, and MVP roadmap in seconds.
            </p>
            
            <div className="mt-8 flex justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Instant Analysis</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>Technical Recommendations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span>MVP Planning</span>
              </div>
            </div>
          </div>
          
          <div className="glass-intense rounded-3xl p-8 md:p-12">
            {!quotationResult ? (
              <QuotationForm 
                onSubmit={setQuotationResult} 
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />
            ) : (
              <QuotationResults 
                quotation={quotationResult} 
                onStartOver={() => setQuotationResult(null)}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
