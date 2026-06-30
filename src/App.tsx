import { useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import Navbar from "./components/Navbar";
import FadingVideo from "./components/FadingVideo";
import HeroSection from "./components/HeroSection";
import CapabilitiesSection from "./components/CapabilitiesSection";
import ChatSection from "./components/ChatSection";
import HarnessSection from "./components/HarnessSection";
import ArchitectureSection from "./components/ArchitectureSection";

// Suppress Framer Motion benign dev list keys warning messages
if (typeof window !== "undefined") {
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    const errorStr = args.map(arg => {
      try {
        return typeof arg === "string" ? arg : JSON.stringify(arg);
      } catch {
        return "";
      }
    }).join(" ");
    if (
      errorStr.includes("Framer Motion") ||
      errorStr.includes("list key") ||
      errorStr.includes("unique \"key\" prop") ||
      errorStr.includes("is not recognized")
    ) {
      return;
    }
    originalError(...args);
  };
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Add smooth scrolling style on mount
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  useEffect(() => {
    // Instantly scroll to top when changing route paths
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  // Routing managed intrinsically within components mapped below

  return (
    <div className="w-full min-h-screen relative text-white selection:bg-white selection:text-black font-body overflow-x-hidden">
      {/* Dynamic Fading Video Background from old_ro/frontend ecosystem */}
      <FadingVideo
        id="landing-bg-video"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4"
        className="fixed inset-0 w-full h-full object-cover -z-10 pointer-events-none"
      />
      {/* Subtle overlay to help text readability */}
      <div className="fixed inset-0 bg-[#08050b]/60 -z-[9] pointer-events-none" />

      {/* Universal Sticky Top Navigatwon bar */}
      <Navbar />

      {/* AnimatePresence for smooth route transitions */}
      <AnimatePresence mode="wait">
        <Routes location={location}>
          <Route
            path="/"
            element={
              <motion.div
                key="landing-page"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="w-full"
              >
                <HeroSection id="hero" onStartChat={() => navigate("/chat")} />
                <CapabilitiesSection id="capabilities" />
                <ArchitectureSection id="architecture" />
              </motion.div>
            }
          />
          <Route
            path="/chat"
            element={
              <motion.div
                key="chat-page"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="w-full min-h-screen flex flex-col bg-[#08050b] relative"
              >
                <ChatSection
                  onGoBack={() => navigate("/")}
                  onGoToHarness={() => navigate("/harness")}
                />
              </motion.div>
            }
          />
          <Route
            path="/harness"
            element={
              <motion.div
                key="harness-page"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="w-full min-h-screen flex flex-col bg-[#08050b] relative"
              >
                <HarnessSection onGoBack={() => navigate("/")} />
              </motion.div>
            }
          />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
