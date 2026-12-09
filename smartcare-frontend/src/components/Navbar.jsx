import { Menu } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

// Sticky top bar. On small screens it shows the logo and a button that opens the drawer.
export default function Navbar({ title, onMenu }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-surface/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-surface/70 sm:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="grid size-10 place-items-center rounded-lg text-fg transition-colors hover:bg-surface-2 lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <Logo className="lg:hidden" />
      <p className="hidden min-w-0 flex-1 truncate text-sm font-medium text-muted lg:block">
        {title}
      </p>
      <div className="ml-auto flex items-center gap-1 lg:ml-0">
        <ThemeToggle />
      </div>
    </header>
  );
}
