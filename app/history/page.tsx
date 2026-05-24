"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChecklistItem } from "@/lib/ai";

interface Assessment {
  id: number;
  systemName: string;
  sector: string;
  purpose: string;
  riskLevel: "unacceptable" | "high" | "limited" | "minimal";
  riskRationale: string;
  checklistJson: string;
  recommendations: string;
  createdAt: number;
}

interface ApiResponse {
  success: boolean;
  data?: Assessment[];
  error?: string;
}

const RISK_CONFIG = {
  unacceptable: { label: "Unacceptable", color: "bg-red-600", text: "text-red-400" },
  high: { label: "High Risk", color: "bg-orange-600", text: "text-orange-400" },
  limited: { label: "Limited Risk", color: "bg-yellow-600", text: "text-yellow-400" },
  minimal: { label: "Minimal Risk", color: "bg-green-600", text: "text-green-400" },
} as const;

export default function HistoryPage() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/assessments")
      .then((r) => r.json() as Promise<ApiResponse>)
      .then((json) => {
        if (cancelled) return;
        if (json.success && json.data) setAssessments(json.data);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function formatDate(ts: number) {
    return new Date(ts * 1000).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-sm">
            EU
          </div>
          <span className="font-semibold text-lg">EUAICheck</span>
        </div>
        <Link href="/">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
            ← New Assessment
          </Button>
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Assessment History</h1>
          {!loading && (
            <Badge variant="secondary" className="text-xs">
              {assessments.length} total
            </Badge>
          )}
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full bg-slate-800" />
            ))}
          </div>
        ) : assessments.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-slate-500">No assessments yet.</p>
            <Link href="/">
              <Button className="mt-4 bg-blue-600 hover:bg-blue-500">Run First Assessment</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {assessments.map((a) => {
              const config = RISK_CONFIG[a.riskLevel];
              const checklist = JSON.parse(a.checklistJson) as ChecklistItem[];

              return (
                <Card key={a.id} className="bg-slate-800/50 border-slate-700">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-white text-base flex items-center gap-2 flex-wrap">
                          {a.systemName}
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${config.color}`}>
                            {config.label}
                          </span>
                        </CardTitle>
                        <p className="text-slate-400 text-xs mt-1">{a.sector} · {a.purpose}</p>
                        <p className="text-slate-600 text-xs mt-1">{formatDate(a.createdAt)}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setExpanded(expanded === a.id ? null : a.id)}
                        className="text-slate-400 hover:text-white text-xs h-7 px-2 shrink-0"
                      >
                        {expanded === a.id ? "Collapse" : "Expand"}
                      </Button>
                    </div>
                  </CardHeader>
                  {expanded === a.id && (
                    <CardContent className="pt-0 space-y-4">
                      <div className="border-t border-slate-700 pt-4">
                        <p className={`text-xs font-semibold mb-1 ${config.text}`}>Risk Rationale</p>
                        <p className="text-slate-300 text-sm leading-relaxed">{a.riskRationale}</p>
                      </div>
                      <div>
                        <p className={`text-xs font-semibold mb-2 ${config.text}`}>Compliance Checklist ({checklist.length} items)</p>
                        <div className="space-y-2">
                          {checklist.map((item, i) => (
                            <div key={i} className="flex gap-2">
                              <div className="mt-0.5 w-4 h-4 shrink-0 rounded border border-slate-600" />
                              <div>
                                <p className="text-xs text-slate-400">{item.category}</p>
                                <p className="text-slate-300 text-sm">{item.requirement}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className={`text-xs font-semibold mb-1 ${config.text}`}>Recommendations</p>
                        <p className="text-slate-300 text-sm leading-relaxed">{a.recommendations}</p>
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
