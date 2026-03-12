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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Loader2, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Mood } from "../backend.d";
import {
  useCreateJournalEntry,
  useDeleteJournalEntry,
  useListJournalEntries,
} from "../hooks/useQueries";

const MOODS: { value: Mood; emoji: string; label: string; color: string }[] = [
  {
    value: Mood.happy,
    emoji: "😊",
    label: "Happy",
    color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  {
    value: Mood.excited,
    emoji: "🤩",
    label: "Excited",
    color: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  {
    value: Mood.neutral,
    emoji: "😐",
    label: "Neutral",
    color: "bg-slate-500/15 text-slate-400 border-slate-500/30",
  },
  {
    value: Mood.sad,
    emoji: "😔",
    label: "Sad",
    color: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    value: Mood.anxious,
    emoji: "😰",
    label: "Anxious",
    color: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
];

export default function Journal() {
  const { data: entries = [], isLoading } = useListJournalEntries();
  const createEntry = useCreateJournalEntry();
  const deleteEntry = useDeleteJournalEntry();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ content: "", mood: Mood.neutral });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.content.trim()) return;
    try {
      await createEntry.mutateAsync(form);
      toast.success("Journal entry saved!");
      setForm({ content: "", mood: Mood.neutral });
      setOpen(false);
    } catch {
      toast.error("Failed to save entry");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteEntry.mutateAsync(id);
      toast.success("Entry deleted");
    } catch {
      toast.error("Failed to delete");
    }
  }

  const sortedEntries = [...entries].sort(
    (a, b) => Number(b.date) - Number(a.date),
  );

  return (
    <div
      className="max-w-3xl mx-auto space-y-5 md:space-y-6"
      data-ocid="journal.page"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold">
            Journal
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {entries.length} entries
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="gap-2 bg-rose-500 hover:bg-rose-400 text-white shadow-[0_0_14px_oklch(0.68_0.20_350/0.35)] min-h-[44px]"
              data-ocid="journal.add.button"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Entry</span>
              <span className="sm:hidden">New</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md" data-ocid="journal.dialog">
            <DialogHeader>
              <DialogTitle>New Journal Entry</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>How are you feeling?</Label>
                <div className="grid grid-cols-5 gap-1.5">
                  {MOODS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, mood: m.value }))}
                      className={`flex flex-col items-center px-1 py-2.5 rounded-xl border transition-all text-sm min-h-[64px] ${
                        form.mood === m.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                      data-ocid={`journal.mood_${m.value}.toggle`}
                    >
                      <span className="text-xl leading-none">{m.emoji}</span>
                      <span className="text-[10px] mt-1 font-medium">
                        {m.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="journal-content">Your thoughts *</Label>
                <Textarea
                  id="journal-content"
                  placeholder="Write freely about your day, thoughts, or reflections..."
                  rows={5}
                  value={form.content}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, content: e.target.value }))
                  }
                  className="text-base"
                  data-ocid="journal.content.textarea"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                  className="min-h-[44px]"
                  data-ocid="journal.cancel.button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createEntry.isPending}
                  className="min-h-[44px]"
                  data-ocid="journal.submit.button"
                >
                  {createEntry.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Save Entry
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="journal.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : sortedEntries.length === 0 ? (
        <div
          className="text-center py-14 md:py-16 text-muted-foreground border border-dashed border-border rounded-xl"
          data-ocid="journal.empty_state"
        >
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30 text-rose-400" />
          <p className="font-medium">No journal entries yet</p>
          <p className="text-sm mt-1">Start reflecting on your day</p>
        </div>
      ) : (
        <div className="space-y-3 md:space-y-4">
          <AnimatePresence mode="popLayout">
            {sortedEntries.map((entry, i) => {
              const moodInfo =
                MOODS.find((m) => m.value === entry.mood) ?? MOODS[2];
              const dateStr = new Date(
                Number(entry.date) / 1_000_000,
              ).toLocaleDateString("en-US", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              });
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.04 }}
                  data-ocid={`journal.item.${i + 1}`}
                >
                  <Card className="group hover:border-rose-500/30 transition-all">
                    <CardContent className="p-4 md:p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl leading-none">
                            {moodInfo.emoji}
                          </span>
                          <div>
                            <Badge
                              variant="outline"
                              className={`text-xs ${moodInfo.color}`}
                            >
                              {moodInfo.label}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {dateStr}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive min-w-[44px] min-h-[44px] flex items-center justify-center"
                          data-ocid={`journal.delete_button.${i + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-foreground/90 leading-relaxed text-sm whitespace-pre-wrap line-clamp-4">
                        {entry.content}
                      </p>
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
