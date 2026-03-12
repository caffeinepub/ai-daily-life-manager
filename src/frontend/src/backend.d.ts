import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface JournalEntry {
    id: string;
    content: string;
    date: Time;
    mood: Mood;
}
export interface Task {
    id: string;
    title: string;
    createdAt: Time;
    completed: boolean;
    dueDate?: Time;
    description: string;
    priority: Priority;
}
export interface HabitView {
    id: string;
    completionDates: Array<string>;
    name: string;
    description: string;
    frequency: Frequency;
}
export interface DashboardSummary {
    activeHabitsCount: bigint;
    currentJournalMood?: Mood;
    completedTasksCount: bigint;
    activeGoalsCount: bigint;
    todayTasksCount: bigint;
    habitsCheckedInToday: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Goal {
    id: string;
    status: GoalStatus;
    title: string;
    unit: string;
    description: string;
    deadline?: Time;
    currentValue: bigint;
    targetValue: bigint;
}
export enum Frequency {
    daily = "daily",
    weekly = "weekly"
}
export enum GoalStatus {
    active = "active",
    completed = "completed",
    paused = "paused"
}
export enum Mood {
    sad = "sad",
    anxious = "anxious",
    happy = "happy",
    excited = "excited",
    neutral = "neutral"
}
export enum Priority {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkInHabit(habitId: string): Promise<void>;
    completeTask(taskId: string): Promise<void>;
    createGoal(title: string, description: string, targetValue: bigint, unit: string, deadline: Time | null): Promise<string>;
    createHabit(name: string, description: string, frequency: Frequency): Promise<string>;
    createJournalEntry(content: string, mood: Mood): Promise<string>;
    createTask(title: string, description: string, dueDate: Time | null, priority: Priority): Promise<string>;
    deleteGoal(goalId: string): Promise<void>;
    deleteHabit(habitId: string): Promise<void>;
    deleteJournalEntry(entryId: string): Promise<void>;
    deleteTask(taskId: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardSummary(): Promise<DashboardSummary>;
    getHabitStreaks(habitId: string): Promise<{
        longestStreak: bigint;
        currentStreak: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listGoals(): Promise<Array<Goal>>;
    listHabits(): Promise<Array<HabitView>>;
    listJournalEntries(): Promise<Array<JournalEntry>>;
    listTasks(): Promise<Array<Task>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateGoalProgress(goalId: string, newValue: bigint): Promise<void>;
}
