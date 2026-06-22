"use client";

import React, { useState, useEffect } from "react";
import {
  Moon,
  BookOpen,
  Tv,
  Dumbbell,
  Wallet,
  Droplet,
  Brain,
  CheckCircle2,
  Circle,
  Zap,
  RotateCcw,
  TrendingUp,
  HeartPulse,
  Briefcase,
  Sparkles,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";

// ─────────────────────────────────────────────────────────
// generateAIInsights(inputs)
// Mock prediction logic — isolated so it can be swapped for
// a real LLM / API call later without touching any UI code.
// Input: { sleep, study, screenTime, exercise, spending, water }
// Output: { globalScore, assessment, categories: [...], radarData, barData }
// ─────────────────────────────────────────────────────────
function generateAIInsights(inputs) {
  const { sleep, study, screenTime, exercise, spending, water } = inputs;

  const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

  // Each category score is derived from a blend of relevant inputs,
  // modeled around healthy "optimal" ranges rather than linear scales.
  const sleepScore = clamp(100 - Math.abs(sleep - 8) * 12);
  const studyScore = clamp(study <= 6 ? (study / 6) * 100 : 100 - (study - 6) * 7);
  const screenScore = clamp(100 - Math.max(0, screenTime - 2) * 10);
  const exerciseScore = clamp(exercise >= 45 ? 100 - Math.max(0, exercise - 45) * 0.15 : (exercise / 45) * 100);
  const spendingScore = clamp(spending <= 50 ? 100 - spending * 0.3 : 85 - (spending - 50) * 1.4);
  const waterScore = clamp(100 - Math.abs(water - 8) * 9);

  const categories = [
    {
      key: "health",
      label: "Health & Energy",
      icon: "HeartPulse",
      score: Math.round((sleepScore + waterScore) / 2),
      drivers: [sleep, water],
    },
    {
      key: "career",
      label: "Career & Growth",
      icon: "Briefcase",
      score: Math.round(studyScore),
      drivers: [study],
    },
    {
      key: "mental",
      label: "Mental Wellness",
      icon: "Brain",
      score: Math.round((sleepScore + screenScore) / 2),
      drivers: [sleep, screenTime],
    },
    {
      key: "fitness",
      label: "Physical Fitness",
      icon: "Dumbbell",
      score: Math.round(exerciseScore),
      drivers: [exercise],
    },
    {
      key: "financial",
      label: "Financial Health",
      icon: "Wallet",
      score: Math.round(spendingScore),
      drivers: [spending],
    },
    {
      key: "hydration",
      label: "Hydration & Wellness",
      icon: "Droplet",
      score: Math.round(waterScore),
      drivers: [water],
    },
  ];

  const INSIGHTS = {
    health: {
      high: "Sleep and hydration are well balanced, sustaining steady energy through the day.",
      low: "Inconsistent sleep and hydration are likely driving midday energy crashes.",
    },
    career: {
      high: "Your study consistency compounds into strong long-term skill growth.",
      low: "Low or erratic focus time is slowing skill compounding — short daily blocks would help more than long rare ones.",
    },
    mental: {
      high: "Sleep quality and screen discipline are protecting your cognitive bandwidth.",
      low: "High screen exposure paired with short sleep is raising your cognitive load.",
    },
    fitness: {
      high: "Daily movement is in a strong range, supporting long-term physical resilience.",
      low: "Activity is below the threshold where physical gains start to compound.",
    },
    financial: {
      high: "Spending sits comfortably under your income ceiling, building future flexibility.",
      low: "Spending is approaching or exceeding your income line — small leaks compound fast.",
    },
    hydration: {
      high: "Water intake is well-calibrated, supporting focus and recovery.",
      low: "Hydration is off-target enough to quietly affect concentration and mood.",
    },
  };

  const finalCategories = categories.map((c) => {
    const score = clamp(c.score, 5, 98);
    const risk = score >= 70 ? "Healthy" : "Moderate Risk";
    const insight = score >= 70 ? INSIGHTS[c.key].high : INSIGHTS[c.key].low;
    return { ...c, score, risk, insight };
  });

  const globalScore = Math.round(
    finalCategories.reduce((sum, c) => sum + c.score, 0) / finalCategories.length
  );

  const assessment =
    globalScore >= 75
      ? "Optimal Trajectory"
      : globalScore >= 50
      ? "Stable, Adjustable Trajectory"
      : "High-Drift Trajectory";

  const radarData = finalCategories.map((c) => ({
    category: c.label.split(" ")[0],
    "Your Score": c.score,
    "Optimal Score": 85,
  }));

  const barData = finalCategories
    .map((c) => ({ name: c.label, score: c.score }))
    .sort((a, b) => b.score - a.score);

  return { globalScore, assessment, categories: finalCategories, radarData, barData };
}

// ─────────────────────────────────────────────────────────
// Static config
// ─────────────────────────────────────────────────────────
const SLIDER_CONFIG = [
  { key: "sleep", label: "Sleep", icon: Moon, min: 0, max: 16, step: 0.5, unit: "hrs / night", default: 7 },
  { key: "study", label: "Study / Learning", icon: BookOpen, min: 0, max: 16, step: 0.5, unit: "hrs / day", default: 3 },
  { key: "screenTime", label: "Screen Time", icon: Tv, min: 0, max: 16, step: 0.5, unit: "hrs / day", default: 6 },
  { key: "exercise", label: "Exercise", icon: Dumbbell, min: 0, max: 180, step: 5, unit: "min / day", default: 20 },
  { key: "spending", label: "Spending", icon: Wallet, min: 0, max: 100, step: 1, unit: "% of income", default: 55 },
  { key: "water", label: "Water Intake", icon: Droplet, min: 0, max: 15, step: 1, unit: "glasses / day", default: 6 },
];

const CATEGORY_ICONS = { HeartPulse, Briefcase, Brain, Dumbbell, Wallet, Droplet };

const LOADING_STEPS = [
  "Initializing neural analysis engine...",
  "Processing habit pattern data...",
  "Running predictive simulation model...",
  "Generating 12-month trajectory forecast...",
  "Computing risk assessment scores...",
  "Formulating personalized AI recommendations...",
];

const DEFAULT_INPUTS = SLIDER_CONFIG.reduce((acc, s) => {
  acc[s.key] = s.default;
  return acc;
}, {});

// ─────────────────────────────────────────────────────────
// Circular score ring
// ─────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 75 ? "#22d3ee" : score >= 50 ? "#facc15" : "#fb7185";

  return (
    <div className="relative w-52 h-52 shrink-0">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <circle cx="100" cy="100" r={radius} fill="none" stroke="#1e293b" strokeWidth="14" />
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease",
            filter: `drop-shadow(0 0 10px ${color}99)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-6xl font-bold text-white tabular-nums tracking-tight">{score}</span>
        <span className="text-xs text-slate-400 mt-1 tracking-widest uppercase">/ 100</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Slider card (INPUT state)
// ─────────────────────────────────────────────────────────
function SliderCard({ config, value, onChange }) {
  const Icon = config.icon;
  const pct = ((value - config.min) / (config.max - config.min)) * 100;

  return (
    <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 backdrop-blur-sm hover:border-cyan-500/40 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Icon className="w-4.5 h-4.5 text-cyan-400" strokeWidth={2} />
          </div>
          <span className="text-sm font-medium text-slate-200">{config.label}</span>
        </div>
      </div>

      <div className="flex items-baseline gap-1.5 mb-4">
        <span className="text-3xl font-bold text-white tabular-nums">{value}</span>
        <span className="text-xs text-slate-500">{config.unit}</span>
      </div>

      <input
        type="range"
        min={config.min}
        max={config.max}
        step={config.step}
        value={value}
        onChange={(e) => onChange(config.key, parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer slider-glow"
        style={{
          background: `linear-gradient(to right, #22d3ee 0%, #22d3ee ${pct}%, #334155 ${pct}%, #334155 100%)`,
        }}
        aria-label={`${config.label}: ${value} ${config.unit}`}
      />
      <div className="flex justify-between mt-1.5 text-[10px] text-slate-600 tabular-nums">
        <span>{config.min}</span>
        <span>{config.max}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Result category card (RESULTS state)
// ─────────────────────────────────────────────────────────
function CategoryResultCard({ category }) {
  const Icon = CATEGORY_ICONS[category.icon];
  const isHealthy = category.risk === "Healthy";
  const badgeColor = isHealthy
    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
    : "bg-amber-500/10 text-amber-400 border-amber-500/30";
  const scoreColor = isHealthy ? "text-emerald-400" : "text-amber-400";

  return (
    <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 backdrop-blur-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-slate-700/50 flex items-center justify-center">
            <Icon className="w-4.5 h-4.5 text-cyan-400" strokeWidth={2} />
          </div>
          <span className="text-sm font-medium text-slate-200">{category.label}</span>
        </div>
      </div>

      <div className="flex items-end justify-between mb-3">
        <span className={`text-4xl font-bold tabular-nums ${scoreColor}`}>{category.score}</span>
        <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${badgeColor}`}>
          {category.risk}
        </span>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">{category.insight}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Main App
// ─────────────────────────────────────────────────────────
export default function FutureScopeAI() {
  const [phase, setPhase] = useState("INPUT"); // INPUT | LOADING | RESULTS
  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [results, setResults] = useState(null);

  function handleSliderChange(key, value) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  function handleRunPrediction() {
    setCompletedSteps(0);
    setPhase("LOADING");
  }

  function handleRerun() {
    setPhase("INPUT");
    setResults(null);
    setCompletedSteps(0);
  }

  // Sequential checklist reveal during LOADING
  useEffect(() => {
    if (phase !== "LOADING") return;

    if (completedSteps < LOADING_STEPS.length) {
      const timer = setTimeout(() => {
        setCompletedSteps((prev) => prev + 1);
      }, 600);
      return () => clearTimeout(timer);
    } else {
      const finishTimer = setTimeout(() => {
        setResults(generateAIInsights(inputs));
        setPhase("RESULTS");
      }, 500);
      return () => clearTimeout(finishTimer);
    }
  }, [phase, completedSteps, inputs]);

  return (
    <div className="min-h-screen bg-slate-900 text-white relative overflow-x-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <style>{`
        .slider-glow::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #22d3ee;
          cursor: pointer;
          box-shadow: 0 0 0 4px rgba(34,211,238,0.25), 0 0 12px rgba(34,211,238,0.6);
          transition: transform 0.15s ease;
        }
        .slider-glow::-webkit-slider-thumb:hover { transform: scale(1.15); }
        .slider-glow::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #22d3ee;
          border: none;
          cursor: pointer;
          box-shadow: 0 0 0 4px rgba(34,211,238,0.25), 0 0 12px rgba(34,211,238,0.6);
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-slide-in { animation: fadeSlideIn 0.4s ease forwards; }
        @media (prefers-reduced-motion: reduce) {
          .fade-slide-in { animation: none; }
        }
      `}</style>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* ── Header ── */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/5 text-xs text-cyan-400 mb-5">
            <Brain className="w-3.5 h-3.5" />
            FutureScope AI · Neural Predictive Intelligence
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4">
            Your{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              AI-Powered
            </span>{" "}
            Future Predictor
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
            The AI analyzes your daily habits — sleep, focus, movement, and spending —
            to forecast where they lead over the next 12 months.
          </p>
        </div>

        {/* ── INPUT STATE ── */}
        {phase === "INPUT" && (
          <div className="fade-slide-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {SLIDER_CONFIG.map((config) => (
                <SliderCard
                  key={config.key}
                  config={config}
                  value={inputs[config.key]}
                  onChange={handleSliderChange}
                />
              ))}
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleRunPrediction}
                className="group relative flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-cyan-500 text-slate-900 font-semibold text-sm tracking-wide shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:bg-cyan-400 transition-all duration-300"
              >
                <Zap className="w-4.5 h-4.5" strokeWidth={2.5} />
                RUN AI PREDICTION
              </button>
            </div>
          </div>
        )}

        {/* ── LOADING STATE ── */}
        {phase === "LOADING" && (
          <div className="fade-slide-in max-w-xl mx-auto">
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8 sm:p-10 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-cyan-400 animate-pulse" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Neural Engine Active</p>
                  <p className="text-xs text-slate-500">Simulating your trajectory...</p>
                </div>
              </div>

              <div className="space-y-4 font-mono">
                {LOADING_STEPS.map((step, i) => {
                  const isDone = i < completedSteps;
                  const isActive = i === completedSteps;
                  return (
                    <div
                      key={step}
                      className={`flex items-center gap-3 text-sm transition-opacity duration-300 ${
                        isDone || isActive ? "opacity-100" : "opacity-30"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-cyan-400 animate-pulse" : "text-slate-600"
                          }`}
                        />
                      )}
                      <span className={isDone ? "text-slate-300" : isActive ? "text-cyan-300" : "text-slate-600"}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500 ease-out"
                  style={{ width: `${(completedSteps / LOADING_STEPS.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── RESULTS STATE ── */}
        {phase === "RESULTS" && results && (
          <div className="fade-slide-in space-y-6">
            {/* Global score header */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 sm:p-8 backdrop-blur-sm flex flex-col sm:flex-row items-center gap-8">
              <ScoreRing score={results.globalScore} />
              <div className="flex-1 text-center sm:text-left">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Global AI Score</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                  AI Assessment:{" "}
                  <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                    {results.assessment}
                  </span>
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                  Based on a 12-month forward simulation of your current sleep, focus, activity,
                  spending, and hydration patterns across six core life domains.
                </p>
              </div>
            </div>

            {/* Category grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.categories.map((cat) => (
                <CategoryResultCard key={cat.key} category={cat} />
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Radar chart */}
              <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">Neural Balance Radar</h3>
                </div>
                <p className="text-xs text-slate-500 mb-4">Your score vs. optimal trajectory</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={results.radarData} outerRadius="75%">
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar
                        name="Optimal Score"
                        dataKey="Optimal Score"
                        stroke="#475569"
                        fill="#475569"
                        fillOpacity={0.15}
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                      />
                      <Radar
                        name="Your Score"
                        dataKey="Your Score"
                        stroke="#22d3ee"
                        fill="#22d3ee"
                        fillOpacity={0.25}
                        strokeWidth={2}
                      />
                      <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                      <Tooltip
                        contentStyle={{
                          background: "#1e293b",
                          border: "1px solid #334155",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        labelStyle={{ color: "#e2e8f0" }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bar chart */}
              <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">Category Intelligence Scores</h3>
                </div>
                <p className="text-xs text-slate-500 mb-4">Green ≥ 70, Yellow &lt; 70</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={results.barData} layout="vertical" margin={{ left: 8, right: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#1e293b",
                          border: "1px solid #334155",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        cursor={{ fill: "rgba(148,163,184,0.06)" }}
                        labelStyle={{ color: "#e2e8f0" }}
                      />
                      <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                        {results.barData.map((entry, i) => (
                          <Cell key={i} fill={entry.score >= 70 ? "#34d399" : "#facc15"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Rerun button */}
            <div className="flex justify-center pt-2">
              <button
                onClick={handleRerun}
                className="flex items-center gap-2.5 px-6 py-3 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:border-cyan-500/50 hover:text-cyan-400 transition-all duration-300"
              >
                <RotateCcw className="w-4 h-4" />
                Rerun Simulation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
