import { motion } from "motion/react";

interface CapabilitiesSectionProps {
  id?: string;
}

export default function CapabilitiesSection({ id }: CapabilitiesSectionProps) {
  const cardsData = [
    {
      id: "cap-card-1",
      iconPath: "M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21H5Zm1-4h12l-3.75-5-3 4L9 13l-3 4Z",
      tags: ["A1/A2 Execution", "Trace Persistence", "UUID4 Tokens"],
      title: "Input_ID Tracing",
      body: "Every exchange generates a unique input_id the moment A1 logs it. A2 captures the AI's internal thinking verbatim, persisting the exact context downstream.",
    },
    {
      id: "cap-card-2",
      iconPath: "M4 6.47 5.76 10H20v8H4V6.47M22 4h-4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.89-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4Z",
      tags: ["A3 Classifier", "Score Thresholds", "Signal Routing"],
      title: "Agreement Pathways",
      body: "A3 classifies human inputs with a 0.0-1.0 confidence score. Disagreements trigger the verification net, while agreements silently log positive reinforcement.",
    },
    {
      id: "cap-card-3",
      iconPath: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1Zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7Z",
      tags: ["A13 Logger", "System Memory", "Verified Returns"],
      title: "The Harness",
      body: "Every agent verdict passes through a Verifier layer before logging into the FastAPI Harness. Tracking exactly what violated what, the system gets sharper autonomously.",
    },
  ];

  return (
    <section
      id={id || "capabilities"}
      className="relative w-full min-h-screen overflow-hidden flex flex-col justify-between"
    >

      {/* Content wrapper */}
      <div
        id="cap-content"
        className="relative z-10 px-8 md:px-16 lg:px-20 pt-28 pb-16 flex flex-col min-h-screen max-w-7xl mx-auto w-full"
      >
        {/* Header container */}
        <div id="cap-header" className="mb-auto">
          {/* Kicker: // Capabilities */}
          <motion.div
            id="cap-kicker"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-sm font-body text-white/90 mb-6 uppercase tracking-widest select-none"
          >
            // The Alignment Loop
          </motion.div>

          {/* Heading */}
          <motion.h2
            id="cap-heading"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="font-heading italic text-white text-6xl md:text-7xl lg:text-[6rem] leading-[0.9] tracking-[-3px] select-none"
          >
            Zero wasted
            <br />
            corrections
          </motion.h2>
        </div>

        {/* Three cards container */}
        <div
          id="cap-cards-grid"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full"
        >
          {cardsData.map((card, index) => (
            <motion.div
              key={card.id}
              id={card.id}
              initial={{ filter: "blur(10px)", opacity: 0, y: 40 }}
              whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 + index * 0.15 }}
              className="liquid-glass rounded-[1.25rem] p-6 min-h-[360px] flex flex-col hover:scale-[1.01] hover:shadow-2xl hover:shadow-white/5 transition-all duration-500 group cursor-default border border-white/[0.06] hover:border-white/[0.12]"
            >
              {/* Top row of card */}
              <div id={`${card.id}-top-row`} className="flex items-start justify-between gap-4">
                {/* Left: 44x44 nested liquid-glass square */}
                <div
                  id={`${card.id}-icon-wrap`}
                  className="w-11 h-11 rounded-[0.75rem] liquid-glass flex items-center justify-center shrink-0"
                >
                  <svg
                    id={`${card.id}-svg`}
                    viewBox="0 0 24 24"
                    className="h-6 w-6 text-white group-hover:scale-110 transition-transform duration-300"
                    fill="currentColor"
                  >
                    <path d={card.iconPath} />
                  </svg>
                </div>

                {/* Right: flex flex-wrap justify-end gap-1.5 */}
                <div
                  id={`${card.id}-tags`}
                  className="flex flex-wrap justify-end gap-1.5 max-w-[70%]"
                >
                  {card.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="rounded-full px-2.5 py-0.5 text-[10px] text-white/80 font-body border border-white/10 bg-white/5 whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Middle: spacer */}
              <div className="flex-1" />

              {/* Bottom of card */}
              <div id={`${card.id}-bottom`} className="mt-6">
                <h3
                  id={`${card.id}-title`}
                  className="font-heading italic text-white text-3xl md:text-4xl tracking-[-1px] leading-none"
                >
                  {card.title}
                </h3>
                <p
                  id={`${card.id}-body`}
                  className="mt-3 text-[0.9rem] text-white/80 font-body font-light leading-relaxed max-w-[34ch]"
                >
                  {card.body}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
