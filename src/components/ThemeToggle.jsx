import { useSelector, useDispatch } from "react-redux";
import { setTheme } from "../store/themeSlice";
import { useState } from "react";

const THEMES = [
  {
    id: "dark",
    label: "Dark",
    icon: "🌑",
    desc: "Zinc & Red",
    preview: "linear-gradient(135deg,#09090b,#ef4444)",
  },
  {
    id: "light",
    label: "Light",
    icon: "☀️",
    desc: "Clean White",
    preview: "linear-gradient(135deg,#f8f8f8,#e5202a)",
  },
  {
    id: "neon",
    label: "Neon",
    icon: "⚡",
    desc: "Cyber Navy",
    preview: "linear-gradient(135deg,#04040f,#00f0ff,#ff00c8)",
  },
];

export default function ThemeToggle() {
  const dispatch = useDispatch();
  const current  = useSelector((s) => s.theme.current);
  const [open, setOpen] = useState(false);

  const active = THEMES.find((t) => t.id === current) || THEMES[0];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Panel */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          {/* Theme picker card */}
          <div
            className="absolute bottom-14 right-0 z-50 w-48 rounded-2xl overflow-hidden shadow-2xl"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              boxShadow: "var(--glow), 0 20px 60px rgba(0,0,0,0.5)",
            }}
          >
            <p
              className="px-4 pt-3 pb-2 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Choose theme
            </p>

            {THEMES.map((t) => {
              const isActive = t.id === current;
              return (
                <button
                  key={t.id}
                  onClick={() => { dispatch(setTheme(t.id)); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-150"
                  style={{
                    background:    isActive ? "var(--accent-subtle)" : "transparent",
                    color:         isActive ? "var(--accent)"        : "var(--text-secondary)",
                    borderLeft:    isActive ? "2px solid var(--accent)" : "2px solid transparent",
                  }}
                >
                  {/* Swatch */}
                  <span
                    className="w-6 h-6 rounded-full flex-shrink-0 shadow-sm"
                    style={{ background: t.preview, boxShadow: isActive ? "var(--glow)" : "none" }}
                  />
                  <span className="text-left">
                    <p className="text-xs font-semibold leading-tight" style={{ color: isActive ? "var(--accent)" : "var(--text-primary)" }}>
                      {t.label}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {t.desc}
                    </p>
                  </span>
                  {isActive && (
                    <span className="ml-auto text-xs" style={{ color: "var(--accent)" }}>✓</span>
                  )}
                </button>
              );
            })}

            <div className="h-3" />
          </div>
        </>
      )}

      {/* Trigger button */}
      <button
        onClick={() => setOpen((o) => !o)}
        title={`Theme: ${active.label}`}
        className="w-12 h-12 rounded-full flex items-center justify-center text-lg shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95"
        style={{
          background: active.preview,
          boxShadow: "var(--glow), 0 4px 20px rgba(0,0,0,0.4)",
          border: "2px solid var(--border-hover)",
        }}
      >
        {active.icon}
      </button>
    </div>
  );
}
