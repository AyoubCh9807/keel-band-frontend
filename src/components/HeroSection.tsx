import { motion } from "motion/react";
import BlurText from "./BlurText";

interface HeroSectionProps {
  id?: string;
  onStartChat?: () => void;
}

export default function HeroSection({ id, onStartChat }: HeroSectionProps) {
  return (
    <section
      id={id || "hero"}
      className="relative w-full min-h-screen overflow-hidden flex flex-col justify-between"
    >

      {/* Hero content (centered container, pt-24 pb-8 px-4 z-10 flex-1 flex flex-col justify-center items-center) */}
      <div
        id="hero-container"
        className="relative z-10 pt-32 pb-12 px-4 flex-1 flex flex-col justify-center items-center text-center max-w-4xl mx-auto w-full"
      >
        {/* Badge: delay 0.4s */}
        <motion.div
          id="hero-badge"
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
          className="flex items-center gap-2 p-1 rounded-full liquid-glass select-none text-white max-w-full overflow-hidden"
        >
          <span
            id="badge-chip"
            className="bg-white text-black px-3.5 py-1 text-xs font-semibold rounded-full uppercase tracking-wider"
          >
            Engine
          </span>
          <span
            id="badge-text"
            className="text-xs md:text-sm text-white/90 pr-4 font-body font-medium truncate"
          >
            Real-time AI Interception & Alignment Layer
          </span>
        </motion.div>

        {/* Headline — BlurText. Splits text by spaces. Word-by-word animation */}
        <div
          id="hero-headline-wrapper"
          className="mt-6 w-full"
        >
          <BlurText
            id="hero-headline"
            text="Stop correcting AI"
            className="text-5xl md:text-7xl lg:text-[7.5rem] font-heading italic text-white leading-[0.85] max-w-3xl mx-auto justify-center tracking-[-4px]"
          />
        </div>

        {/* Subheading: delay 0.8s */}
        <motion.p
          id="hero-subheading"
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.8 }}
          className="mt-6 text-base md:text-lg text-white/90 max-w-xl font-body font-light leading-relaxed px-4"
        >
          A real-time parallel checking layer for Large Language Models. KEEL profiles users and model engines, executes specialist checking agents, and persists verified traces directly into system memory.
        </motion.p>

        {/* CTAs: delay 1.1s */}
        <motion.div
          id="hero-ctas"
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 1.1 }}
          className="flex flex-col sm:flex-row items-center gap-6 mt-8"
        >
          {/* Primary: liquid-glass-strong rounded-full px-5 py-2.5 */}
          <button
            id="hero-cta-primary"
            onClick={onStartChat}
            className="liquid-glass-strong hover:scale-105 active:scale-95 text-white font-medium px-6 py-3 rounded-full flex items-center gap-2 text-sm select-none cursor-pointer transition-all duration-300"
          >
            Launch Harness
            <svg
              id="cta-primary-icon"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M7 17L17 7M7 7h10v10" />
            </svg>
          </button>

          {/* Secondary: bare text link, "View Systems Diagnostic" + Play icon */}
          <a
            id="hero-cta-secondary"
            href="#capabilities"
            className="text-white hover:text-white/80 font-medium text-sm flex items-center gap-2 select-none"
          >
            <span>View Systems Diagnostic</span>
            <div
              id="hero-cta-play-wrap"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg
                id="cta-secondary-icon"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-3.5 h-3.5 text-white"
              >
                <polygon points="6,4 20,12 6,20" />
              </svg>
            </div>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
