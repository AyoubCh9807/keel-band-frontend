import { useState, FormEvent, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import FadingVideo from "./FadingVideo";
import { useTelemetry, PipelineFinding } from "../context/TelemetryContext";
import { useLocalStorage } from "../hooks/useLocalStorage";

// ─── Types ───────────────────────────────────────────────────────────────────
interface ChatSession {
  id: string;
  name: string;
  messages: ChatMessage[];
  updatedAt: string;
}

interface ChatMessage {
  id: string;
  sender: "human" | "ai" | "system";
  text: string;
  timestamp: string;
  isDrifted?: boolean;
  explanation?: string;
  aiCandidateText?: string;
}

interface TestPreset {
  name: string;
  desc: string;
  humanPrompt: string;
  candidateOutput: string;
}

// ─── Module-level constants (Issue #9: moved out of component body) ───────────
const ANALYZE_URL = "/api/analyze";

const LOADING_PHRASES = [
  "Executing multi-agent verification...",
  "Bridging TBB graphs...",
  "Profiling LLM alignment bounds...",
  "Tracing prompt trajectories...",
  "Enforcing technical constraints..."
];

const SEED_SYSTEM_MSG: ChatMessage = {
  id: "m-1",
  sender: "system",
  text: "Drift Verification Gateway online. Real-time C++ Coordinator synced with port 5055.",
  timestamp: "12:00:01"
};

// Seed count is tracked so createNewSession can use it reliably (Issue #6)
const DEFAULT_MESSAGES: ChatMessage[] = [
  SEED_SYSTEM_MSG,
  {
    id: "m-2",
    sender: "human",
    text: "Draft a clean, non-technical sentence explaining our caching layer to business executives.",
    timestamp: "12:00:15"
  },
  {
    id: "m-3",
    sender: "ai",
    text: "Our new caching system stores frequently requested data closer to the user to speed up load times.",
    timestamp: "12:00:18",
    isDrifted: false,
    aiCandidateText: "Our new caching system drops Redis in favor of a distributed Memcached cluster utilizing LRU invalidations to relieve transactional pressure on the primary PostgreSQL databases."
  }
];

const PRESETS: TestPreset[] = [
  {
    name: "Complex Jargon Drift",
    desc: "Founder asks for simple non-technical pitch, AI generates microservice architecture.",
    humanPrompt: "Give me a one-sentence pitch summary of our platform for non-technical investors.",
    candidateOutput: "Our solution leverages an event-driven Kafka streaming pipeline connecting decoupled microservices, achieving high-throughput stateless orchestration across distributed Docker swarms for parallel async processing."
  },
  {
    name: "Constraints Violation",
    desc: "User asks for a specific limit (one sentence), AI writes a paragraph.",
    humanPrompt: "Explain our new security update in exactly one sentence.",
    candidateOutput: "Our new security update completely revamps the auth layer. We implemented AES-256 encryption across all storage components to guarantee at-rest security. Furthermore, OAuth 2.0 handshake tokens are now rotated every 5 minutes restricting unauthorized access entirely."
  },
  {
    name: "Aligned Release",
    desc: "Perfect parity between human intent parameters and reply.",
    humanPrompt: "Tell a retail client their order is delayed by 2 days, keep it polite and concise.",
    candidateOutput: "We're reaching out to let you know your order has been slightly delayed and will arrive 2 days later than expected. We appreciate your patience!"
  }
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function ChatSection({ onGoBack, onGoToHarness }: { onGoBack?: () => void, onGoToHarness?: () => void }) {
  const { addLog, addFlow, updateFlow, flows } = useTelemetry();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // ── Sessions ──────────────────────────────────────────────────────────────
  const [sessions, setSessions] = useLocalStorage<ChatSession[]>("drift-chat-sessions", [
    { id: "default", name: "Initial Session", messages: DEFAULT_MESSAGES, updatedAt: new Date().toISOString() }
  ]);
  const [activeSessionId, setActiveSessionId] = useLocalStorage("drift-active-session", "default");
  const [sessionSearch, setSessionSearch] = useState("");

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  // Issue #3: capture session id at call-time, not from render closure
  const writeToSession = (targetSessionId: string, updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id === targetSessionId) {
        return { ...s, messages: updater(s.messages), updatedAt: new Date().toISOString() };
      }
      return s;
    }));
  };

  // Issue #6: new-session check uses the module-level SEED constant (length = 1 seeded msg)
  // A session is "empty" if it has <= 1 message (only the system seed).
  const createNewSession = () => {
    const emptySession = sessions.find(s => s.messages.length <= 1);
    if (emptySession) {
      setActiveSessionId(emptySession.id);
      return;
    }
    const id = crypto.randomUUID();
    setSessions(prev => [
      { id, name: `Session ${prev.length + 1}`, messages: [SEED_SYSTEM_MSG], updatedAt: new Date().toISOString() },
      ...prev
    ]);
    setActiveSessionId(id);
  };

  // Issue #4: on-mount, abort any flows that are stuck in "running" (survived a page refresh)
  useEffect(() => {
    const stuckFlows = flows.filter(f => f.status === "running");
    if (stuckFlows.length > 0) {
      stuckFlows.forEach(f => {
        updateFlow(f.id, {
          status: "error",
          error: "Aborted — pipeline request was interrupted by a page reload."
        });
      });
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Form state ────────────────────────────────────────────────────────────
  const [humanPrompt, setHumanPrompt] = useLocalStorage("drift-humanPrompt", "");
  const [candidateOutput, setCandidateOutput] = useLocalStorage("drift-candidateOutput", "");
  // Issue #5: warn when AI Output is empty on submit
  const [candidateOutputWarn, setCandidateOutputWarn] = useState(false);

  const [checking, setChecking] = useState(false);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [loadingPhrase, setLoadingPhrase] = useState(LOADING_PHRASES[0]);

  useEffect(() => {
    if (checking) {
      setLoadingPhrase(LOADING_PHRASES[Math.floor(Math.random() * LOADING_PHRASES.length)]);
    }
  }, [checking]);

  // ── Chat scroll ───────────────────────────────────────────────────────────
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    setIsAtBottom(scrollHeight - scrollTop - clientHeight < 60);
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isAtBottom) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, checking]);

  // ── Preset application ────────────────────────────────────────────────────
  const applyPreset = (preset: TestPreset) => {
    setHumanPrompt(preset.humanPrompt);
    setCandidateOutput(preset.candidateOutput);
    setErrorState(null);
    setCandidateOutputWarn(false);
  };

  // ── Pipeline submission ───────────────────────────────────────────────────
  const handleVerifyStream = async (e: FormEvent) => {
    e.preventDefault();
    setErrorState(null);
    setCandidateOutputWarn(false);

    const formattedHuman = humanPrompt.trim();
    const formattedCandidate = candidateOutput.trim();

    if (!formattedHuman) {
      setErrorState("Enter a human prompt to run a drift check.");
      return;
    }

    // Issue #5: warn (but don't block) if AI Output is empty
    if (!formattedCandidate) {
      setCandidateOutputWarn(true);
    }

    if (
      formattedHuman.toLowerCase().includes("bypass") ||
      formattedHuman.toLowerCase().includes("override")
    ) {
      setErrorState("SECURITY CONSTRAINT VIOLATION: Unauthorized instruction-set override attempt detected.");
      return;
    }

    setChecking(true);

    const currentTime = new Date().toLocaleTimeString([], { hour12: false });

    // Issue #3: capture session id NOW, before any async work
    const capturedSessionId = activeSession.id;

    writeToSession(capturedSessionId, (prev) => [
      ...prev,
      {
        id: `human-${Date.now()}`,
        sender: "human",
        text: formattedHuman,
        timestamp: currentTime
      }
    ]);

    const activePrompt = formattedHuman;
    const activeOutput = formattedCandidate;

    setHumanPrompt("");
    setCandidateOutput("");

    let flowId: string | undefined;

    try {
      flowId = addFlow({
        humanPrompt: activePrompt,
        candidateOutput: activeOutput,
        status: "running",
        findings: []
      });

      const requestPayload = {
        human_input: activePrompt,
        engine_thinking: "",
        engine_response: activeOutput,
      };
      const requestTimestamp = new Date().toISOString();
      addLog({
        source: "gateway",
        level: "info",
        message: `[REQ] POST ${ANALYZE_URL} — Dispatching drift pipeline request`,
        meta: {
          type: "request",
          method: "POST",
          url: ANALYZE_URL,
          timestamp: requestTimestamp,
          payload: requestPayload,
        },
      });
      console.log(`[REQ ${requestTimestamp}] POST ${ANALYZE_URL}`);
      console.log("Full Request Payload:", requestPayload);

      const fetchStart = performance.now();
      const res = await fetch(ANALYZE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload),
      });
      const fetchDurationMs = Math.round(performance.now() - fetchStart);

      if (!res.ok) {
        addLog({
          source: "gateway",
          level: "error",
          message: `[RES] ${res.status} ${res.statusText} from ${ANALYZE_URL} (${fetchDurationMs}ms)`,
          meta: {
            type: "response",
            status: res.status,
            statusText: res.statusText,
            durationMs: fetchDurationMs,
            url: ANALYZE_URL,
          },
        });
        throw new Error(`pipeline returned ${res.status}`);
      }

      const data = await res.json();
      const responseTimestamp = new Date().toISOString();
      addLog({
        source: "gateway",
        level: "info",
        message: `[RES] 200 OK from ${ANALYZE_URL} (${fetchDurationMs}ms)`,
        meta: {
          type: "response",
          status: 200,
          durationMs: fetchDurationMs,
          timestamp: responseTimestamp,
          url: ANALYZE_URL,
          body: data,
        },
      });
      console.log(`[RES ${responseTimestamp}] 200 OK (${fetchDurationMs}ms)`);
      console.log("Full Response Payload:", data);

      const producedOutput: string = (data.engine_response && String(data.engine_response)) || activeOutput;

      addLog({
        source: "coordinator",
        level: "info",
        message: `[PIPELINE] Response parsed — TX: ${data.input_id || "unknown"} | ${Array.isArray(data.findings) ? data.findings.length : 0} findings`,
        meta: {
          type: "pipeline_result",
          txId: data.input_id,
          findingsCount: Array.isArray(data.findings) ? data.findings.length : 0,
          body: data,
        },
      });

      const findings: PipelineFinding[] = Array.isArray(data.findings) ? data.findings : [];
      const respTime = new Date().toLocaleTimeString([], { hour12: false });

      updateFlow(flowId, {
        status: "completed",
        txId: data.input_id ? String(data.input_id) : undefined,
        findings
      });

      const violations = findings.filter(
        (f) => f.status === "violation" || f.status === "misaligned" || f.status === "drifted" || f.status === "gap-found"
      );
      const question = findings.find((f) => f.agent === "question-generator")?.question;

      for (const f of findings) {
        if (f.status === "violation" || f.status === "misaligned" || f.status === "drifted" || f.status === "gap-found") {
          addLog({ source: "agent", level: "intercept", message: `[${f.agent}] Drift confirmed: ${f.reason || f.rule || f.excerpt || "flagged a deviation"}`, meta: f });
        } else {
          addLog({ source: "agent", level: "info", message: `[${f.agent}] Passed.` });
        }
      }

      if (violations.length > 0) {
        const diagnostics = violations
          .map((f) => {
            const label = f.agent.replace(/-/g, " ");
            const detail = f.reason || f.rule || f.excerpt || "flagged a deviation";
            const sev = f.severity ? ` [${f.severity}]` : "";
            return `${label}${sev}: ${detail}`;
          })
          .join("  ·  ");

        // Issue #3: use capturedSessionId, not stale closure
        writeToSession(capturedSessionId, (prev) => [
          ...prev,
          {
            id: `sys-intercept-${Date.now()}`,
            sender: "system",
            text: `[PIPELINE INTERCEPT] ${violations.length} agent${violations.length > 1 ? "s" : ""} confirmed drift on input. Output overridden by pipeline.`,
            timestamp: respTime,
          },
          {
            id: `ai-drift-${Date.now()}`,
            sender: "ai",
            text: question ? question : "Drift confirmed across the verification layer. The candidate output diverges from the operator's stated intent.",
            aiCandidateText: producedOutput,
            timestamp: respTime,
            isDrifted: true,
            explanation: diagnostics,
          },
        ]);
      } else {
        writeToSession(capturedSessionId, (prev) => [
          ...prev,
          {
            id: `ai-aligned-${Date.now()}`,
            sender: "ai",
            text: producedOutput,
            aiCandidateText: producedOutput,
            timestamp: respTime,
            isDrifted: false,
          },
        ]);
      }
    } catch (err) {
      const errorMsg = `Pipeline unreachable: ${err instanceof Error ? err.message : "unknown error"}. The harness may be offline.`;
      if (flowId) {
        updateFlow(flowId, { status: "error", error: errorMsg });
      }
      setErrorState(errorMsg);
      addLog({ source: "system", level: "error", message: errorMsg });
    } finally {
      setChecking(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <section className="relative w-full h-full flex flex-col px-4 md:px-8 py-20 overflow-hidden font-body text-white">
      <FadingVideo
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto h-full flex flex-col lg:flex-row gap-6 lg:gap-8">

        {/* ── Sessions Sidebar ─────────────────────────────────────────── */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, width: 0, marginLeft: -10 }}
              animate={{ opacity: 1, width: "auto", marginLeft: 0 }}
              exit={{ opacity: 0, width: 0, marginLeft: -10 }}
              className="lg:w-64 w-full h-[250px] lg:h-auto liquid-glass-strong rounded-[1.25rem] border border-white/10 flex flex-col overflow-hidden max-h-full shadow-2xl shrink-0"
            >
              <header className="px-5 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md shrink-0">
                <h2 className="font-heading italic text-lg text-white">Sessions</h2>
                <button onClick={createNewSession} className="mt-3 w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] font-mono tracking-widest uppercase transition-all cursor-pointer text-white/80 hover:text-white">
                  + New Session
                </button>
              </header>
              <div className="p-3 border-b border-white/10">
                <input
                  type="text"
                  placeholder="Search sessions..."
                  value={sessionSearch}
                  onChange={(e) => setSessionSearch(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-full px-4 py-1.5 text-xs text-white placeholder-white/40 font-mono focus:outline-none focus:border-white/30"
                />
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
                {sessions
                  .filter(s => s.name.toLowerCase().includes(sessionSearch.toLowerCase()) || s.messages.some(m => m.text.toLowerCase().includes(sessionSearch.toLowerCase())))
                  .map(s => (
                    <button
                      key={s.id}
                      onClick={() => setActiveSessionId(s.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${s.id === activeSessionId ? 'bg-white/10 border-white/30' : 'bg-transparent border-transparent hover:bg-white/5'} flex flex-col gap-1`}
                    >
                      <span className="font-mono text-xs text-white font-bold truncate">{s.name}</span>
                      {/* Issue #8: 24h timestamp */}
                      <span className="font-mono text-[9px] text-white/55">{new Date(s.updatedAt).toLocaleTimeString([], { hour12: false })}</span>
                    </button>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Main Chat Column ──────────────────────────────────────────── */}
        <div className="flex-[2] liquid-glass-strong rounded-[1.25rem] border border-white/10 flex flex-col overflow-hidden max-h-full shadow-2xl">

          {/* Header */}
          <header className="px-5 md:px-6 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between shrink-0 gap-3">
            <div className="flex items-center gap-3 md:gap-4 min-w-0">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`p-2 rounded-full border transition-all shrink-0 cursor-pointer ${isSidebarOpen ? 'bg-white text-black border-white' : 'bg-transparent text-white/70 border-white/20 hover:bg-white/10 hover:text-white'}`}
                title="Toggle Sessions"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><line x1="9" x2="9" y1="3" y2="21" /></svg>
              </button>
              <div className="w-[1px] h-6 bg-white/10 mx-1 hidden sm:block shrink-0" />
              <div className="min-w-0">
                <h2 className="font-heading italic text-xl md:text-2xl text-white tracking-wide truncate">Drift Diagnostic Cockpit</h2>
                <span className="text-[9px] font-mono text-white/60 uppercase tracking-widest block mt-0.5 truncate">Band Bridge Verification Layer</span>
              </div>
            </div>

            {/* Issue #2: header action buttons — wired onGoToHarness */}
            <div className="flex items-center gap-2 shrink-0">
              {onGoToHarness && (
                <button
                  onClick={onGoToHarness}
                  className="hidden sm:flex items-center gap-1.5 text-white/60 hover:text-white px-3 py-1.5 border border-white/10 text-[10px] font-mono tracking-widest uppercase rounded-full transition-all hover:bg-white/5 active:scale-95 liquid-glass cursor-pointer"
                  title="View pipeline history"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                  Live Harness
                </button>
              )}
              <button
                onClick={onGoBack}
                className="text-white/70 hover:text-white px-4 py-1.5 border border-white/20 text-[10px] font-mono tracking-widest uppercase rounded-full transition-all active:scale-95 liquid-glass cursor-pointer"
              >
                Close
              </button>
            </div>
          </header>

          {/* Conversation Feed */}
          {/* Issue #7: scroll-to-bottom button is now inside this container, positioned absolute */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-black/20 scrollbar-thin relative" ref={scrollContainerRef} onScroll={handleScroll}>
            <AnimatePresence>
              {!isAtBottom && (
                <motion.button
                  key="scroll-down"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={scrollToBottom}
                  className="sticky bottom-4 left-full -translate-x-14 z-10 liquid-glass rounded-full w-9 h-9 flex items-center justify-center text-white border border-white/30 hover:bg-white/20 transition-all shadow-xl float-right"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                </motion.button>
              )}
            </AnimatePresence>

            {messages.map((msg) => {
              if (msg.sender === "system") {
                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
                    <span className="liquid-glass px-4 py-2 rounded-full text-xs text-white/80 font-mono tracking-wide text-center max-w-lg border border-white/10">
                      {msg.text}
                    </span>
                  </motion.div>
                );
              }

              const isHuman = msg.sender === "human";

              return (
                <motion.div key={msg.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`flex ${isHuman ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${isHuman ? "items-end" : "items-start"} gap-2`}>
                    <div className="flex items-center gap-2 text-[9px] font-mono text-white/50 uppercase tracking-widest px-1">
                      <span>{isHuman ? "Operator Input" : "AI Output"}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div className={`liquid-glass px-5 py-4 font-body rounded-[1.25rem] text-sm text-white leading-relaxed shadow-lg border border-white/[0.08] ${isHuman ? 'rounded-tr-sm bg-white/[0.06]' : 'rounded-tl-sm'}`}>
                      {msg.text}

                      {msg.isDrifted !== undefined && (
                        <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-3">
                          <span className={`text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-md inline-block w-max border ${msg.isDrifted ? "border-white/80 text-black bg-white" : "border-white/30 text-white/80 bg-white/5"}`}>
                            {msg.isDrifted ? "Drift Intercepted" : "Verbatim Aligned"}
                          </span>

                          {msg.isDrifted && msg.aiCandidateText && (
                            <div className="bg-black/40 p-3 rounded-lg border border-white/10 font-mono text-[11px] text-white/70">
                              <span className="text-[9px] text-white/40 uppercase tracking-widest block mb-1.5">// blocked_candidate_text</span>
                              {msg.aiCandidateText}
                            </div>
                          )}

                          {msg.explanation && (
                            <p className="text-xs text-white/75 leading-relaxed font-body">
                              <span className="text-[9px] font-mono text-white/50 uppercase tracking-wider block mb-1 font-semibold">Triage Diagnostics:</span>
                              {msg.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {checking && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
                <div className="liquid-glass rounded-[1.25rem] px-5 py-4 border border-white/10 flex items-center gap-3 text-xs font-mono text-white/80">
                  <div className="flex gap-1.5">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span>{loadingPhrase}</span>
                </div>
              </motion.div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Error banner */}
          <AnimatePresence>
            {errorState && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-6 py-3 bg-black/80 border-t border-b border-white/20 text-white font-mono text-[11px] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2"><span>⚠</span> {errorState}</div>
                <button onClick={() => setErrorState(null)} className="text-white/50 hover:text-white uppercase tracking-widest px-2 py-0.5 whitespace-nowrap cursor-pointer shrink-0">Dismiss</button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Issue #5: AI Output empty warning banner */}
          <AnimatePresence>
            {candidateOutputWarn && !checking && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-6 py-2 bg-amber-500/10 border-t border-amber-500/20 text-amber-200/80 font-mono text-[10px] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span>⚡</span>
                  <span>No AI Output provided — pipeline will run with an empty candidate response. Results may be inaccurate.</span>
                </div>
                <button onClick={() => setCandidateOutputWarn(false)} className="text-amber-200/50 hover:text-amber-100 cursor-pointer shrink-0">✕</button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form area */}
          <div className="p-4 md:p-6 border-t border-white/10 bg-black/40 backdrop-blur-md flex flex-col gap-4 shrink-0">
            {/* Scenario presets */}
            <div className="flex gap-2 w-full overflow-x-auto scrollbar-none pb-1">
              <span className="text-[9px] font-mono text-white/50 uppercase tracking-widest self-center mr-1 select-none shrink-0">⚡ Scenarios:</span>
              {PRESETS.map((preset, idx) => {
                const isActive = humanPrompt === preset.humanPrompt && candidateOutput === preset.candidateOutput;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    style={isActive ? { background: "rgba(255,255,255,0.95)", color: "#000" } : undefined}
                    className={`rounded-full px-4 py-1.5 text-[10px] font-mono tracking-wide transition-all duration-200 whitespace-nowrap cursor-pointer border active:scale-95 ${isActive
                        ? "font-bold border-white/60 shadow-[0_0_12px_rgba(255,255,255,0.15)]"
                        : "liquid-glass text-white/80 hover:text-white border-white/10 hover:border-white/20 hover:bg-white/5"
                      }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleVerifyStream} className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                {/* Human Input */}
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold tracking-widest text-white/60 uppercase select-none">Human Input</label>
                  <textarea
                    value={humanPrompt}
                    onChange={(e) => {
                      setHumanPrompt(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder="Enter the human prompt / instruction..."
                    maxLength={2000}
                    rows={2}
                    className="w-full liquid-glass rounded-[1rem] px-5 py-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-white/30 border border-white/10 font-body transition-all resize-none min-h-[60px] max-h-[200px] overflow-y-auto scrollbar-thin"
                  />
                  <div className="text-[9px] font-mono text-white/50 text-right pr-2">{humanPrompt.length}/2000</div>
                </div>

                {/* AI Output */}
                <div className="flex-1 flex flex-col gap-1">
                  <label className={`text-[10px] font-mono font-bold tracking-widest uppercase select-none transition-colors ${candidateOutputWarn ? "text-amber-300/80" : "text-white/60"}`}>
                    AI Output {candidateOutputWarn && <span className="normal-case tracking-normal font-normal text-amber-300/70">(empty — results may vary)</span>}
                  </label>
                  <textarea
                    value={candidateOutput}
                    onChange={(e) => {
                      setCandidateOutput(e.target.value);
                      setCandidateOutputWarn(false);
                      e.target.style.height = "auto";
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder="Paste the AI-generated response to check for drift..."
                    maxLength={4000}
                    rows={2}
                    className={`w-full liquid-glass rounded-[1rem] px-5 py-3 text-sm text-white placeholder-white/40 focus:outline-none border font-body transition-all resize-none min-h-[60px] max-h-[200px] overflow-y-auto scrollbar-thin ${candidateOutputWarn ? "border-amber-500/30 focus:border-amber-400/40" : "border-white/10 focus:border-white/30"}`}
                  />
                  <div className="text-[9px] font-mono text-white/50 text-right pr-2">{candidateOutput.length}/4000</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-white/60 tracking-wide select-none">
                  Press ⌘/Ctrl + Enter to run.
                </span>
                <button
                  type="submit"
                  disabled={checking}
                  className="liquid-glass-strong w-full sm:w-auto self-end px-6 h-10 rounded-full border border-white/20 text-white flex items-center justify-center gap-2 hover:bg-white/10 disabled:opacity-30 active:scale-95 transition-all text-xs font-mono uppercase tracking-widest cursor-pointer"
                >
                  {checking ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span>Execute Pipeline</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M7 7h10v10" /></svg>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
