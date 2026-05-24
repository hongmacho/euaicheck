import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface ChecklistItem {
  category: string;
  requirement: string;
  mandatory: boolean;
}

export interface AssessmentResult {
  riskLevel: "unacceptable" | "high" | "limited" | "minimal";
  riskRationale: string;
  checklist: ChecklistItem[];
  recommendations: string;
}

export interface AssessmentInput {
  systemName: string;
  sector: string;
  purpose: string;
  description: string;
}

export async function analyzeCompliance(input: AssessmentInput): Promise<AssessmentResult> {
  const prompt = `You are an EU AI Act compliance expert. Analyze the following AI system and provide a structured compliance assessment.

AI System Details:
- Name: ${input.systemName}
- Sector: ${input.sector}
- Purpose: ${input.purpose}
- Description: ${input.description}

EU AI Act Risk Categories:
1. UNACCEPTABLE RISK (Prohibited): Social scoring by public authorities, real-time biometric surveillance in public spaces, AI exploiting vulnerabilities of specific groups, subliminal manipulation
2. HIGH RISK: AI in critical infrastructure, education/training, employment/HR, essential services (banking, insurance), law enforcement, border control, justice administration, democratic processes
3. LIMITED RISK: AI systems with transparency obligations (chatbots, deepfakes, emotion recognition)
4. MINIMAL RISK: All other AI systems (spam filters, recommendation systems, games)

Respond with ONLY a valid JSON object in this exact format:
{
  "riskLevel": "unacceptable|high|limited|minimal",
  "riskRationale": "Clear explanation of why this risk level was assigned, referencing specific EU AI Act provisions",
  "checklist": [
    {
      "category": "Category name (e.g., Transparency, Data Governance, Human Oversight)",
      "requirement": "Specific requirement from EU AI Act",
      "mandatory": true
    }
  ],
  "recommendations": "Actionable recommendations for compliance, written as a clear paragraph"
}

For HIGH RISK systems, include at least 8 checklist items covering: risk management system, data governance, technical documentation, transparency, human oversight, accuracy/robustness/cybersecurity.
For LIMITED RISK: include transparency-focused items.
For MINIMAL RISK: include general best practices.
For UNACCEPTABLE RISK: explain why it is prohibited and what changes would be needed.`;

  const message = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("AI response did not contain valid JSON");

  return JSON.parse(jsonMatch[0]) as AssessmentResult;
}
