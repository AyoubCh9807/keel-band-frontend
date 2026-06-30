import { Link, useLocation } from "react-router-dom";

export default function Navbar({ id }: { id?: string }) {
  const location = useLocation();
  const currentPath = location.pathname;

  const isLanding = currentPath === "/";
  const isChat = currentPath === "/chat";
  const isHarness = currentPath === "/harness";

  const navLinkBase =
    "px-3.5 py-2 text-sm font-medium rounded-full cursor-pointer transition-all duration-300 font-body no-underline outline-none";
  const navLinkActive = "text-white bg-white/15 shadow-[0_0_12px_rgba(255,255,255,0.06)]";
  const navLinkIdle = "text-white/60 hover:text-white hover:bg-white/5";

  return (
    <nav
      id={id || "app-navbar"}
      className="fixed top-4 left-0 right-0 z-50 px-8 lg:px-16 flex items-center justify-between"
    >
      {/* Left: 48x48 liquid-glass circle with italic serif lowercase "k" */}
      <Link
        to="/"
        id="nav-logo"
        className="w-12 h-12 rounded-full liquid-glass flex items-center justify-center text-white text-2xl font-heading italic select-none hover:bg-white/10 active:scale-95 cursor-pointer transition-all duration-300 no-underline"
      >
        k
      </Link>

      {/* Center (desktop only): liquid-glass pill */}
      <div
        id="nav-menu"
        className="hidden md:flex items-center gap-1 px-1.5 py-1.5 rounded-full liquid-glass"
      >
        {/* Landing Page Section Links */}
        <a
          href="/#hero"
          id="nav-link-overview"
          className={`${navLinkBase} ${isLanding ? navLinkActive : navLinkIdle}`}
        >
          Overview
        </a>
        <a
          href="/#capabilities"
          id="nav-link-capabilities"
          className={`${navLinkBase} ${navLinkIdle}`}
        >
          Capabilities
        </a>
        <a
          href="/#architecture"
          id="nav-link-architecture"
          className={`${navLinkBase} ${navLinkIdle}`}
        >
          Architecture
        </a>

        {/* Divider */}
        <div className="w-px h-5 bg-white/10 mx-1" />

        {/* Harness Route Link */}
        <Link
          to="/harness"
          id="nav-link-harness"
          className={`${navLinkBase} ${isHarness ? navLinkActive : navLinkIdle}`}
        >
          Live Telemetry
        </Link>

        {/* Chat Route Link (Deploy KEEL) */}
        <Link
          to="/chat"
          id="nav-btn-deploy"
          className={`${isChat
              ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)]"
              : "bg-white text-black hover:bg-white/90"
            } active:scale-95 px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all duration-300 no-underline ml-1`}
        >
          Deploy KEEL
          <svg
            id="nav-icon-arrow"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <path d="M7 17L17 7M7 7h10v10" />
          </svg>
        </Link>
      </div>

      {/* Right: 48x48 invisible spacer to balance logo */}
      <div
        id="nav-spacer"
        className="w-12 h-12 opacity-0 pointer-events-none"
      />
    </nav>
  );
}
