import {
  Building2,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  Clock,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Stethoscope,
  Ticket,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/cn";

// [label, path, icon, extra paths that should also highlight this item]
const MENU = {
  PATIENT: [
    ["Dashboard", "/patient/dashboard", LayoutDashboard],
    ["Book Appointment", "/patient/book", CalendarPlus, ["/patient/confirmation"]],
    ["My Appointments", "/patient/appointments", CalendarDays],
    ["Queue Status", "/patient/queue", Ticket],
  ],
  DOCTOR: [
    ["Dashboard", "/doctor/dashboard", LayoutDashboard],
    ["My Schedule", "/doctor/schedule", Clock],
    ["Live Queue", "/doctor/queue", ListOrdered, ["/doctor/consultation"]],
  ],
  RECEPTIONIST: [
    ["Dashboard", "/receptionist/dashboard", LayoutDashboard],
    ["Walk-in Patient", "/receptionist/walk-in", UserPlus],
    ["Check-in", "/receptionist/check-in", UserCheck],
    ["Manage Queue", "/receptionist/queue", ClipboardList],
  ],
  ADMIN: [
    ["Dashboard", "/admin/dashboard", LayoutDashboard],
    ["Doctors", "/admin/doctors", Stethoscope],
    ["Departments", "/admin/departments", Building2],
    ["Receptionists", "/admin/receptionists", Users],
  ],
};

const initials = (name = "") =>
  name
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// Shared by the desktop sidebar and the mobile drawer. onNavigate closes the drawer.
export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const items = MENU[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Logo />
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map(([label, path, Icon, extra = []]) => {
          const active = [path, ...extra].some((p) => pathname.startsWith(p));
          return (
            <Link
              key={path}
              to={path}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-1.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-500/20 dark:text-brand-200">
            {initials(user?.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-fg">{user?.name}</span>
            <span className="block text-xs text-muted capitalize">{user?.role?.toLowerCase()}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
        >
          <LogOut className="size-[18px]" aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );
}
