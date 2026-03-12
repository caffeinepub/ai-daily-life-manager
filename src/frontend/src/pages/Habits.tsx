import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Check, Flame, Loader2, Plus, Trash2, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Frequency } from "../backend.d";
import type { HabitView } from "../backend.d";
import {
  useCheckInHabit,
  useCreateHabit,
  useDeleteHabit,
  useHabitStreaks,
  useListHabits,
} from "../hooks/useQueries";

function HabitCard({ habit, index }: { habit: HabitView; index: number }) {
  const { data: streaks } = useHabitStreaks(habit.id);
  const checkIn = useCheckInHabit();
  const deleteHabit = useDeleteHabit();

  const today = new Date().toISOString().split("T")[0];
  const checkedInToday = habit.completionDates.includes(today);

  async function handleCheckIn() {
    try {
      await checkIn.mutateAsync(habit.id);
      toast.success(`✅ ${habit.name} checked in!`);
    } catch {
      toast.error("Failed to check in");
    }
  }

  async function handleDelete() {
    try {
      await deleteHabit.mutateAsync(habit.id);
      toast.success("Habit deleted");
    } catch {
      toast.error("Failed to delete");
    }
  }

  const currentStreak = streaks ? Number(streaks.currentStreak) : 0;
  const longestStreak = streaks ? Number(streaks.longestStreak) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.05 }}
      data-ocid={`habits.item.${index + 1}`}
    >
      <Card className="group hover:border-sky-500/30 transition-all h-full">
        <CardContent className="p-4 md:p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-foreground">{habit.name}</p>
                <Badge
                  variant="outline"
                  className="text-xs bg-sky-500/10 text-sky-400 border-sky-500/30"
                >
                  {habit.frequency === Frequency.daily ? "Daily" : "Weekly"}
                </Badge>
              </div>
              {habit.description && (
                <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                  {habit.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleDelete}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive ml-2 min-w-[44px] min-h-[44px] flex items-center justify-center flex-shrink-0"
              data-ocid={`habits.delete_button.${index + 1}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Streak info */}
          <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-muted/50">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-bold text-orange-400">
                {currentStreak}
              </span>
              <span className="text-xs text-muted-foreground">streak</span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-bold text-amber-400">
                {longestStreak}
              </span>
              <span className="text-xs text-muted-foreground">best</span>
            </div>
          </div>

          {/* Check-in button */}
          <Button
            size="sm"
            variant={checkedInToday ? "secondary" : "default"}
            className={`w-full gap-2 min-h-[44px] ${
              checkedInToday
                ? "text-sky-400 border-sky-400/30 bg-sky-400/10 hover:bg-sky-400/15"
                : "bg-sky-500 hover:bg-sky-400 text-white shadow-[0_0_14px_oklch(0.70_0.18_220/0.35)]"
            }`}
            onClick={handleCheckIn}
            disabled={checkedInToday || checkIn.isPending}
            data-ocid={`habits.checkin.button.${index + 1}`}
          >
            {checkIn.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            {checkedInToday ? "Checked in today ✓" : "Check in"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Habits() {
  const { data: habits = [], isLoading } = useListHabits();
  const createHabit = useCreateHabit();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    frequency: Frequency.daily,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      await createHabit.mutateAsync(form);
      toast.success("Habit created!");
      setForm({ name: "", description: "", frequency: Frequency.daily });
      setOpen(false);
    } catch {
      toast.error("Failed to create habit");
    }
  }

  const checkedToday = habits.filter((h) =>
    h.completionDates.includes(new Date().toISOString().split("T")[0]),
  ).length;

  return (
    <div
      className="max-w-3xl mx-auto space-y-5 md:space-y-6"
      data-ocid="habits.page"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold">Habits</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {checkedToday}/{habits.length} checked in today
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="gap-2 bg-sky-500 hover:bg-sky-400 text-white shadow-[0_0_14px_oklch(0.70_0.18_220/0.35)] min-h-[44px]"
              data-ocid="habits.add.button"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Habit</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="habits.dialog">
            <DialogHeader>
              <DialogTitle>New Habit</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="habit-name">Habit Name *</Label>
                <Input
                  id="habit-name"
                  placeholder="e.g., Morning meditation"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="min-h-[44px] text-base"
                  data-ocid="habits.name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="habit-desc">Description</Label>
                <Textarea
                  id="habit-desc"
                  placeholder="Why this habit matters..."
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  data-ocid="habits.description.textarea"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Frequency</Label>
                <Select
                  value={form.frequency}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, frequency: v as Frequency }))
                  }
                >
                  <SelectTrigger
                    className="min-h-[44px]"
                    data-ocid="habits.frequency.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={Frequency.daily}>Daily</SelectItem>
                    <SelectItem value={Frequency.weekly}>Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                  className="min-h-[44px]"
                  data-ocid="habits.cancel.button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createHabit.isPending}
                  className="min-h-[44px]"
                  data-ocid="habits.submit.button"
                >
                  {createHabit.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Create Habit
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div
          className="grid gap-4 sm:grid-cols-2"
          data-ocid="habits.loading_state"
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : habits.length === 0 ? (
        <div
          className="text-center py-14 md:py-16 text-muted-foreground border border-dashed border-border rounded-xl"
          data-ocid="habits.empty_state"
        >
          <Flame className="w-10 h-10 mx-auto mb-3 opacity-30 text-orange-400" />
          <p className="font-medium">No habits yet</p>
          <p className="text-sm mt-1">Build your first streak today</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {habits.map((habit, i) => (
              <HabitCard key={habit.id} habit={habit} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
