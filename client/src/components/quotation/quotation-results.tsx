import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, ArrowLeft, RefreshCw } from "lucide-react";
import { type QuotationResponse } from "@shared/schema";
import { useState } from "react";

interface QuotationResultsProps {
  quotation: QuotationResponse;
  onStartOver: () => void;
}

export default function QuotationResults({ quotation, onStartOver }: QuotationResultsProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR');
  
  const handleDownloadPDF = () => {
    // TODO: Implement PDF generation
    console.log("Downloading PDF...");
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    const currencyConfig = {
      INR: { locale: 'en-IN', currency: 'INR' },
      USD: { locale: 'en-US', currency: 'USD' },
      THB: { locale: 'th-TH', currency: 'THB' }
    };
    
    const config = currencyConfig[currency as keyof typeof currencyConfig] || currencyConfig.INR;
    
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const convertCurrency = (amountINR: number, targetCurrency: string) => {
    const rates = {
      USD: 0.012, // 1 INR = 0.012 USD
      THB: 0.41,  // 1 INR = 0.41 THB
      INR: 1
    };
    return Math.round(amountINR * (rates[targetCurrency as keyof typeof rates] || 1));
  };

  return (
    <div className="space-y-8" data-testid="quotation-results">
      <div className="text-center">
        <h3 className="font-display font-bold text-3xl mb-4" data-testid="results-title">
          Your AI-Powered Quotation
        </h3>
        <p className="text-muted-foreground" data-testid="results-subtitle">
          Generated using advanced AI analysis of your requirements
        </p>
      </div>

      {/* Currency Selector */}
      <div className="flex justify-center mb-6">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium">Display currency:</span>
          <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INR">₹ INR</SelectItem>
              <SelectItem value="USD">$ USD</SelectItem>
              <SelectItem value="THB">฿ THB</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="text-center glass rounded-xl p-6">
          <div className="text-4xl font-bold text-primary mb-2" data-testid="estimated-cost">
            {formatCurrency(convertCurrency(quotation.estimatedCost, selectedCurrency), selectedCurrency)}
          </div>
          <div className="text-muted-foreground">Estimated Cost</div>
        </div>
        <div className="text-center glass rounded-xl p-6">
          <div className="text-4xl font-bold text-primary mb-2" data-testid="estimated-timeline">
            {quotation.timeline}
          </div>
          <div className="text-muted-foreground">Development Time</div>
        </div>
        <div className="text-center glass rounded-xl p-6">
          <div className="text-4xl font-bold text-primary mb-2" data-testid="team-size">
            {quotation.teamSize} devs
          </div>
          <div className="text-muted-foreground">Team Size</div>
        </div>
      </div>

      {/* AI Analysis */}
      <div className="glass rounded-xl p-6">
        <h4 className="font-bold text-xl mb-3" data-testid="ai-analysis-title">AI Analysis</h4>
        <p className="text-muted-foreground leading-relaxed" data-testid="ai-analysis-content">
          {quotation.aiAnalysis}
        </p>
      </div>

      {/* Technical Stack */}
      <div className="glass rounded-xl p-6">
        <h4 className="font-bold text-xl mb-3" data-testid="tech-stack-title">Suggested Technology Stack</h4>
        <div className="flex flex-wrap gap-2">
          {quotation.suggestedStack.map((tech, index) => (
            <span 
              key={index} 
              className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm"
              data-testid={`tech-${index}`}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* MVP Plan */}
      <div className="glass rounded-xl p-6">
        <h4 className="font-bold text-xl mb-4" data-testid="mvp-plan-title">MVP Development Plan</h4>
        <div className="space-y-4">
          {quotation.mvpPlan.map((milestone, index) => (
            <div key={index} className="border-l-2 border-primary pl-4" data-testid={`milestone-${index}`}>
              <h5 className="font-semibold text-lg" data-testid={`milestone-title-${index}`}>
                {milestone.milestone}
              </h5>
              <p className="text-sm text-primary mb-2" data-testid={`milestone-duration-${index}`}>
                Duration: {milestone.duration}
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {milestone.deliverables.map((deliverable, deliverableIndex) => (
                  <li key={deliverableIndex} data-testid={`deliverable-${index}-${deliverableIndex}`}>
                    • {deliverable}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Dependencies */}
      <div className="glass rounded-xl p-6">
        <h4 className="font-bold text-xl mb-3" data-testid="dependencies-title">Project Dependencies</h4>
        <ul className="space-y-2 text-muted-foreground">
          {quotation.dependencies.map((dependency, index) => (
            <li key={index} className="flex items-start" data-testid={`dependency-${index}`}>
              <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
              {dependency}
            </li>
          ))}
        </ul>
      </div>

      {/* Risks */}
      <div className="glass rounded-xl p-6">
        <h4 className="font-bold text-xl mb-3" data-testid="risks-title">Potential Risks & Mitigations</h4>
        <ul className="space-y-2 text-muted-foreground">
          {quotation.risks.map((risk, index) => (
            <li key={index} className="flex items-start" data-testid={`risk-${index}`}>
              <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
              {risk}
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          className="btn-primary px-8 py-4 rounded-xl font-semibold text-primary-foreground flex-1"
          data-testid="start-project-button"
        >
          Start Project Now
        </Button>
        <Button 
          variant="outline"
          onClick={handleDownloadPDF}
          className="px-8 py-4 rounded-xl font-semibold flex items-center"
          data-testid="download-pdf-button"
        >
          <Download className="w-4 h-4 mr-2" />
          Download PDF
        </Button>
        <Button 
          variant="outline"
          onClick={onStartOver}
          className="px-8 py-4 rounded-xl font-semibold flex items-center"
          data-testid="start-over-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Start Over
        </Button>
      </div>
    </div>
  );
}
