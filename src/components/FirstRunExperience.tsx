import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ShieldCheck,
  Zap,
  Archive,
  Settings,
  ArrowRight,
  X,
  Keyboard,
  Terminal,
  Cpu,
  Network,
} from "lucide-react";

interface Props {
  onComplete: () => void;
}

export const FirstRunExperience: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const slides = [
    {
      title: "Contextual Intelligence & Streaming",
      subtitle: "Dynamic UI & Pipeline Optimization",
      desc: "The Add-in adapts to your Outlook context. When reading emails, it detects Opportunities and streams large attachments via a new 3-Phase Pipeline (avoiding memory limits with HAPI zip fallbacks). In Calendar view, tasks without an active Focus queue natively in Outlook (via Due Dates) without throwing errors.",
      icon: (
        <ShieldCheck size={48} className="text-indigo-400" strokeWidth={1.5} />
      ),
      color: "border-indigo-500/30 bg-indigo-500/10",
      bgPattern:
        "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-900 to-slate-900",
    },
    {
      title: "Lazarus Handoff",
      subtitle: "ADO Bridge Configuration",
      desc: "Seamlessly bridge your email and calendar to Azure DevOps. Configure architecture, stack, and constraints directly from Outlook, and initialize new Epics and Repositories with a single click.",
      icon: <Zap size={48} className="text-amber-400" strokeWidth={1.5} />,
      color: "border-amber-500/30 bg-amber-500/10",
      bgPattern:
        "bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-900/20 via-slate-900 to-slate-900",
    },
    {
      title: "Command Center",
      subtitle: "RAG & Prompt Orchestration",
      desc: "Manage your time-mapped Foci categories, ingest new RAG materials via drag-and-drop, and use the Prompt Orchestrator to craft optimized instructions for GitHub Copilot based on specific roles.",
      icon: <Cpu size={48} className="text-blue-400" strokeWidth={1.5} />,
      color: "border-blue-500/30 bg-blue-500/10",
      bgPattern:
        "bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900",
    },
    {
      title: "Preferences",
      subtitle: "Add-in Settings",
      desc: "Customize your experience by toggling Auto-detect for Job Opportunities and enabling or disabling automatic task synchronization with Azure DevOps.",
      icon: (
        <Settings size={48} className="text-emerald-400" strokeWidth={1.5} />
      ),
      color: "border-emerald-500/30 bg-emerald-500/10",
      bgPattern:
        "bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-emerald-900/20 via-slate-900 to-slate-900",
    },
  ];

  const handleNext = useCallback(() => {
    if (step < slides.length - 1) setStep((prev) => prev + 1);
    else onComplete();
  }, [step, slides.length, onComplete]);

  const handlePrev = useCallback(() => {
    if (step > 0) setStep((prev) => prev - 1);
  }, [step]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "Escape") onComplete();
      if (e.key === "Enter") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onComplete]);

  // Focus Management
  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fre-title"
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 animate-in fade-in duration-300"
    >
      <div
        ref={containerRef}
        tabIndex={-1}
        className="bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col md:flex-row relative outline-none ring-1 ring-white/10"
      >
        {/* Close Button */}
        <button
          onClick={onComplete}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white rounded-full hover:bg-slate-800 transition-colors z-20"
          aria-label="Close Tour"
        >
          <X size={20} />
        </button>

        {/* Left Panel (Visual) */}
        <div
          className={`md:w-5/12 p-8 flex items-center justify-center relative overflow-hidden transition-all duration-500 ${slides[step].bgPattern}`}
        >
          {/* Animated Grid Background */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(#475569 1px, transparent 1px), linear-gradient(to right, #475569 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          ></div>

          <div
            className={`relative z-10 p-8 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl transform transition-all duration-500 scale-100 hover:scale-105 ${slides[step].color}`}
          >
            {slides[step].icon}
          </div>
        </div>

        {/* Right Panel (Content) */}
        <div className="md:w-7/12 p-8 md:p-10 flex flex-col bg-slate-900">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-slate-800 text-slate-400 border border-slate-700 shadow-sm">
                Phase {step + 1} of {slides.length}
              </span>
              <span className="text-[10px] font-mono text-indigo-400 flex items-center gap-1 opacity-70">
                <Terminal size={10} /> v13.7.16-AGENT
              </span>
            </div>

            <h2
              id="fre-title"
              className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight font-sans"
            >
              {slides[step].title}
            </h2>
            <p className="text-sm font-bold text-indigo-400 uppercase tracking-wide mb-6 flex items-center gap-2">
              <Network size={14} />
              {slides[step].subtitle}
            </p>

            <p className="text-slate-400 text-sm md:text-base leading-relaxed border-l-2 border-slate-800 pl-4">
              {slides[step].desc}
            </p>
          </div>

          {/* Navigation Footer */}
          <div className="mt-10 pt-6 border-t border-slate-800 flex items-center justify-between">
            <div className="hidden sm:flex flex-col gap-1">
              <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
                <span className="flex items-center gap-1">
                  <Keyboard size={12} /> Arrows to Navigate
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-600 font-mono">
                <span className="flex items-center gap-1">
                  <span className="border border-slate-700 rounded px-1 bg-slate-800">
                    ESC
                  </span>{" "}
                  to Skip
                </span>
              </div>
            </div>

            <div className="flex gap-3 ml-auto">
              {step > 0 && (
                <button
                  onClick={handlePrev}
                  className="px-5 py-2.5 text-xs font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-wider hover:bg-slate-800 rounded-xl"
                >
                  Back
                </button>
              )}
              <button
                onClick={handleNext}
                className="group px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20 focus:ring-2 focus:ring-indigo-400 focus:outline-none focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                {step === slides.length - 1 ? "Initialize System" : "Next Step"}
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
