"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ChecklistItem } from "@/lib/ai";

const SECTORS = [
  "Healthcare",
  "Education & Training",
  "Employment & HR",
  "Financial Services",
  "Law Enforcement",
  "Border Control & Migration",
  "Justice & Democratic Processes",
  "Critical Infrastructure",
  "Transportation",
  "Energy",
  "Public Services",
  "Retail & E-commerce",
  "Entertainment & Media",
  "Other",
];

const RISK_CONFIG = {
  unacceptable: { label: "Unacceptable Risk", color: "bg-red-600", text: "text-red-400", border: "border-red-700" },
  high: { label: "High Risk", color: "bg-orange-600", text: "text-orange-400", border: "border-orange-700" },
  limited: { label: "Limited Risk", color: "bg-yellow-600", text: "text-yellow-400", border: "border-yellow-700" },
  minimal: { label: "Minimal Risk", color: "bg-green-600", text: "text-green-400", border: "border-green-700" },
} as const;

type RiskLevel = keyof typeof RISK_CONFIG;

interface AssessmentResult {
  id: number;
  systemName: string;
  riskLevel: RiskLevel;
  riskRationale: string;
  checklist: ChecklistItem[];
  recommendations: string;
}

interface ApiResponse {
  success: boolean;
  data?: AssessmentResult;
  error?: string;
}

export default function HomePage() {
  const [form, setForm] = useState({
    systemName: "",
    sector: "",
    purpose: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleAssess() {
    if (!form.systemName || !form.sector || !form.purpose || !form.description) {
      setError("All fields are required.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as ApiResponse;
      if (!json.success || !json.data) {
        setError(json.error ?? "Assessment failed.");
      } else {
        setResult(json.data);
      }
    } catch {
      setError("Server connection error.");
    } finally {
      setLoading(false);
    }
  }

  const riskConfig = result ? RISK_CONFIG[result.riskLevel] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-sm">
            EU
          </div>
          <span className="font-semibold text-lg">EUAICheck</span>
          <Badge variant="outline" className="text-slate-400 border-slate-700 text-xs">
            EU AI Act Compliance
          </Badge>
        </div>
        <Link href="/history">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
            History
          </Button>
        </Link>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">EU AI Act Compliance Checker</h1>
          <p className="text-slate-400">
            Describe your AI system and get an instant risk classification and compliance checklist
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-base">AI System Details</CardTitle>
              <CardDescription className="text-slate-400">
                Describe your AI system for compliance analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-slate-300 text-sm">System Name *</Label>
                <Input
                  placeholder="e.g., HireBot, MediScan AI"
                  value={form.systemName}
                  onChange={(e) => update("systemName", e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-sm">Sector *</Label>
                <Select onValueChange={(v) => update("sector", v as string)}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white focus:border-blue-500">
                    <SelectValue placeholder="Select sector" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {SECTORS.map((s) => (
                      <SelectItem key={s} value={s} className="text-white hover:bg-slate-700">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-sm">Purpose *</Label>
                <Input
                  placeholder="e.g., Screening job applicants, diagnosing diseases"
                  value={form.purpose}
                  onChange={(e) => update("purpose", e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-sm">Description *</Label>
                <Textarea
                  placeholder="Describe how your AI system works, what data it uses, and who it affects..."
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={5}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500 resize-none"
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-950/30 border border-red-800 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <Button
                onClick={() => void handleAssess()}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium"
              >
                {loading ? "Analyzing..." : "🔍 Check Compliance"}
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {loading ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-4 bg-slate-700 rounded animate-pulse" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : result && riskConfig ? (
              <>
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white text-base">Risk Classification</CardTitle>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${riskConfig.color}`}>
                        {riskConfig.label}
                      </span>
                    </div>
                  </CardHeader>
                  <Separator className="bg-slate-700 mb-4" />
                  <CardContent>
                    <p className="text-slate-300 text-sm leading-relaxed">{result.riskRationale}</p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-white text-base">Compliance Checklist</CardTitle>
                  </CardHeader>
                  <Separator className="bg-slate-700 mb-4" />
                  <CardContent>
                    <div className="space-y-3">
                      {result.checklist.map((item, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="mt-0.5 shrink-0">
                            <div className="w-5 h-5 rounded border-2 border-slate-600" />
                          </div>
                          <div>
                            <p className={`text-xs font-medium mb-0.5 ${riskConfig.text}`}>{item.category}</p>
                            <p className="text-slate-300 text-sm">{item.requirement}</p>
                            {item.mandatory && (
                              <span className="text-xs text-red-400">Mandatory</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-white text-base">Recommendations</CardTitle>
                  </CardHeader>
                  <Separator className="bg-slate-700 mb-4" />
                  <CardContent>
                    <p className="text-slate-300 text-sm leading-relaxed">{result.recommendations}</p>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="text-4xl mb-3">⚖️</div>
                  <p className="text-slate-500 text-sm">
                    Fill in the form and click &ldquo;Check Compliance&rdquo; to get your assessment
                  </p>
                  <p className="text-slate-600 text-xs mt-2">
                    Powered by Claude AI + EU AI Act knowledge
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
