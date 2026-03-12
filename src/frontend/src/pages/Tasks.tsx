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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Filter,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Priority } from "../backend.d";
import type { Task } from "../backend.d";
import {
  useCompleteTask,
  useCreateTask,
  useDeleteTask,
  useListTasks,
} from "../hooks/useQueries";

const PRIORITY_STYLES: Record<
  Priority,
  { label: string; badge: string; dot: string }
> = {
  [Priority.high]: {
    label: "High",
    badge: "bg-red-500/15 text-red-400 border-red-500/30",
    dot: "bg-red-400",
  },
  [Priority.medium]: {
    label: "Medium",
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dot: "bg-amber-400",
  },
  [Priority.low]: {
    label: "Low",
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
};

export default function Tasks() {
  const { data: tasks = [], isLoading } = useListTasks();
  const createTask = useCreateTask();
  const completeTask = useCompleteTask();
  const deleteTask = useDeleteTask();

  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | Priority>("all");
  const [statusTab, setStatusTab] = useState<"pending" | "completed">(
    "pending",
  );

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: Priority.medium,
    dueDate: "",
  });

  const filtered = tasks
    .filter((t) => (statusTab === "pending" ? !t.completed : t.completed))
    .filter((t) => filter === "all" || t.priority === filter)
    .sort((a, b) => {
      const order = {
        [Priority.high]: 0,
        [Priority.medium]: 1,
        [Priority.low]: 2,
      };
      return order[a.priority] - order[b.priority];
    });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      const dueDate = form.dueDate
        ? BigInt(new Date(form.dueDate).getTime() * 1_000_000)
        : null;
      await createTask.mutateAsync({
        title: form.title,
        description: form.description,
        dueDate,
        priority: form.priority,
      });
      toast.success("Task created!");
      setForm({
        title: "",
        description: "",
        priority: Priority.medium,
        dueDate: "",
      });
      setOpen(false);
    } catch {
      toast.error("Failed to create task");
    }
  }

  async function handleComplete(task: Task) {
    if (task.completed) return;
    try {
      await completeTask.mutateAsync(task.id);
      toast.success("Task completed! 🎉");
    } catch {
      toast.error("Failed to update task");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask.mutateAsync(id);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  }

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div
      className="max-w-3xl mx-auto space-y-5 md:space-y-6"
      data-ocid="tasks.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold">Tasks</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {pendingCount} pending · {completedCount} completed
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="gap-2 bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_14px_oklch(0.68_0.18_145/0.35)] min-h-[44px]"
              data-ocid="tasks.add.button"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Task</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="tasks.dialog">
            <DialogHeader>
              <DialogTitle>New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="task-title">Title *</Label>
                <Input
                  id="task-title"
                  placeholder="What needs to be done?"
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="min-h-[44px] text-base"
                  data-ocid="tasks.title.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="task-desc">Description</Label>
                <Textarea
                  id="task-desc"
                  placeholder="Optional details..."
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  data-ocid="tasks.description.textarea"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Priority</Label>
                  <Select
                    value={form.priority}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, priority: v as Priority }))
                    }
                  >
                    <SelectTrigger
                      className="min-h-[44px]"
                      data-ocid="tasks.priority.select"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={Priority.high}>🔴 High</SelectItem>
                      <SelectItem value={Priority.medium}>🟡 Medium</SelectItem>
                      <SelectItem value={Priority.low}>🟢 Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="task-due">Due Date</Label>
                  <Input
                    id="task-due"
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dueDate: e.target.value }))
                    }
                    className="min-h-[44px] text-base"
                    data-ocid="tasks.due_date.input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                  className="min-h-[44px]"
                  data-ocid="tasks.cancel.button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createTask.isPending}
                  className="min-h-[44px]"
                  data-ocid="tasks.submit.button"
                >
                  {createTask.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Create Task
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <Tabs
          value={statusTab}
          onValueChange={(v) => setStatusTab(v as "pending" | "completed")}
        >
          <TabsList>
            <TabsTrigger
              value="pending"
              className="min-h-[38px]"
              data-ocid="tasks.pending.tab"
            >
              Pending ({pendingCount})
            </TabsTrigger>
            <TabsTrigger
              value="completed"
              className="min-h-[38px]"
              data-ocid="tasks.completed.tab"
            >
              Completed ({completedCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2 sm:ml-auto">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <Select
            value={filter}
            onValueChange={(v) => setFilter(v as typeof filter)}
          >
            <SelectTrigger
              className="w-36 min-h-[38px]"
              data-ocid="tasks.filter.select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              <SelectItem value={Priority.high}>High</SelectItem>
              <SelectItem value={Priority.medium}>Medium</SelectItem>
              <SelectItem value={Priority.low}>Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Task list */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="tasks.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-14 md:py-16 text-muted-foreground border border-dashed border-border rounded-xl"
          data-ocid="tasks.empty_state"
        >
          <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30 text-emerald-400" />
          <p className="font-medium">No {statusTab} tasks</p>
          <p className="text-sm mt-1">Add a task to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((task, i) => {
              const ps = PRIORITY_STYLES[task.priority];
              const dueDate = task.dueDate
                ? new Date(
                    Number(task.dueDate) / 1_000_000,
                  ).toLocaleDateString()
                : null;
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.04 }}
                  data-ocid={`tasks.item.${i + 1}`}
                >
                  <Card className="group hover:border-emerald-500/30 transition-all">
                    <CardContent className="p-3 md:p-4 flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => handleComplete(task)}
                        disabled={task.completed}
                        className="mt-0.5 flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-muted-foreground hover:text-emerald-400 transition-colors disabled:cursor-default"
                        data-ocid={`tasks.checkbox.${i + 1}`}
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0 py-1.5">
                        <p
                          className={`font-medium text-sm md:text-base ${
                            task.completed
                              ? "line-through text-muted-foreground"
                              : ""
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-0.5 truncate">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-xs ${ps.badge}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${ps.dot}`}
                            />
                            {ps.label}
                          </Badge>
                          {dueDate && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {dueDate}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive min-w-[44px] min-h-[44px] flex items-center justify-center flex-shrink-0"
                        data-ocid={`tasks.delete_button.${i + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
