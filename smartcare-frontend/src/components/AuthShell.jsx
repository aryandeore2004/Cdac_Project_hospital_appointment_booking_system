import { CalendarCheck, ShieldCheck, Ticket } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

const POINTS = [
  [CalendarCheck, "Book a free slot in seconds"],
  [Ticket, "Follow your live token and wait time"],
  [ShieldCheck, "Secure, role-based access for every user"],
];

// Split-screen frame for Login and Register: brand panel (large screens) + form column.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-black/10" />
        <Logo light className="relative" />
        <div className="relative">
          <h2 className="max-w-lg text-4xl leading-tight font-semibold tracking-tight">
            Care that respects your time.
          </h2>
          <p className="mt-4 max-w-md text-lg text-white/80">
            Book appointments, follow your live queue token and meet your doctor without the
            waiting-room guesswork.
          </p>
          <ul className="mt-8 space-y-3">
            {POINTS.map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-3 text-white/90">
                <span className="grid size-9 place-items-center rounded-lg bg-white/15 ring-1 ring-white/25">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/60">Appointments and live queue for hospitals</p>
      </aside>

      <main className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo className="lg:hidden" />
          <span className="hidden lg:block" />
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{title}</h1>
          <p className="mt-1.5 mb-7 text-sm text-muted">{subtitle}</p>
          {children}
          {footer}
        </div>
      </main>
    </div>
  );
}
