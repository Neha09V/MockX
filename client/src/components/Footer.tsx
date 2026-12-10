
import { ArrowUp, Mic } from "lucide-react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[#112422]/8 bg-white/70">
      <div className="max-w-5xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#152725]">
        {/* Brand & Copyright */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#112422] text-teal-300">
            <Mic className="w-3 h-3" />
          </span>
          <span
            className="text-sm font-semibold tracking-tight text-[#112422]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
           
               <span className="text-black">Mock</span>
          <span className="text-[#00a896]">X</span>
        </span>
          <span className="text-teal-700/30"></span>
          
          <span className="text-[#112422]/25"></span>
          <span>© {new Date().getFullYear()} · Voice-First AI Interview Studio</span>
        </div>

        {/* Stack Credit & Back-to-Top */}
        <div className="flex items-center gap-4">
          <span className="text-[11px] text-[#4e6764]/85">
            React · TypeScript · Node.js · Gemini 3.5 Flash
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fafaf6] hover:bg-[#112422] text-[#112422] hover:text-[#fafaf6] border border-[#112422]/12 text-[11px] font-medium transition cursor-pointer"
          >
            <span>Top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
