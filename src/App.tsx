/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Send, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Target, 
  Award,
  RefreshCw
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface AnalysisResult {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  suggestions: string;
}

export default function App() {
  const [resumeText, setResumeText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeResume = async () => {
    if (!resumeText.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following resume text professionally:\n\n${resumeText}`,
        config: {
          systemInstruction: "You are an expert HR professional and career coach. Provide a detailed, professional analysis of the resume. Be critical but constructive.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { 
                type: Type.NUMBER, 
                description: "A score out of 10 for the overall quality of the resume." 
              },
              summary: { 
                type: Type.STRING, 
                description: "A brief professional summary of the resume's profile." 
              },
              strengths: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "A list of key strengths found in the resume."
              },
              weaknesses: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "A list of areas that need improvement."
              },
              missingSkills: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Key professional skills that seem to be missing based on the profile."
              },
              suggestions: { 
                type: Type.STRING, 
                description: "Detailed, actionable suggestions for improvement in Markdown format." 
              },
            },
            required: ["score", "summary", "strengths", "weaknesses", "missingSkills", "suggestions"],
          },
        },
      });

      const text = response.text;
      if (text) {
        setResult(JSON.parse(text));
      } else {
        throw new Error("Failed to get analysis from AI.");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while analyzing the resume. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setResumeText("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Resume<span className="text-indigo-600">AI</span>
            </h1>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              New Analysis
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
                  Analyze your resume with AI
                </h2>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  Paste your resume text below to get instant professional feedback, 
                  scoring, and actionable improvements.
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume text here (e.g., Experience, Skills, Education...)"
                  className="w-full h-80 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-slate-700 leading-relaxed"
                />
                
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={analyzeResume}
                    disabled={isAnalyzing || !resumeText.trim()}
                    className={`
                      flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white transition-all
                      ${isAnalyzing || !resumeText.trim() 
                        ? 'bg-slate-300 cursor-not-allowed' 
                        : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg active:scale-95'}
                    `}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Analyze Resume
                      </>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p>{error}</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Score Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
                  <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-slate-100"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={364.4}
                        strokeDashoffset={364.4 - (364.4 * result.score) / 10}
                        className="text-indigo-600 transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <span className="absolute text-4xl font-black text-slate-800">
                      {result.score}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Overall Score</h3>
                  <p className="text-sm text-slate-500 mt-1">Out of 10 points</p>
                </div>

                <div className="md:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-600" />
                    Professional Summary
                  </h3>
                  <p className="text-slate-600 leading-relaxed italic">
                    "{result.summary}"
                  </p>
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-emerald-700 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    Key Strengths
                  </h3>
                  <ul className="space-y-3">
                    {result.strengths.map((strength, i) => (
                      <li key={i} className="flex items-start gap-3 text-slate-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-amber-700 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Areas for Improvement
                  </h3>
                  <ul className="space-y-3">
                    {result.weaknesses.map((weakness, i) => (
                      <li key={i} className="flex items-start gap-3 text-slate-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                        {weakness}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-indigo-700 mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Recommended Skills to Add
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.map((skill, i) => (
                    <span 
                      key={i} 
                      className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium border border-indigo-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Detailed Suggestions */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  Actionable Suggestions
                </h3>
                <div className="prose-sm md:prose-base max-w-none">
                  <ReactMarkdown
                    components={{
                      h1: ({ children }) => <h1 className="text-2xl font-bold text-slate-800 mt-6 mb-4">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-xl font-bold text-slate-800 mt-5 mb-3">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-lg font-bold text-slate-800 mt-4 mb-2">{children}</h3>,
                      p: ({ children }) => <p className="text-slate-600 leading-relaxed mb-4">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc list-inside space-y-2 mb-4 text-slate-600">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal list-inside space-y-2 mb-4 text-slate-600">{children}</ol>,
                      li: ({ children }) => <li className="ml-4">{children}</li>,
                      strong: ({ children }) => <strong className="font-bold text-indigo-600">{children}</strong>,
                      blockquote: ({ children }) => <blockquote className="border-l-4 border-indigo-200 pl-4 italic text-slate-500 my-4">{children}</blockquote>,
                    }}
                  >
                    {result.suggestions}
                  </ReactMarkdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 text-center text-slate-400 text-sm">
        <p>© 2026 ResumeAI. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
}
