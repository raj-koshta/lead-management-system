import { defaults, useTheme } from "../data/themeContext";
import { PageHeader } from "../components/ui";

const presets = [["Violet", "#7c6cff", "#14b8a6"], ["Ocean", "#2563eb", "#06b6d4"], ["Sunset", "#f43f5e", "#f59e0b"], ["Forest", "#059669", "#84cc16"], ["Orchid", "#c026d3", "#6366f1"]];

export default function Settings() {
  const { theme, change } = useTheme();
  return (
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <PageHeader title="Theme settings" sub="Saved in this browser." />
      <section className="glass p-4 d-grid gap-4">
        <div><h2 className="h6">Appearance</h2>
          {["light", "dark"].map((m) => <button key={m} className={`btn me-2 text-capitalize ${theme.mode === m ? "btn-glow" : "btn-ghost"}`} onClick={() => change({ mode: m })}>{m}</button>)}
        </div>
        <div><h2 className="h6">Color presets</h2><div className="d-flex flex-wrap gap-3">
          {presets.map(([name, primary, secondary]) => (
            <button key={name} className={`swatch ${theme.primary === primary && theme.secondary === secondary ? "picked" : ""}`} onClick={() => change({ primary, secondary })}>
              <span style={{ background: `linear-gradient(135deg,${primary},${secondary})` }} />{name}
            </button>
          ))}
        </div></div>
        <div className="d-flex flex-wrap gap-4">
          {["primary", "secondary"].map((k) => <label key={k} className="text-capitalize">{k} color<input type="color" className="form-control form-control-color mt-1" value={theme[k]} onChange={(e) => change({ [k]: e.target.value })} /></label>)}
        </div>
        <button className="btn btn-ghost justify-self-start" onClick={() => change(defaults)}>Reset to default</button>
      </section>
    </div>
  );
}
