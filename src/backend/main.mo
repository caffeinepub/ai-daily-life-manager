import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Priority = { #low; #medium; #high };
  type Mood = { #happy; #neutral; #sad; #excited; #anxious };
  type Frequency = { #daily; #weekly };
  type GoalStatus = { #active; #completed; #paused };

  type Task = {
    id : Text;
    title : Text;
    description : Text;
    dueDate : ?Time.Time;
    priority : Priority;
    completed : Bool;
    createdAt : Time.Time;
  };

  type HabitInternal = {
    id : Text;
    name : Text;
    description : Text;
    frequency : Frequency;
    completionDates : Set.Set<Text>;
  };

  type HabitView = {
    id : Text;
    name : Text;
    description : Text;
    frequency : Frequency;
    completionDates : [Text];
  };

  type JournalEntry = {
    id : Text;
    date : Time.Time;
    content : Text;
    mood : Mood;
  };

  type Goal = {
    id : Text;
    title : Text;
    description : Text;
    targetValue : Nat;
    currentValue : Nat;
    unit : Text;
    deadline : ?Time.Time;
    status : GoalStatus;
  };

  type DashboardSummary = {
    todayTasksCount : Nat;
    completedTasksCount : Nat;
    activeHabitsCount : Nat;
    habitsCheckedInToday : Nat;
    currentJournalMood : ?Mood;
    activeGoalsCount : Nat;
  };

  type UserData = {
    tasks : Map.Map<Text, Task>;
    habits : Map.Map<Text, HabitInternal>;
    journalEntries : Map.Map<Text, JournalEntry>;
    goals : Map.Map<Text, Goal>;
  };

  public type UserProfile = {
    name : Text;
  };

  let userData = Map.empty<Principal, UserData>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func getCurrentUserData(caller : Principal) : UserData {
    switch (userData.get(caller)) {
      case (null) {
        let newData : UserData = {
          tasks = Map.empty<Text, Task>();
          habits = Map.empty<Text, HabitInternal>();
          journalEntries = Map.empty<Text, JournalEntry>();
          goals = Map.empty<Text, Goal>();
        };
        userData.add(caller, newData);
        newData;
      };
      case (?data) { data };
    };
  };

  func saveUserData(caller : Principal, data : UserData) {
    userData.add(caller, data);
  };

  func generateId(prefix : Text) : Text {
    prefix # Time.now().toText();
  };

  func getCurrentDateString() : Text {
    "2024-05-27";
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Task Functions
  public shared ({ caller }) func createTask(title : Text, description : Text, dueDate : ?Time.Time, priority : Priority) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create tasks");
    };
    let id = generateId("task_");
    let task : Task = {
      id;
      title;
      description;
      dueDate;
      priority;
      completed = false;
      createdAt = Time.now();
    };
    let data = getCurrentUserData(caller);
    data.tasks.add(id, task);
    saveUserData(caller, data);
    id;
  };

  public query ({ caller }) func listTasks() : async [Task] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list tasks");
    };
    let data = getCurrentUserData(caller);
    data.tasks.values().toArray();
  };

  public shared ({ caller }) func completeTask(taskId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete tasks");
    };
    let data = getCurrentUserData(caller);
    switch (data.tasks.get(taskId)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        let updatedTask = { task with completed = true };
        data.tasks.add(taskId, updatedTask);
        saveUserData(caller, data);
      };
    };
  };

  public shared ({ caller }) func deleteTask(taskId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete tasks");
    };
    let data = getCurrentUserData(caller);
    if (not data.tasks.containsKey(taskId)) {
      Runtime.trap("Task not found");
    };
    data.tasks.remove(taskId);
    saveUserData(caller, data);
  };

  // Habit Functions
  public shared ({ caller }) func createHabit(name : Text, description : Text, frequency : Frequency) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create habits");
    };
    let id = generateId("habit_");
    let habit : HabitInternal = {
      id;
      name;
      description;
      frequency;
      completionDates = Set.empty<Text>();
    };
    let data = getCurrentUserData(caller);
    data.habits.add(id, habit);
    saveUserData(caller, data);
    id;
  };

  func toHabitView(habit : HabitInternal) : HabitView {
    {
      id = habit.id;
      name = habit.name;
      description = habit.description;
      frequency = habit.frequency;
      completionDates = habit.completionDates.toArray();
    };
  };

  public query ({ caller }) func listHabits() : async [HabitView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list habits");
    };
    let data = getCurrentUserData(caller);
    data.habits.values().toArray().map(toHabitView);
  };

  public shared ({ caller }) func checkInHabit(habitId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check in habits");
    };
    let data = getCurrentUserData(caller);
    switch (data.habits.get(habitId)) {
      case (null) { Runtime.trap("Habit not found") };
      case (?habit) {
        let updatedCompletionDates = habit.completionDates;
        updatedCompletionDates.add(getCurrentDateString());
        let updatedHabit = { habit with completionDates = updatedCompletionDates };
        data.habits.add(habitId, updatedHabit);
        saveUserData(caller, data);
      };
    };
  };

  public shared ({ caller }) func deleteHabit(habitId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete habits");
    };
    let data = getCurrentUserData(caller);
    if (not data.habits.containsKey(habitId)) {
      Runtime.trap("Habit not found");
    };
    data.habits.remove(habitId);
    saveUserData(caller, data);
  };

  public query ({ caller }) func getHabitStreaks(habitId : Text) : async { currentStreak : Nat; longestStreak : Nat } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habit streaks");
    };
    let data = getCurrentUserData(caller);
    switch (data.habits.get(habitId)) {
      case (null) { Runtime.trap("Habit not found") };
      case (?_habit) {
        { currentStreak = 0; longestStreak = 0 };
      };
    };
  };

  // Journal Functions
  public shared ({ caller }) func createJournalEntry(content : Text, mood : Mood) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create journal entries");
    };
    let id = generateId("journal_");
    let entry : JournalEntry = {
      id;
      date = Time.now();
      content;
      mood;
    };
    let data = getCurrentUserData(caller);
    data.journalEntries.add(id, entry);
    saveUserData(caller, data);
    id;
  };

  public query ({ caller }) func listJournalEntries() : async [JournalEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list journal entries");
    };
    let data = getCurrentUserData(caller);
    data.journalEntries.values().toArray();
  };

  public shared ({ caller }) func deleteJournalEntry(entryId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete journal entries");
    };
    let data = getCurrentUserData(caller);
    if (not data.journalEntries.containsKey(entryId)) {
      Runtime.trap("Journal entry not found");
    };
    data.journalEntries.remove(entryId);
    saveUserData(caller, data);
  };

  // Goal Functions
  public shared ({ caller }) func createGoal(title : Text, description : Text, targetValue : Nat, unit : Text, deadline : ?Time.Time) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create goals");
    };
    let id = generateId("goal_");
    let goal : Goal = {
      id;
      title;
      description;
      targetValue;
      currentValue = 0;
      unit;
      deadline;
      status = #active;
    };
    let data = getCurrentUserData(caller);
    data.goals.add(id, goal);
    saveUserData(caller, data);
    id;
  };

  public query ({ caller }) func listGoals() : async [Goal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list goals");
    };
    let data = getCurrentUserData(caller);
    data.goals.values().toArray();
  };

  public shared ({ caller }) func updateGoalProgress(goalId : Text, newValue : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update goal progress");
    };
    let data = getCurrentUserData(caller);
    switch (data.goals.get(goalId)) {
      case (null) { Runtime.trap("Goal not found") };
      case (?goal) {
        let updatedGoal = { goal with currentValue = newValue };
        data.goals.add(goalId, updatedGoal);
        saveUserData(caller, data);
      };
    };
  };

  public shared ({ caller }) func deleteGoal(goalId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete goals");
    };
    let data = getCurrentUserData(caller);
    if (not data.goals.containsKey(goalId)) {
      Runtime.trap("Goal not found");
    };
    data.goals.remove(goalId);
    saveUserData(caller, data);
  };

  // Dashboard Summary
  public query ({ caller }) func getDashboardSummary() : async DashboardSummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard");
    };
    let data = getCurrentUserData(caller);

    var todayTasksCount = 0;
    var completedTasksCount = 0;
    for (task in data.tasks.values()) {
      todayTasksCount += 1;
      if (task.completed) {
        completedTasksCount += 1;
      };
    };

    let activeHabitsCount = data.habits.size();

    var habitsCheckedInToday = 0;
    let today = getCurrentDateString();
    for (habit in data.habits.values()) {
      if (habit.completionDates.contains(today)) {
        habitsCheckedInToday += 1;
      };
    };

    var currentJournalMood : ?Mood = null;
    for (entry in data.journalEntries.values()) {
      currentJournalMood := ?entry.mood;
    };

    var activeGoalsCount = 0;
    for (goal in data.goals.values()) {
      switch (goal.status) {
        case (#active) { activeGoalsCount += 1 };
        case (_) {};
      };
    };

    {
      todayTasksCount;
      completedTasksCount;
      activeHabitsCount;
      habitsCheckedInToday;
      currentJournalMood;
      activeGoalsCount;
    };
  };
};
