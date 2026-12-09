import { Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { getTheme, setTheme } from "@/lib/theme";

const ORDER = ["light", "dark", "system"];
const ICONS = { light: Sun, dark: Moon, system: Monitor };
const LABELS = { light: "Light theme", dark: "Dark theme", system: "System theme" };

// Cycles light -> dark -> system.
export default function ThemeToggle() {
  const [theme, setThemeState] = useState(getTheme);
  const Icon = ICONS[theme];

  const next = () => {
    const n = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
    setTheme(n);
    setThemeState(n);
  };

  return (
    <button
      type="button"
      onClick={next}
      title={`${LABELS[theme]} (click to change)`}
      aria-label={`${LABELS[theme]}. Click to change.`}
      className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
