import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Frequency, Mood, Priority } from "../backend.d";
import { useActor } from "./useActor";

export function useDashboardSummary() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardSummary();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListTasks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTasks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListHabits() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["habits"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listHabits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useHabitStreaks(habitId: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["habit-streaks", habitId],
    queryFn: async () => {
      if (!actor) return { currentStreak: 0n, longestStreak: 0n };
      return actor.getHabitStreaks(habitId);
    },
    enabled: !!actor && !isFetching && !!habitId,
  });
}

export function useListJournalEntries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["journal"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listJournalEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListGoals() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["goals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listGoals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      dueDate: bigint | null;
      priority: Priority;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createTask(
        data.title,
        data.description,
        data.dueDate,
        data.priority,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCompleteTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.completeTask(taskId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteTask(taskId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCreateHabit() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      frequency: Frequency;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createHabit(data.name, data.description, data.frequency);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCheckInHabit() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (habitId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.checkInHabit(habitId);
    },
    onSuccess: (_, habitId) => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      qc.invalidateQueries({ queryKey: ["habit-streaks", habitId] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteHabit() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (habitId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteHabit(habitId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCreateJournalEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { content: string; mood: Mood }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createJournalEntry(data.content, data.mood);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteJournalEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteJournalEntry(entryId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCreateGoal() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      targetValue: bigint;
      unit: string;
      deadline: bigint | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createGoal(
        data.title,
        data.description,
        data.targetValue,
        data.unit,
        data.deadline,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateGoalProgress() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { goalId: string; newValue: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateGoalProgress(data.goalId, data.newValue);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteGoal() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (goalId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteGoal(goalId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
