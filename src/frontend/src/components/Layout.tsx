import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Repeat2,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const navItems = [
  {
    id: "dashboard" as Page,
    label: "Dashboard",
    icon: LayoutDashboard,
    activeGradient: "from-cyan-500/20 to-blue-500/10",
    activeColor: "text-cyan-400",
    activeBorder: "border-l-2 border-cyan-400",
    glowColor: "oklch(0.72 0.22 210 / 0.6)",
    indicatorColor: "bg-cyan-400",
    mobileActiveBg: "oklch(0.75 0.24 195 / 0.12)",
  },
  {
    id: "tasks" as Page,
    label: "Tasks",
    icon: CheckSquare,
    activeGradient: "from-cyan-400/20 to-teal-500/10",
    activeColor: "text-cyan-300",
    activeBorder: "border-l-2 border-cyan-300",
    glowColor: "oklch(0.75 0.24 195 / 0.6)",
    indicatorColor: "bg-cyan-300",
    mobileActiveBg: "oklch(0.75 0.24 195 / 0.12)",
  },
  {
    id: "habits" as Page,
    label: "Habits",
    icon: Repeat2,
    activeGradient: "from-purple-500/20 to-indigo-500/10",
    activeColor: "text-purple-400",
    activeBorder: "border-l-2 border-purple-400",
    glowColor: "oklch(0.68 0.26 280 / 0.6)",
    indicatorColor: "bg-purple-400",
    mobileActiveBg: "oklch(0.68 0.26 280 / 0.12)",
  },
  {
    id: "journal" as Page,
    label: "Journal",
    icon: BookOpen,
    activeGradient: "from-amber-500/20 to-yellow-500/10",
    activeColor: "text-amber-400",
    activeBorder: "border-l-2 border-amber-400",
    glowColor: "oklch(0.78 0.22 65 / 0.6)",
    indicatorColor: "bg-amber-400",
    mobileActiveBg: "oklch(0.78 0.22 65 / 0.12)",
  },
  {
    id: "goals" as Page,
    label: "Goals",
    icon: Target,
    activeGradient: "from-pink-500/20 to-rose-500/10",
    activeColor: "text-pink-400",
    activeBorder: "border-l-2 border-pink-400",
    glowColor: "oklch(0.65 0.28 330 / 0.6)",
    indicatorColor: "bg-pink-400",
    mobileActiveBg: "oklch(0.65 0.28 330 / 0.12)",
  },
];

interface LayoutProps {
  children: ReactNode;
  page: Page;
  onNavigate: (page: Page) => void;
}

function SidebarContent({
  page,
  onNavigate,
  onClose,
}: {
  page: Page;
  onNavigate: (page: Page) => void;
  onClose?: () => void;
}) {
  const { login, clear, identity, isLoggingIn } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-4)}`
    : null;

  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.72 0.22 210 / 0.3), oklch(0.68 0.26 280 / 0.2))",
            boxShadow: "0 0 16px oklch(0.72 0.22 210 / 0.4)",
            border: "1px solid oklch(0.72 0.22 210 / 0.3)",
          }}
        >
          <Sparkles className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <p
            className="font-display font-bold leading-none"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.75 0.24 195), oklch(0.72 0.22 210))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            DayFlow AI
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Life Manager</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <motion.button
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => {
                onNavigate(item.id);
                onClose?.();
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all min-h-[44px] relative overflow-hidden",
                active
                  ? `bg-gradient-to-r ${item.activeGradient} ${item.activeColor} ${item.activeBorder}`
                  : "text-sidebar-foreground/55 hover:text-sidebar-foreground hover:bg-white/5",
              )}
              style={
                active ? { boxShadow: `0 0 12px ${item.glowColor}` } : undefined
              }
            >
              <Icon
                className={cn(
                  "w-4 h-4 flex-shrink-0",
                  active ? item.activeColor : "",
                )}
              />
              {item.label}
              {active && (
                <motion.div
                  layoutId="active-indicator"
                  className={`ml-auto w-2 h-2 rounded-full ${item.indicatorColor}`}
                  style={{ boxShadow: `0 0 8px ${item.glowColor}` }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Auth */}
      <div className="px-3 py-4 border-t border-sidebar-border">
        {identity ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: "oklch(0.72 0.22 210 / 0.2)",
                  border: "1px solid oklch(0.72 0.22 210 / 0.3)",
                }}
              >
                <User className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <span className="text-xs text-muted-foreground font-mono truncate">
                {shortPrincipal}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground min-h-[44px]"
              onClick={() => clear()}
              data-ocid="nav.logout.button"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            className="w-full gap-2 min-h-[44px] font-semibold"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.22 210), oklch(0.68 0.26 280))",
              boxShadow: "0 0 20px oklch(0.72 0.22 210 / 0.4)",
              color: "oklch(0.06 0.02 260)",
            }}
            onClick={() => login()}
            disabled={isLoggingIn}
            data-ocid="nav.login.button"
          >
            <LogIn className="w-4 h-4" />
            {isLoggingIn ? "Connecting..." : "Sign In"}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function Layout({ children, page, onNavigate }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 bg-sidebar border-r border-sidebar-border flex-col">
        <SidebarContent page={page} onNavigate={onNavigate} />
      </aside>

      {/* Mobile top bar */}
      <div
        className="lg:hidden fixed top-0 left-0 right-0 z-40 backdrop-blur-md border-b border-sidebar-border"
        style={{ background: "oklch(0.055 0.02 262 / 0.95)" }}
      >
        <div className="flex items-center gap-3 px-4 py-3 min-h-[56px]">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 text-sidebar-foreground"
                data-ocid="nav.menu.button"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 p-0 border-sidebar-border"
              style={{ background: "oklch(0.055 0.02 262)" }}
              data-ocid="nav.sheet"
            >
              <SidebarContent
                page={page}
                onNavigate={onNavigate}
                onClose={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.72 0.22 210 / 0.3), oklch(0.68 0.26 280 / 0.2))",
                border: "1px solid oklch(0.72 0.22 210 / 0.3)",
              }}
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <span
              className="font-display font-bold text-sm"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.75 0.24 195), oklch(0.72 0.22 210))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              DayFlow AI
            </span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto lg:overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="min-h-full p-4 pt-20 md:p-6 md:pt-20 lg:p-8 lg:pt-8 pb-24 lg:pb-8"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md border-t border-sidebar-border"
        style={{ background: "oklch(0.055 0.02 262 / 0.96)" }}
      >
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-ocid={`nav.bottom.${item.id}.link`}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl transition-all min-w-[56px] min-h-[52px] justify-center relative",
                  active ? item.activeColor : "text-sidebar-foreground/45",
                )}
                style={active ? { background: item.mobileActiveBg } : undefined}
              >
                <Icon
                  className={cn("w-5 h-5", active ? item.activeColor : "")}
                  style={
                    active
                      ? { filter: `drop-shadow(0 0 6px ${item.glowColor})` }
                      : undefined
                  }
                />
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    active ? item.activeColor : "",
                  )}
                >
                  {item.label}
                </span>
                {active && (
                  <motion.div
                    layoutId="bottom-indicator"
                    className={`absolute -bottom-0.5 w-6 h-0.5 rounded-full ${item.indicatorColor}`}
                    style={{ boxShadow: `0 0 8px ${item.glowColor}` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
