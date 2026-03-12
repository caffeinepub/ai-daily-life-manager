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
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Edit3, Loader2, Plus, Target, Trash2, TrendingUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { GoalStatus } from "../backend.d";
import type { Goal } from "../backend.d";
import {
  useCreateGoal,
  useDeleteGoal,
  useListGoals,
  useUpdateGoalProgress,
} from "../hooks/useQueries";

export default function Goals() {
  const { data: goals = [], isLoading } = useListGoals();
  const createGoal = useCreateGoal();
  const updateProgress = useUpdateGoalProgress();
  const deleteGoal = useDeleteGoal();

  const [open, setOpen] = useState(false);
  const [progressGoal, setProgressGoal] = useState<Goal | null>(null);
  const [newValue, setNewValue] = useState("");
  const [statusTab, setStatusTab] = useState<"active" | "completed">("active");

  const [form, setForm] = useState({
    title: "",
    description: "",
    targetValue: "",
    unit: "",
    deadline: "",
  });

  const filteredGoals = goals.filter((g) =>
    statusTab === "active"
      ? g.status !== GoalStatus.completed
      : g.status === GoalStatus.completed,
  );

  const activeCount = goals.filter(
    (g) => g.status !== GoalStatus.completed,
  ).length;
  const completedCount = goals.filter(
    (g) => g.status === GoalStatus.completed,
  ).length;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.targetValue) return;
    try {
      const deadline = form.deadline
        ? BigInt(new Date(form.deadline).getTime() * 1_000_000)
        : null;
      await createGoal.mutateAsync({
        title: form.title,
        description: form.description,
        targetValue: BigInt(Math.round(Number(form.targetValue))),
        unit: form.unit || "units",
        deadline,
      });
      toast.success("Goal created!");
      setForm({
        title: "",
        description: "",
        targetValue: "",
        unit: "",
        deadline: "",
      });
      setOpen(false);
    } catch {
      toast.error("Failed to create goal");
    }
  }

  async function handleUpdateProgress(e: React.FormEvent) {
    e.preventDefault();
    if (!progressGoal || !newValue) return;
    try {
      await updateProgress.mutateAsync({
        goalId: progressGoal.id,
        newValue: BigInt(Math.round(Number(newValue))),
      });
      toast.success("Progress updated!");
      setProgressGoal(null);
      setNewValue("");
    } catch {
      toast.error("Failed to update progress");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteGoal.mutateAsync(id);
      toast.success("Goal deleted");
    } catch {
      toast.error("Failed to delete");
    }
  }

  return (
    <div
      className="max-w-3xl mx-auto space-y-5 md:space-y-6"
      data-ocid="goals.page"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold">Goals</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {activeCount} active · {completedCount} completed
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="gap-2 bg-violet-500 hover:bg-violet-400 text-white shadow-[0_0_14px_oklch(0.65_0.22_290/0.35)] min-h-[44px]"
              data-ocid="goals.add.button"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Goal</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="goals.dialog">
            <DialogHeader>
              <DialogTitle>New Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="goal-title">Title *</Label>
                <Input
                  id="goal-title"
                  placeholder="e.g., Run a 5K"
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="min-h-[44px] text-base"
                  data-ocid="goals.title.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="goal-desc">Description</Label>
                <Textarea
                  id="goal-desc"
                  placeholder="Why this goal matters..."
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  data-ocid="goals.description.textarea"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="goal-target">Target Value *</Label>
                  <Input
                    id="goal-target"
                    type="number"
                    min="1"
                    placeholder="100"
                    value={form.targetValue}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, targetValue: e.target.value }))
                    }
                    className="min-h-[44px] text-base"
                    data-ocid="goals.target.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="goal-unit">Unit</Label>
                  <Input
                    id="goal-unit"
                    placeholder="km, pages, hours..."
                    value={form.unit}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, unit: e.target.value }))
                    }
                    className="min-h-[44px] text-base"
                    data-ocid="goals.unit.input"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="goal-deadline">Deadline</Label>
                <Input
                  id="goal-deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, deadline: e.target.value }))
                  }
                  className="min-h-[44px] text-base"
                  data-ocid="goals.deadline.input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                  className="min-h-[44px]"
                  data-ocid="goals.cancel.button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createGoal.isPending}
                  className="min-h-[44px]"
                  data-ocid="goals.submit.button"
                >
                  {createGoal.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Create Goal
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Progress update dialog */}
      <Dialog
        open={!!progressGoal}
        onOpenChange={(v) => !v && setProgressGoal(null)}
      >
        <DialogContent data-ocid="goals.progress.dialog">
          <DialogHeader>
            <DialogTitle>Update Progress</DialogTitle>
          </DialogHeader>
          {progressGoal && (
            <form onSubmit={handleUpdateProgress} className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Current: {Number(progressGoal.currentValue)} /{" "}
                {Number(progressGoal.targetValue)} {progressGoal.unit}
              </p>
              <div className="space-y-1.5">
                <Label>New Value</Label>
                <Input
                  type="number"
                  min="0"
                  max={Number(progressGoal.targetValue)}
                  placeholder={String(Number(progressGoal.currentValue))}
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="min-h-[44px] text-base"
                  data-ocid="goals.progress.input"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setProgressGoal(null)}
                  className="min-h-[44px]"
                  data-ocid="goals.progress.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateProgress.isPending}
                  className="min-h-[44px]"
                  data-ocid="goals.progress.submit_button"
                >
                  {updateProgress.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Update
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Tabs
        value={statusTab}
        onValueChange={(v) => setStatusTab(v as "active" | "completed")}
      >
        <TabsList>
          <TabsTrigger
            value="active"
            className="min-h-[38px]"
            data-ocid="goals.active.tab"
          >
            Active ({activeCount})
          </TabsTrigger>
          <TabsTrigger
            value="completed"
            className="min-h-[38px]"
            data-ocid="goals.completed.tab"
          >
            Completed ({completedCount})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-4" data-ocid="goals.loading_state">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : filteredGoals.length === 0 ? (
        <div
          className="text-center py-14 md:py-16 text-muted-foreground border border-dashed border-border rounded-xl"
          data-ocid="goals.empty_state"
        >
          <Target className="w-10 h-10 mx-auto mb-3 opacity-30 text-violet-400" />
          <p className="font-medium">No {statusTab} goals</p>
          <p className="text-sm mt-1">Set a goal to track your progress</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredGoals.map((goal, i) => {
              const current = Number(goal.currentValue);
              const target = Number(goal.targetValue);
              const pct =
                target > 0
                  ? Math.min(100, Math.round((current / target) * 100))
                  : 0;
              const deadline = goal.deadline
                ? new Date(
                    Number(goal.deadline) / 1_000_000,
                  ).toLocaleDateString()
                : null;
              const isCompleted = goal.status === GoalStatus.completed;

              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.05 }}
                  data-ocid={`goals.item.${i + 1}`}
                >
                  <Card className="group hover:border-violet-500/30 transition-all">
                    <CardContent className="p-4 md:p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold">{goal.title}</p>
                            {isCompleted && (
                              <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-xs">
                                ✓ Complete
                              </Badge>
                            )}
                          </div>
                          {goal.description && (
                            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                              {goal.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0">
                          {!isCompleted && (
                            <button
                              type="button"
                              onClick={() => {
                                setProgressGoal(goal);
                                setNewValue(String(current));
                              }}
                              className="text-muted-foreground hover:text-violet-400 min-w-[44px] min-h-[44px] flex items-center justify-center"
                              data-ocid={`goals.edit_button.${i + 1}`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(goal.id)}
                            className="text-muted-foreground hover:text-destructive min-w-[44px] min-h-[44px] flex items-center justify-center"
                            data-ocid={`goals.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Progress */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {current} / {target} {goal.unit}
                          </span>
                          <span
                            className={`font-bold text-base ${
                              pct === 100
                                ? "text-emerald-400"
                                : "text-violet-400"
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>
                        <Progress
                          value={pct}
                          className="h-2.5 [&>div]:bg-violet-500"
                        />
                        {deadline && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            Target: {deadline}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
