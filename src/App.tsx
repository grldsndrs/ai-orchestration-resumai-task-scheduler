import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from "react-router-dom";

const StandbyScreen = () => (
  <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-900 text-slate-200 font-sans">
    <div className="mb-4 max-w-md rounded-lg bg-slate-800 p-8 shadow-2xl text-center border border-slate-700 mx-4">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center border-2 border-slate-700 shadow-inner">
          <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
      </div>
      <h1 className="mb-3 text-2xl font-bold tracking-tight text-white">Standby Mode</h1>
      <p className="text-sm text-slate-400 leading-relaxed">
        This application operates within the constrained Office.js security sandbox and requires native Outlook Desktop Client context.
      </p>
      <div className="mt-8 pt-6 border-t border-slate-700/50">
        <p className="text-xs text-slate-500">
          Preview deployment disabled for this host (AI Studio | .run.app).
        </p>
      </div>
    </div>
  </div>
);

import {
  ShieldCheck,
  Zap,
  BarChart2,
  Archive,
  Activity,
  MessageSquare,
  Gauge,
  Settings,
  HelpCircle,
  Server,
  Terminal,
  Database,
  Play,
  Briefcase,
  Rocket,
  Target,
  Users,
  FileText
} from "lucide-react";
import { ENGINE_CONSTANTS } from "./engine/constants";
import {
  TestResult,
  ReconciliationEntry,
  ViewMode,
  JobMarketAnalysis,
  SpinResult,
} from "./engine/types";
import { MsaGraphClient } from "./engine/core";
import { AIFeatureMan, QuotaMetrics } from "./services/AIFeatureMan";
import AnalyticsView from "./components/AnalyticsView";
import ChatPanel from "./components/ChatPanel";
import KnowledgeIngestion from "./components/KnowledgeIngestion";
import NexusAddin from "./components/NexusAddin";
import { FirstRunExperience } from "./components/FirstRunExperience";
import { RoutingService } from "./services/RoutingService";
import Distributor from "./services/Distributor";

// New Hierarchical Components
import CommandCenter from "./components/CommandCenter";
import ApplicationHub from "./components/ApplicationHub";
import { Refinery } from "./components/Refinery";
import { ProjectEvolution } from "./components/ProjectEvolution";
import { AdminLayout } from "./components/AdminLayout";
import SurveyWorkspace from "./components/SurveyWorkspace";
import PrintDashboard from "./components/PrintDashboard";
import NetworkingWorkspace from "./components/NetworkingWorkspace";
import CalendarWorkspace from "./components/CalendarWorkspace";
import EmailWorkspace from "./components/EmailWorkspace";
import ManualDelegationPanel from "./components/ManualDelegationPanel";
import { StackDrills } from "./components/StackDrills";
import { CrystalResumeGenerator } from "./components/CrystalResumeGenerator";

