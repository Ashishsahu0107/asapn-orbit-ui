"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const nextTheme = theme === "light" ? "dark" : "light";

  return (
    <button
      className="icon-button"
      type="button"
      onClick={toggleTheme}
      aria-label={mounted ? `Switch to ${nextTheme} mode` : "Toggle theme"}
      title={mounted ? `Switch to ${nextTheme} mode` : "Toggle theme"}
    >
      {mounted ? (
        theme === "light" ? <Moon size={17} /> : <Sun size={17} />
      ) : (
        <Moon size={17} aria-hidden="true" />
      )}
    </button>
  );
}
