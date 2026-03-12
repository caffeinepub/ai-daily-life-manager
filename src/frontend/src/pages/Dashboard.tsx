import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  CheckCircle2,
  Repeat2,
  Star,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import type { Page } from "../App";
import { Mood } from "../backend.d";
import { useDashboardSummary } from "../hooks/useQueries";

const DAILY_TIPS = [
  "Start your day with a 5-minute mindfulness session to set a positive tone.",
  "Break large tasks into smaller steps — progress is progress, no matter how small.",
  "Consistency beats perfection. Show up every day, even imperfectly.",
  "Celebrate small wins. Each completed habit builds unstoppable momentum.",
  "Your goals are closer than they seem. Review them daily for clarity and focus.",
  "Rest is productive. Quality sleep supercharges everything you do tomorrow.",
  "Reflect on what went well today — gratitude rewires your brain for positivity.",
];

const MOOD_EMOJI: Record<Mood, string> = {
  [Mood.happy]: "😊",
  [Mood.excited]: "🤩",
  [Mood.neutral]: "😐",
  [Mood.sad]: "😔",
  [Mood.anxious]: "😰",
};

const MOOD_LABEL: Record<Mood, string> = {
  [Mood.happy]: "Happy",
  [Mood.excited]: "Excited",
  [Mood.neutral]: "Neutral",
  [Mood.sad]: "Sad",
  [Mood.anxious]: "Anxious",
};

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

