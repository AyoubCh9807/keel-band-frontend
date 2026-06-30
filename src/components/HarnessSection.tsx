import { useState } from "react";
import { useTelemetry } from "../context/TelemetryContext";
import { motion, AnimatePresence } from "motion/react";

export default function HarnessSection({ onGoBack }: { onGoBack?: () => void }) {
    const { flows, clearLogs } = useTelemetry();
    const [searchTerm, setSearchTerm] = useState("");
    const [expandedFlows, setExpandedFlows] = useState<Set<string>>(new Set());

    const toggleExpand = (id: string) => {
        setExpandedFlows(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const filteredFlows = flows.filter(flow => {
        const text = searchTerm.toLowerCase();
        return (
            flow.id.toLowerCase().includes(text) ||
            (flow.txId && flow.txId.toLowerCase().includes(text)) ||
            flow.humanPrompt.toLowerCase().includes(text) ||
            flow.candidateOutput.toLowerCase().includes(text) ||
            flow.status.toLowerCase().includes(text)
        );
    });

    const totalFlows = flows.length;
    const driftedFlows = flows.filter(f => f.findings.some(x =>
        x.status === "violation" || x.status === "misaligned" || x.status === "drifted" || x.status === "gap-found"
    )).length;
    // A flow is only "passed" if it actually completed with findings (meaning it ran the full pipeline)
    // and none of those findings are violations. Flows with empty findings were never sent to the pipeline.
    const passedFlows = flows.filter(f =>
        f.status === "completed" &&
        f.findings.length > 0 &&
        !f.findings.some(x =>
            x.status === "violation" || x.status === "misaligned" || x.status === "drifted" || x.status === "gap-found"
        )
    ).length;

    return (
        <section className="relative w-full min-h-screen flex flex-col px-4 md:px-8 lg:px-16 py-28 overflow-hidden font-body text-white">

            {/* ── Page Header ───────────────────────────────────────── */}
            <div className="w-full max-w-6xl mx-auto mb-10">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="text-[10px] font-mono text-white/70 mb-5 uppercase tracking-[0.3em] inline-flex items-center gap-2"
                >
                    <span className="w-4 h-px bg-white/40 inline-block" />
                    Pipeline Telemetry
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
                    className="font-heading italic text-5xl md:text-6xl lg:text-7xl text-white tracking-[-2px] leading-[0.95] mb-4"
                >
                    Harness Dashboard
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                    className="text-white/70 font-body text-base max-w-xl leading-relaxed"
                >
                    Persistent execution flows, pipeline findings and agent verdicts — logged across every drift check.
                </motion.p>
            </div>

            {/* ── Stats Row ─────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.25 }}
                className="w-full max-w-6xl mx-auto grid grid-cols-3 gap-4 mb-8"
            >
                {[
                    { label: "Total Runs", value: totalFlows, color: "text-white" },
                    { label: "Drifted", value: driftedFlows, color: "text-red-400" },
                    { label: "Passed", value: passedFlows, color: "text-emerald-400" },
                ].map(stat => (
                    <div key={stat.label} className="liquid-glass rounded-2xl border border-white/[0.07] p-5 flex flex-col gap-1">
                        <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">{stat.label}</span>
                        <span className={`text-3xl font-heading italic ${stat.color}`}>{stat.value}</span>
                    </div>
                ))}
            </motion.div>

            {/* ── Search + Controls ─────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
                className="w-full max-w-6xl mx-auto flex items-center gap-3 mb-4"
            >
                <div className="relative flex-1 max-w-sm">
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search by prompt, TxID or status..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="liquid-glass w-full rounded-full pl-10 pr-5 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30 font-body transition-all"
                    />
                </div>
                <button
                    onClick={clearLogs}
                    className="liquid-glass rounded-full px-4 py-2.5 text-[10px] font-mono tracking-widest uppercase border border-white/10 text-white/60 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                    Clear All
                </button>
            </motion.div>

            {/* ── Flows List ────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.35 }}
                className="flex-1 w-full max-w-6xl mx-auto liquid-glass-strong rounded-2xl border border-white/[0.08] flex flex-col overflow-hidden shadow-2xl mb-8"
            >
                {/* Table Header */}
                <div className="px-6 py-3 border-b border-white/[0.07] bg-black/50 flex items-center justify-between shrink-0">
                    <span className="text-[10px] font-mono text-white/60 tracking-[0.25em] uppercase">
                        Global Execution Trace · {filteredFlows.length} {filteredFlows.length === 1 ? "record" : "records"}
                    </span>
                </div>

                {/* Scrollable flows */}
                <div className="flex-1 overflow-y-auto max-h-[540px] divide-y divide-white/[0.05] scrollbar-thin">
                    <AnimatePresence>
                        {filteredFlows.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-24 gap-3 text-white/40"
                            >
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-40">
                                    <path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z" /><path d="M12 12h.01" />
                                </svg>
                                <span className="font-mono text-sm italic">No execution flows found.</span>
                            </motion.div>
                        ) : (
                            filteredFlows.map((flow, flowIdx) => {
                                const isExpanded = expandedFlows.has(flow.id);
                                const hasViolations = flow.findings.some(f =>
                                    f.status === "error" || f.status === "violation" || f.status === "misaligned" || f.status === "drifted" || f.status === "gap-found"
                                );
                                const isDrifted = flow.status === "completed" && hasViolations;
                                const isError = flow.status === "error";
                                const isRunning = flow.status === "running";

                                const statusBadge = isError
                                    ? "text-red-400 bg-red-400/10 border-red-400/20"
                                    : isRunning
                                        ? "text-sky-400 bg-sky-400/10 border-sky-400/20"
                                        : isDrifted
                                            ? "text-red-400 bg-red-400/10 border-red-400/20"
                                            : "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";

                                const statusLabel = isDrifted ? "DRIFTED" : flow.status.toUpperCase();

                                return (
                                    <motion.div
                                        key={flow.id}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.25, delay: flowIdx * 0.03 }}
                                        className="flex flex-col"
                                    >
                                        {/* Row summary */}
                                        <div
                                            className="px-6 py-4 cursor-pointer hover:bg-white/[0.03] transition-colors flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                                            onClick={() => toggleExpand(flow.id)}
                                        >
                                            <div className="flex flex-col gap-2 flex-1 min-w-0">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-md border uppercase tracking-widest shrink-0 ${statusBadge}`}>
                                                        {statusLabel}
                                                    </span>
                                                    <span className="text-white/55 font-mono text-xs shrink-0">
                                                        {new Date(flow.timestamp).toLocaleString([], { dateStyle: "short", timeStyle: "medium" })}
                                                    </span>
                                                    {flow.txId && (
                                                        <span className="text-white/35 font-mono text-[10px] hidden md:inline">
                                                            TX/{flow.txId.substring(0, 10)}…
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-white/85 text-sm truncate max-w-full">
                                                    <span className="text-white/45 font-mono text-[10px] mr-2 uppercase tracking-widest">Prompt</span>
                                                    {flow.humanPrompt}
                                                </p>
                                            </div>

                                            {/* Expand chevron */}
                                            <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${isExpanded ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                                                    <path d="m6 9 6 6 6-6" />
                                                </svg>
                                            </div>
                                        </div>

                                        {/* Expanded detail panel */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="px-6 pb-6 pt-4 bg-black/30 border-t border-white/[0.06] space-y-5">

                                                        {/* Input/Output grid */}
                                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                                            <div className="flex flex-col gap-2">
                                                                <span className="text-[10px] font-mono text-white/55 uppercase tracking-widest">Human Input</span>
                                                                <p className="text-sm text-white/90 bg-white/[0.04] px-4 py-3 rounded-xl font-body leading-relaxed border border-white/[0.08] break-words whitespace-pre-wrap">
                                                                    {flow.humanPrompt}
                                                                </p>
                                                            </div>
                                                            <div className="flex flex-col gap-2">
                                                                <span className="text-[10px] font-mono text-white/55 uppercase tracking-widest">AI Output</span>
                                                                <p className="text-sm text-white/90 bg-white/[0.04] px-4 py-3 rounded-xl font-body leading-relaxed border border-white/[0.08] break-words whitespace-pre-wrap">
                                                                    {flow.candidateOutput || <span className="text-white/30 italic">— not provided —</span>}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {/* TxID + error row */}
                                                        <div className="flex flex-wrap gap-3 items-center">
                                                            {flow.txId && (
                                                                <div className="inline-flex items-center gap-2 text-[11px] font-mono text-white/60 bg-black/40 border border-white/[0.08] px-3 py-1.5 rounded-lg">
                                                                    <span className="text-white/35 uppercase tracking-widest text-[9px]">TxID</span>
                                                                    <span className="text-white/80 select-all">{flow.txId}</span>
                                                                </div>
                                                            )}
                                                            {flow.error && (
                                                                <div className="text-xs font-mono text-red-300 bg-red-900/20 px-3 py-1.5 rounded-lg border border-red-500/20">
                                                                    {flow.error}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Agent findings */}
                                                        {flow.findings && flow.findings.length > 0 && (
                                                            <div className="space-y-3">
                                                                <h4 className="text-[10px] font-mono text-white/55 uppercase tracking-[0.2em]">Agent Pipeline Findings</h4>
                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                    {flow.findings.map((f, idx) => {
                                                                        const isViolation = f.status === "error" || f.status === "violation" || f.status === "misaligned" || f.status === "drifted" || f.status === "gap-found";
                                                                        return (
                                                                            <div
                                                                                key={idx}
                                                                                className={`px-4 py-3 rounded-xl border flex flex-col gap-1.5 ${isViolation
                                                                                    ? 'bg-red-500/[0.05] border-red-500/20'
                                                                                    : 'bg-emerald-500/[0.04] border-emerald-500/[0.12]'
                                                                                    }`}
                                                                            >
                                                                                <div className="flex items-center justify-between gap-2">
                                                                                    <span className={`font-mono text-[10px] uppercase tracking-widest truncate ${isViolation ? 'text-red-400' : 'text-emerald-400'}`}>
                                                                                        {f.agent}
                                                                                    </span>
                                                                                    <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase font-semibold shrink-0 ${isViolation ? 'bg-red-400/10 border-red-400/20 text-red-300' : 'bg-emerald-400/10 border-emerald-400/15 text-emerald-300'}`}>
                                                                                        {f.status}
                                                                                    </span>
                                                                                </div>
                                                                                {f.reason && <p className="text-white/80 text-xs leading-relaxed">{f.reason}</p>}
                                                                                {f.rule && <p className="text-white/60 text-[11px] italic">Rule: {f.rule}</p>}
                                                                                {f.question && <p className="text-amber-200/80 text-xs">"{f.question}"</p>}
                                                                                {f.certainty !== undefined && (
                                                                                    <div className="flex items-center gap-2 mt-0.5">
                                                                                        <span className="text-white/45 text-[9px] font-mono uppercase tracking-wider">Certainty</span>
                                                                                        <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                                                                                            <div
                                                                                                className={`h-full rounded-full ${isViolation ? 'bg-red-400' : 'bg-emerald-400'}`}
                                                                                                style={{ width: `${Math.round(f.certainty * 100)}%` }}
                                                                                            />
                                                                                        </div>
                                                                                        <span className={`text-[10px] font-mono ${isViolation ? 'text-red-400' : 'text-emerald-400'}`}>
                                                                                            {Math.round(f.certainty * 100)}%
                                                                                        </span>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {flow.findings && flow.findings.length === 0 && flow.status === "completed" && (
                                                            <p className="text-white/45 text-xs italic font-mono">No specific findings logged by pipeline.</p>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* ── Footer nav ───────────────────────────────────────── */}
            {onGoBack && (
                <div className="w-full max-w-6xl mx-auto flex justify-center">
                    <button
                        onClick={onGoBack}
                        className="liquid-glass text-white/70 hover:text-white px-8 py-3 border border-white/15 text-xs font-mono tracking-widest uppercase rounded-full transition-all active:scale-95 hover:bg-white/5 cursor-pointer flex items-center gap-2"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m15 18-6-6 6-6" />
                        </svg>
                        Return to Deck
                    </button>
                </div>
            )}
        </section>
    );
}