const QuotaHUD = () => {
  const [metrics, setMetrics] = useState<QuotaMetrics>({
    rpm: 0,
    tpm: 0,
    rpd: 0,
    totalTokens: 0,
  });
  const [serverStats, setServerStats] = useState<any>(null);
  const [distributorStats, setDistributorStats] = useState<any>(null);

  useEffect(() => {
    const localInterval = setInterval(() => {
      try {
        setMetrics(AIFeatureMan.getQuotaSnapshot());
        setDistributorStats(Distributor.getInstance().getStatus());
      } catch (e) {
        console.error("QuotaHUD error:", e);
      }
    }, 1000);

    const serverInterval = setInterval(async () => {
      try {
        const res = await fetch("/api/health");
        if (res.ok) {
          const data = await res.json();
          if (data.registers) {
            setServerStats(data.registers);
          }
        }
      } catch (e) {
        // Silent fail on network error
      }
    }, 2000);

    return () => {
      clearInterval(localInterval);
      clearInterval(serverInterval);
    };
  }, []);

  const renderDailyBar = (
    label: string,
    current: number,
    max: number,
    color: string,
  ) => {
    const safeMax = max || 1;
    const safeCurrent = current || 0;
    const pct = Math.min((safeCurrent / safeMax) * 100, 100);
    return (
      <div className="flex flex-col items-end min-w-[60px]">
        <div className="flex justify-between w-full text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
          <span>{label}</span>
          <span className={pct > 90 ? "text-red-400" : "text-slate-300"}>
            {safeCurrent}/{safeMax}
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  const renderCircuitBreaker = (route: string, cooldown: number) => {
    const isLocked = cooldown > Date.now();
    if (!isLocked) return null;

    const secondsLeft = Math.ceil((cooldown - Date.now()) / 1000);
    return (
      <div className="flex items-center gap-1 text-[9px] font-bold text-red-400 animate-pulse bg-red-900/20 px-1.5 py-0.5 rounded border border-red-500/30">
        <ShieldCheck size={10} />
        <span>
          {route}: {secondsLeft}s
        </span>
      </div>
    );
  };

  const proTokens = serverStats?.tokenUsage?.A?.total ?? 0;
  const flashTokens = serverStats?.tokenUsage?.B?.total ?? 0;
  const proReq = serverStats?.rpd?.A ?? 0;
  const proLimit = serverStats?.dailyLimits?.A ?? 100;
  const flashReq = serverStats?.rpd?.B ?? 0;
  const flashLimit = serverStats?.dailyLimits?.B ?? 100;
  const githubModelsReq = serverStats?.rpd?.C ?? 0;
  const githubModelsLimit = serverStats?.dailyLimits?.C ?? 2;

  return (
    <div className="flex items-center gap-4 px-2">
      {distributorStats ? (
        <div className="flex items-center gap-2 mr-2">
          <div
            className={`flex flex-col items-center justify-center w-8 h-8 rounded-md border ${
              distributorStats.clockState === "HIGH"
                ? "bg-indigo-500/20 border-indigo-500 text-indigo-300"
                : "bg-slate-800 border-slate-700 text-slate-500"
            }`}
          >
            <Activity
              size={14}
              className={
                distributorStats.clockState === "HIGH" ? "animate-pulse" : ""
              }
            />
            <span className="text-[8px] font-mono font-bold">
              {distributorStats.clockState}
            </span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[9px] text-slate-500 font-bold">INBOX</span>
            <span className="text-xs font-mono text-white">
              {distributorStats.inboxCount}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 mr-2 opacity-50">
          <Activity size={14} className="text-slate-600" />
          <span className="text-[9px] font-bold text-slate-600 uppercase">
            INIT...
          </span>
        </div>
      )}

      <div className="h-6 w-px bg-slate-700 mx-1"></div>

      {serverStats ? (
        <>
          <div className="flex flex-col items-end mr-2">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
              Verified Tokens
            </span>
            <span className="text-xs font-mono font-bold text-white">
              {(proTokens + flashTokens).toLocaleString()}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            {renderCircuitBreaker("PRO", serverStats.cooldownUntil?.A || 0)}
            {renderCircuitBreaker("FLASH", serverStats.cooldownUntil?.B || 0)}
            {renderCircuitBreaker("G.MODELS", serverStats.cooldownUntil?.C || 0)}
          </div>

          <div className="h-6 w-px bg-slate-700 mx-1"></div>
          {renderDailyBar("Pro Req", proReq, proLimit, "bg-indigo-500")}
          {renderDailyBar("Flash Req", flashReq, flashLimit, "bg-amber-500")}
          {renderDailyBar("G.Models", githubModelsReq, githubModelsLimit, "bg-cyan-500")}
          <div className="h-6 w-px bg-slate-700 mx-1"></div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 mr-2 opacity-50">
            <Server size={14} className="text-red-500" />
            <span className="text-[9px] font-bold text-red-400 uppercase">
              OFFLINE
            </span>
          </div>
          <div className="h-6 w-px bg-slate-700 mx-1"></div>
        </>
      )}

      <div className="flex flex-col items-end leading-none">
        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
          RPM
        </span>
        <span
          className={`text-xs font-mono font-bold ${metrics.rpm > 10 ? "text-amber-400" : "text-slate-300"}`}
        >
          {metrics.rpm}
        </span>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  if (window.location.hostname.endsWith('.run.app')) {
    return <StandbyScreen />;
  }

  const location = useLocation();
  const navigate = useNavigate();

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showFRE, setShowFRE] = useState(false);

  const [unitResults, setUnitResults] = useState<TestResult[]>([]);
  const [integrationResults, setIntegrationResults] = useState<TestResult[]>([]);
  const [refineryReport, setRefineryReport] = useState<string | null>(null);

  const [sdkKnowledge, setSdkKnowledge] = useState(() => {
    try {
      return RoutingService.getSdkKnowledge();
    } catch (e) {
      return {
        lastUpdated: new Date().toISOString(),
        analysis: "Error loading SDK state",
        snippet: "",
      };
    }
  });

  const [persistentMarketAnalysis, setPersistentMarketAnalysis] = useState<JobMarketAnalysis | null>(() => {
    try {
      const saved = localStorage.getItem("msa_market_analysis");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [persistentProductionResult, setPersistentProductionResult] = useState<SpinResult | null>(() => {
    try {
      const saved = localStorage.getItem("msa_production_result");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [persistentResurrectionResult, setPersistentResurrectionResult] = useState<any | null>(() => {
    try {
      const saved = localStorage.getItem("msa_resurrection_result");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [persistentJobDescription, setPersistentJobDescription] = useState(() => {
    try {
      return localStorage.getItem("msa_job_desc") || "";
    } catch {
      return "";
    }
  });

  const [pendingDrills, setPendingDrills] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("msa_pending_drills");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeJAM, setActiveJAM] = useState(() => {
    try {
      return localStorage.getItem("msa_active_jam") || "";
    } catch {
      return "";
    }
  });

  const updateJAM = (jam: string) => {
    setActiveJAM(jam);
    localStorage.setItem("msa_active_jam", jam);
  };

  useEffect(() => {
    if (persistentMarketAnalysis) localStorage.setItem("msa_market_analysis", JSON.stringify(persistentMarketAnalysis));
  }, [persistentMarketAnalysis]);

  useEffect(() => {
    if (persistentProductionResult) localStorage.setItem("msa_production_result", JSON.stringify(persistentProductionResult));
  }, [persistentProductionResult]);

  useEffect(() => {
    if (persistentResurrectionResult) localStorage.setItem("msa_resurrection_result", JSON.stringify(persistentResurrectionResult));
  }, [persistentResurrectionResult]);

  useEffect(() => {
    localStorage.setItem("msa_job_desc", persistentJobDescription);
  }, [persistentJobDescription]);

  useEffect(() => {
    localStorage.setItem("msa_pending_drills", JSON.stringify(pendingDrills));
  }, [pendingDrills]);

  useEffect(() => {
    const i = setInterval(() => {
      try {
        setSdkKnowledge(RoutingService.getSdkKnowledge());
      } catch (e) {}
    }, 2000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    try {
      const lastCompletedVersion = localStorage.getItem("msa_fre_version");
      if (lastCompletedVersion !== ENGINE_CONSTANTS.VERSION) {
        setShowFRE(true);
      }
    } catch (e) {
      console.error("FRE check failed", e);
    }
  }, []);

  useEffect(() => {
    const isOutlook = window.location.search.includes("outlook=true");
    const searchParams = new URLSearchParams(window.location.search);
    const customRoute = searchParams.get('route');

    // Only redirect if we are currently at the root path "/"
    if (location.pathname === "/") {
      if (customRoute) {
        navigate(`/${customRoute}`, { replace: true });
      } else if (isOutlook) {
        navigate("/outlook-addin", { replace: true });
      } else {
        navigate("/command-center", { replace: true });
      }
    }
  }, [navigate, location.pathname]);

  const [showSettingsOnLoad, setShowSettingsOnLoad] = useState(false);

  const completeFRE = () => {
    localStorage.setItem("msa_fre_version", ENGINE_CONSTANTS.VERSION);
    setShowFRE(false);
    setShowSettingsOnLoad(true);
  };

  const [graphClient] = useState(() => new MsaGraphClient());
  const [simLogs, setSimLogs] = useState<ReconciliationEntry[]>([]);

  const handleResultsUpdate = (mode: "unit" | "integration", results: TestResult[]) => {
    if (mode === "unit") {
      setUnitResults(results);
    } else {
      setIntegrationResults(results);
    }
  };

  const handleSimLogsUpdate = (newLogs: ReconciliationEntry[]) => {
    if (newLogs.some((l) => l.action === "LOGS_FLUSHED")) {
      setSimLogs([]);
      return;
    }
    setSimLogs((prev) => [...newLogs, ...prev]);
  };

  const NavLink = ({ to, icon: Icon, label, activeClass = "text-white bg-slate-800 border-t-2 border-indigo-500 shadow-[0_-4px_10px_-2px_rgba(99,102,241,0.2)]" }: any) => {
    const isActive = location.pathname.startsWith(to);
    return (
      <Link
        to={to}
        className={`relative flex items-center justify-center gap-2 h-10 px-4 transition-all outline-none rounded-t-lg ${
          isActive ? activeClass : "text-slate-400 hover:text-white hover:bg-slate-800/50"
        }`}
      >
        <Icon size={16} strokeWidth={2} className={isActive ? "text-indigo-400" : "opacity-70"} />
        <span className="text-xs font-bold uppercase tracking-wide">{label}</span>
      </Link>
    );
  };

  // Sync state across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      try {
        if (e.key === 'msa_job_desc') setPersistentJobDescription(e.newValue || '');
        if (e.key === 'msa_market_analysis') setPersistentMarketAnalysis(e.newValue ? JSON.parse(e.newValue) : null);
        if (e.key === 'msa_production_result') setPersistentProductionResult(e.newValue ? JSON.parse(e.newValue) : null);
        if (e.key === 'msa_resurrection_result') setPersistentResurrectionResult(e.newValue ? JSON.parse(e.newValue) : null);
        if (e.key === 'msa_outlook_items') RoutingService.reloadFromStorage();
      } catch (err) {
        console.error("Storage sync failed", err);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Handle external window routing via query parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const route = params.get('route');
    if (route) {
      // Note: window.history.replaceState is restricted in some Office Add-in environments
      navigate(`/${route}`, { replace: true });
    }
  }, [navigate]);

  const hideNavigation = location.pathname === "/outlook-addin" || location.pathname === "/survey-workspace" || location.pathname === "/calendar" || location.pathname === "/email";

  if (location.pathname === "/print-dashboard") {
    return <PrintDashboard />;
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-slate-900 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-200 font-sans overflow-hidden">
      {showFRE && <FirstRunExperience onComplete={completeFRE} />}

      {!hideNavigation && (
        <>
          <header className="flex-shrink-0 flex flex-col bg-slate-900/90 backdrop-blur-md border-b border-slate-700/50 shadow-lg z-30 select-none">
            <div className="flex items-center justify-between px-4 py-2">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-2 ring-emerald-400/50 flex-shrink-0">
                  <ShieldCheck size={18} className="text-white" strokeWidth={1.5} />
                </div>
                <div className="flex flex-col min-w-0">
                  <h1 className="text-sm font-bold text-white leading-none tracking-tight truncate">
                    MSA Control Plane
                  </h1>
                  <span className="text-[10px] text-emerald-400 font-mono mt-0.5 font-bold hidden sm:block">
                    v{ENGINE_CONSTANTS.VERSION}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFRE(true)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                  title="Start Tour"
                >
                  <HelpCircle size={18} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => setIsChatOpen(!isChatOpen)}
                  className={`p-1.5 rounded-md transition-all border outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isChatOpen
                      ? "bg-indigo-600 text-white border-indigo-500"
                      : "bg-transparent text-slate-400 border-transparent hover:text-white hover:bg-slate-700"
                  }`}
                >
                  <MessageSquare size={18} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="w-full overflow-x-auto no-scrollbar bg-slate-800/30 border-t border-slate-700/30 py-1">
              <div className="min-w-max px-2">
                <QuotaHUD />
              </div>
            </div>
          </header>

          <nav className="flex-shrink-0 bg-slate-900 border-b border-slate-800 flex items-center px-2 overflow-x-auto no-scrollbar z-20 h-12 gap-1 shadow-md">
            <NavLink to="/command-center" icon={Target} label="1. Command Center" />
            <NavLink to="/application-hub" icon={Briefcase} label="2. Application Hub" />
            <NavLink to="/validation-matrix" icon={ShieldCheck} label="3. Validation Matrix" />
            <NavLink to="/crystal-resume" icon={FileText} label="4. Crystal Resume" />
            <NavLink to="/stack-drills" icon={Rocket} label="5. Stack Drills" />
            
            <div className="h-6 w-px bg-slate-700 mx-2 flex-shrink-0"></div>
            
            <NavLink to="/knowledge" icon={Database} label="Knowledge" />
            <NavLink to="/networking-workspace" icon={Users} label="Networking" />
            <NavLink to="/admin" icon={Settings} label="Admin" />
          </nav>
        </>
      )}

      <div className="flex-1 relative flex flex-col min-w-0 h-full overflow-hidden">
        <main className="flex-1 overflow-hidden relative flex flex-col min-w-0 h-full">
          <div className="h-full w-full flex flex-col relative">
            <Routes>
              <Route path="/" element={<Navigate to="/command-center" replace />} />
              <Route path="/command-center" element={<CommandCenter />} />
              <Route path="/application-hub" element={
                <ApplicationHub />
              } />
              <Route path="/validation-matrix" element={<Refinery />} />
              <Route path="/stack-drills" element={<StackDrills />} />
              <Route path="/crystal-resume" element={<CrystalResumeGenerator />} />
              <Route path="/project-evolution" element={
                <ProjectEvolution 
                  onAnalysisComplete={setRefineryReport}
                  graphClient={graphClient}
                  onNavigate={(v: any) => navigate(v)}
                  onLog={handleSimLogsUpdate}
                  logs={simLogs}
                  persistentMarketAnalysis={persistentMarketAnalysis}
                  setPersistentMarketAnalysis={setPersistentMarketAnalysis}
                  persistentProductionResult={persistentProductionResult}
                  setPersistentProductionResult={setPersistentProductionResult}
                  persistentResurrectionResult={persistentResurrectionResult}
                  setPersistentResurrectionResult={setPersistentResurrectionResult}
                  persistentJobDescription={persistentJobDescription}
                  setPersistentJobDescription={setPersistentJobDescription}
                  setPendingDrills={setPendingDrills}
                />
              } />
              <Route path="/knowledge" element={<KnowledgeIngestion />} />
              <Route path="/analysis" element={
                <AnalyticsView
                  results={[...unitResults, ...integrationResults]}
                  refineryAnalysis={refineryReport}
                />
              } />
              <Route path="/admin/*" element={
                <AdminLayout 
                  graphClient={graphClient}
                  simLogs={simLogs}
                  handleSimLogsUpdate={handleSimLogsUpdate}
                  handleResultsUpdate={handleResultsUpdate}
                />
              } />
              <Route path="/outlook-addin" element={
                <NexusAddin 
                  onNavigate={(v: any) => navigate(v)} 
                  graphClient={graphClient} 
                  initialTab={new URLSearchParams(window.location.search).get('tab') as any || (showSettingsOnLoad ? 'settings' : 'context')}
                />
              } />
              <Route path="/survey-workspace" element={<SurveyWorkspace />} />
              <Route path="/networking-workspace" element={<NetworkingWorkspace />} />
              <Route path="/calendar" element={<CalendarWorkspace graphClient={graphClient} />} />
              <Route path="/email" element={<EmailWorkspace graphClient={graphClient} />} />
            </Routes>
          </div>
        </main>

        <div className="absolute bottom-2 right-2 text-[8px] font-mono text-slate-600 pointer-events-none">
          BUILD: {ENGINE_CONSTANTS.VERSION}
        </div>

        {isChatOpen && !hideNavigation && (
          <div className="absolute right-0 top-0 bottom-0 w-full sm:w-[400px] border-l border-slate-700 bg-slate-900/95 backdrop-blur-xl z-50 flex flex-col shadow-2xl">
            <ChatPanel
              results={[...unitResults, ...integrationResults]}
              refineryContext={refineryReport}
              simulationLogs={simLogs}
              activeView={location.pathname.replace('/', '') as ViewMode}
              sdkKnowledge={sdkKnowledge}
            />
          </div>
        )}
        
        <ManualDelegationPanel />
      </div>
    </div>
  );
};

export default App;