const statConfig = [
  {
    id: "tasks",
    label: "Tasks Today",
    icon: CheckCircle2,
    page: "tasks" as Page,
    accentColor: "oklch(0.75 0.24 195)",
    accentColorMuted: "oklch(0.75 0.24 195 / 0.65)",
    bgGradient:
      "linear-gradient(135deg, oklch(0.75 0.24 195 / 0.18) 0%, oklch(0.75 0.24 195 / 0.06) 100%)",
    borderColor: "oklch(0.75 0.24 195 / 0.35)",
    glowShadow:
      "0 4px 32px oklch(0.75 0.24 195 / 0.25), 0 0 0 1px oklch(0.75 0.24 195 / 0.2)",
    hoverGlow:
      "0 4px 40px oklch(0.75 0.24 195 / 0.4), 0 0 0 1px oklch(0.75 0.24 195 / 0.35)",
    iconBg: "oklch(0.75 0.24 195 / 0.2)",
  },
  {
    id: "habits",
    label: "Habits Today",
    icon: Repeat2,
    page: "habits" as Page,
    accentColor: "oklch(0.68 0.26 280)",
    accentColorMuted: "oklch(0.68 0.26 280 / 0.65)",
    bgGradient:
      "linear-gradient(135deg, oklch(0.68 0.26 280 / 0.18) 0%, oklch(0.68 0.26 280 / 0.06) 100%)",
    borderColor: "oklch(0.68 0.26 280 / 0.35)",
    glowShadow:
      "0 4px 32px oklch(0.68 0.26 280 / 0.25), 0 0 0 1px oklch(0.68 0.26 280 / 0.2)",
    hoverGlow:
      "0 4px 40px oklch(0.68 0.26 280 / 0.4), 0 0 0 1px oklch(0.68 0.26 280 / 0.35)",
    iconBg: "oklch(0.68 0.26 280 / 0.2)",
  },
  {
    id: "goals",
    label: "Active Goals",
    icon: Target,
    page: "goals" as Page,
    accentColor: "oklch(0.65 0.28 330)",
    accentColorMuted: "oklch(0.65 0.28 330 / 0.65)",
    bgGradient:
      "linear-gradient(135deg, oklch(0.65 0.28 330 / 0.18) 0%, oklch(0.65 0.28 330 / 0.06) 100%)",
    borderColor: "oklch(0.65 0.28 330 / 0.35)",
    glowShadow:
      "0 4px 32px oklch(0.65 0.28 330 / 0.25), 0 0 0 1px oklch(0.65 0.28 330 / 0.2)",
    hoverGlow:
      "0 4px 40px oklch(0.65 0.28 330 / 0.4), 0 0 0 1px oklch(0.65 0.28 330 / 0.35)",
    iconBg: "oklch(0.65 0.28 330 / 0.2)",
  },
  {
    id: "mood",
    label: "Today's Mood",
    icon: BookOpen,
    page: "journal" as Page,
    accentColor: "oklch(0.78 0.22 65)",
    accentColorMuted: "oklch(0.78 0.22 65 / 0.65)",
    bgGradient:
      "linear-gradient(135deg, oklch(0.78 0.22 65 / 0.18) 0%, oklch(0.78 0.22 65 / 0.06) 100%)",
    borderColor: "oklch(0.78 0.22 65 / 0.35)",
    glowShadow:
      "0 4px 32px oklch(0.78 0.22 65 / 0.25), 0 0 0 1px oklch(0.78 0.22 65 / 0.2)",
    hoverGlow:
      "0 4px 40px oklch(0.78 0.22 65 / 0.4), 0 0 0 1px oklch(0.78 0.22 65 / 0.35)",
    iconBg: "oklch(0.78 0.22 65 / 0.2)",
  },
];

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { data: summary, isLoading } = useDashboardSummary();
  const dayOfWeek = new Date().getDay();
  const tip = DAILY_TIPS[dayOfWeek];

  const todayName = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const statValues = [
    summary
      ? `${Number(summary.completedTasksCount)}/${Number(summary.todayTasksCount)}`
      : "—",
    summary
      ? `${Number(summary.habitsCheckedInToday)}/${Number(summary.activeHabitsCount)}`
      : "—",
    summary ? `${Number(summary.activeGoalsCount)}` : "—",
    summary?.currentJournalMood ? MOOD_EMOJI[summary.currentJournalMood] : "—",
  ];

  const statSubs = [
    summary
      ? `${Number(summary.todayTasksCount) - Number(summary.completedTasksCount)} remaining`
      : "",
    "checked in",
    "in progress",
    summary?.currentJournalMood
      ? MOOD_LABEL[summary.currentJournalMood]
      : "No entry yet",
  ];

  return (
    <div
      className="max-w-5xl mx-auto space-y-6 md:space-y-8"
      data-ocid="dashboard.page"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <p className="text-sm text-muted-foreground mb-1">{todayName}</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
          Good {getGreeting()},{" "}
          <span
            style={{
              background:
                "linear-gradient(90deg, oklch(0.75 0.24 195), oklch(0.72 0.22 210), oklch(0.68 0.26 280))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            welcome back.
          </span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">
          Here's your daily overview.
        </p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {statConfig.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              data-ocid={`dashboard.${stat.id}.card`}
            >
              <StatCard
                stat={stat}
                value={statValues[i]}
                sub={statSubs[i]}
                isLoading={isLoading}
                onClick={() => onNavigate(stat.page)}
                Icon={Icon}
              />
            </motion.div>
          );
        })}
      </div>

      {/* AI Daily Tip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        <div
          className="rounded-2xl p-5 md:p-6"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.72 0.22 210 / 0.12) 0%, oklch(0.68 0.26 280 / 0.08) 100%)",
            border: "1px solid oklch(0.72 0.22 210 / 0.3)",
            boxShadow:
              "0 0 32px oklch(0.72 0.22 210 / 0.18), inset 0 1px 0 oklch(0.72 0.22 210 / 0.15)",
          }}
          data-ocid="dashboard.tip.card"
        >
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{
                background: "oklch(0.72 0.22 210 / 0.2)",
                boxShadow: "0 0 12px oklch(0.72 0.22 210 / 0.4)",
              }}
            >
              <Zap className="w-4 h-4 text-cyan-400" />
            </div>
            <span
              className="text-sm font-semibold"
              style={{ color: "oklch(0.75 0.24 195)" }}
            >
              AI Daily Insight
            </span>
          </div>
          <p className="text-foreground/90 leading-relaxed text-sm md:text-base">
            {tip}
          </p>
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        <h2 className="text-base md:text-lg font-display font-semibold mb-3 md:mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-cyan-400" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          {[
            {
              page: "tasks" as Page,
              label: "Add Task",
              icon: CheckCircle2,
              color: "oklch(0.75 0.24 195)",
              bg: "oklch(0.75 0.24 195 / 0.12)",
              border: "oklch(0.75 0.24 195 / 0.25)",
              glow: "oklch(0.75 0.24 195 / 0.2)",
            },
            {
              page: "habits" as Page,
              label: "Check Habit",
              icon: Repeat2,
              color: "oklch(0.68 0.26 280)",
              bg: "oklch(0.68 0.26 280 / 0.12)",
              border: "oklch(0.68 0.26 280 / 0.25)",
              glow: "oklch(0.68 0.26 280 / 0.2)",
            },
            {
              page: "journal" as Page,
              label: "Write Journal",
              icon: BookOpen,
              color: "oklch(0.78 0.22 65)",
              bg: "oklch(0.78 0.22 65 / 0.12)",
              border: "oklch(0.78 0.22 65 / 0.25)",
              glow: "oklch(0.78 0.22 65 / 0.2)",
            },
            {
              page: "goals" as Page,
              label: "Review Goals",
              icon: Star,
              color: "oklch(0.65 0.28 330)",
              bg: "oklch(0.65 0.28 330 / 0.12)",
              border: "oklch(0.65 0.28 330 / 0.25)",
              glow: "oklch(0.65 0.28 330 / 0.2)",
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                type="button"
                key={action.page}
                data-ocid={`dashboard.${action.page}.button`}
                onClick={() => onNavigate(action.page)}
                className="p-4 min-h-[80px] rounded-xl text-left transition-all flex flex-col justify-between"
                style={{
                  background: action.bg,
                  border: `1px solid ${action.border}`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow =
                    `0 4px 20px ${action.glow}`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow =
                    "none";
                }}
              >
                <Icon
                  className="w-5 h-5 mb-2"
                  style={{ color: action.color }}
                />
                <p
                  className="text-sm font-semibold"
                  style={{ color: action.color }}
                >
                  {action.label}
                </p>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

function StatCard({
  stat,
  value,
  sub,
  isLoading,
  onClick,
  Icon,
}: {
  stat: (typeof statConfig)[0];
  value: string;
  sub: string;
  isLoading: boolean;
  onClick: () => void;
  Icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
}) {
  return (
    <button
      type="button"
      className="w-full rounded-2xl cursor-pointer transition-all group relative overflow-hidden text-left"
      style={{
        background: stat.bgGradient,
        border: `1px solid ${stat.borderColor}`,
        boxShadow: stat.glowShadow,
      }}
      onClick={onClick}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = stat.hoverGlow;
        (e.currentTarget as HTMLButtonElement).style.transform =
          "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow =
          stat.glowShadow;
        (e.currentTarget as HTMLButtonElement).style.transform =
          "translateY(0)";
      }}
    >
      {/* Top color bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl"
        style={{
          background: `linear-gradient(90deg, ${stat.accentColor}, transparent)`,
        }}
      />

      <div className="p-4 md:p-5">
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: stat.iconBg,
              boxShadow: `0 0 14px ${stat.borderColor}`,
            }}
          >
            <Icon className="w-5 h-5" style={{ color: stat.accentColor }} />
          </div>
          <span
            className="text-xs font-bold opacity-60 group-hover:opacity-100 transition-opacity"
            style={{ color: stat.accentColor }}
          >
            →
          </span>
        </div>

        {isLoading ? (
          <>
            <Skeleton className="h-9 w-16 mb-1" />
            <Skeleton className="h-4 w-20" />
          </>
        ) : (
          <>
            <p
              className="text-3xl md:text-4xl font-display font-bold leading-none mb-1"
              style={{ color: stat.accentColor }}
            >
              {value}
            </p>
            <p className="text-xs text-muted-foreground">{sub}</p>
          </>
        )}

        <p
          className="text-xs font-semibold mt-3 uppercase tracking-wider"
          style={{ color: stat.accentColorMuted }}
        >
          {stat.label}
        </p>
      </div>
    </button>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
