// Light / dark / system theme, stored in localStorage and applied as a class on <html>.
const KEY = "sc_theme";
const media = () => window.matchMedia("(prefers-color-scheme: dark)");

export const getTheme = () => {
  try {
    return localStorage.getItem(KEY) || "system";
  } catch {
    return "system";
  }
};

export const applyTheme = (theme = getTheme()) => {
  const dark = theme === "dark" || (theme === "system" && media().matches);
  document.documentElement.classList.toggle("dark", dark);
};

export const setTheme = (theme) => {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* ignore */
  }
  applyTheme(theme);
};

// Call once before React renders; also follows OS changes while on "system".
export const initTheme = () => {
  applyTheme();
  media().addEventListener("change", () => getTheme() === "system" && applyTheme());
};
