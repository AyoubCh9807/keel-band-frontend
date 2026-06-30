import React, { createContext, useContext, ReactNode } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

export interface LogEntry {
    id: string;
    timestamp: string;
    source: "gateway" | "coordinator" | "agent" | "system";
    level: "info" | "warn" | "error" | "intercept";
    message: string;
    meta?: any; // e.g., the PipelineFinding json payload
}

export interface PipelineFinding {
    agent: string;
    status: string;
    reason?: string;
    rule?: string;
    excerpt?: string;
    severity?: string;
    question?: string;
    certainty?: number;
}

export interface ExecutionFlow {
    id: string;
    timestamp: string;
    humanPrompt: string;
    candidateOutput: string;
    txId?: string;
    status: "running" | "completed" | "error";
    findings: PipelineFinding[];
    error?: string;
}

interface TelemetryContextType {
    logs: LogEntry[];
    flows: ExecutionFlow[];
    addLog: (log: Omit<LogEntry, "id" | "timestamp">) => void;
    addFlow: (flow: Omit<ExecutionFlow, "id" | "timestamp">) => string;
    updateFlow: (id: string, updates: Partial<ExecutionFlow>) => void;
    clearLogs: () => void;
}

const TelemetryContext = createContext<TelemetryContextType | undefined>(undefined);

export function TelemetryProvider({ children }: { children: ReactNode }) {
    const [logs, setLogs] = useLocalStorage<LogEntry[]>("drift-telemetry-logs", []);
    const [flows, setFlows] = useLocalStorage<ExecutionFlow[]>("drift-telemetry-flows", []);

    const addLog = (log: Omit<LogEntry, "id" | "timestamp">) => {
        const newLog: LogEntry = {
            ...log,
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
        };
        setLogs((prev) => [...prev, newLog]);

        if (log.level === 'error') console.error(`[${log.source}]`, log.message, log.meta || '');
        else console.log(`[${log.source}]`, log.message, log.meta || '');
    };

    const addFlow = (flow: Omit<ExecutionFlow, "id" | "timestamp">) => {
        const id = crypto.randomUUID();
        const newFlow: ExecutionFlow = {
            ...flow,
            id,
            timestamp: new Date().toISOString(),
        };
        setFlows((prev) => [newFlow, ...prev]);
        return id;
    };

    const updateFlow = (id: string, updates: Partial<ExecutionFlow>) => {
        setFlows((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    };

    const clearLogs = () => {
        setLogs([]);
        setFlows([]);
    };

    return (
        <TelemetryContext.Provider value={{ logs, flows, addLog, addFlow, updateFlow, clearLogs }}>
            {children}
        </TelemetryContext.Provider>
    );
}

export function useTelemetry() {
    const context = useContext(TelemetryContext);
    if (!context) throw new Error("useTelemetry must be used within a TelemetryProvider");
    return context;
}
