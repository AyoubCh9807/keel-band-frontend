import { motion } from "motion/react";

interface ArchitectureSectionProps {
    id?: string;
}

export default function ArchitectureSection({ id }: ArchitectureSectionProps) {
    return (
        <section
            id={id || "architecture"}
            className="relative w-full min-h-screen overflow-hidden flex flex-col justify-center border-t border-white/[0.06]"
        >
            <div className="relative z-10 px-8 md:px-16 lg:px-20 py-24 flex flex-col max-w-7xl mx-auto w-full">

                {/* Header container */}
                <div className="mb-16 md:mb-24 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="text-[10px] font-mono text-white/60 mb-8 uppercase tracking-[0.3em] inline-block py-1.5 px-4 rounded-full border border-white/10 bg-white/5 backdrop-blur-md"
                    >
                        13 Specialist Agents. 1 Coordinator.
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                        className="font-heading italic text-white text-5xl md:text-6xl tracking-[-2px] leading-[1.1] max-w-3xl mx-auto"
                    >
                        Single Responsibility Verification
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                        className="mt-6 text-white/70 font-body text-sm md:text-base max-w-2xl mx-auto leading-relaxed"
                    >
                        Every conversation flows through a rigid pipeline. Each agent does exactly one job. No agent does two. Built entirely on LangGraph and the Band coordination layer, powered by Claude Sonnet 4.6.
                    </motion.p>
                </div>

                {/* Feature Layout Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto w-full">

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="liquid-glass rounded-2xl p-8 border border-white/[0.06] flex flex-col items-start gap-4 hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
                    >
                        <div className="w-10 h-10 liquid-glass rounded-lg flex items-center justify-center text-white/90">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0  0 1 4-10z" /></svg>
                        </div>
                        <h3 className="font-heading italic text-2xl text-white">Role Profilers</h3>
                        <p className="text-white/70 text-sm font-body leading-relaxed">
                            Distinct A3 and A4 agents profile both human and engine identities, rigorously scoping context and conversational boundaries before execution.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="liquid-glass rounded-2xl p-8 border border-white/[0.06] flex flex-col items-start gap-4 hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
                    >
                        <div className="w-10 h-10 liquid-glass rounded-lg flex items-center justify-center text-white/90">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4" /><path d="M14 2v6h6" /><path d="m3 12.5 5 5" /><path d="m8 12.5-5 5" /></svg>
                        </div>
                        <h3 className="font-heading italic text-2xl text-white">The Clarification Loop</h3>
                        <p className="text-white/70 text-sm font-body leading-relaxed">
                            When A5 detects misalignment, A6 synthesizes exactly one clarifying question. The engine iterates securely without hallucination guesses.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="liquid-glass rounded-2xl p-8 border border-white/[0.06] flex flex-col items-start gap-4 hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
                    >
                        <div className="w-10 h-10 liquid-glass rounded-lg flex items-center justify-center text-white/90">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
                        </div>
                        <h3 className="font-heading italic text-2xl text-white">Parallel Net</h3>
                        <p className="text-white/70 text-sm font-body leading-relaxed">
                            Constraints, Antipatterns, Voice, Quality, and Identity agents examine every conversational gap collaboratively in pure distributed parallel.
                        </p>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
