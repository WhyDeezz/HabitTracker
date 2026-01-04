import { supabase } from "./supabase";

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  micro_identity: string | null;
  habit_type: 'boolean' | 'counter';
  goal: number;
  active_days: string[];
  created_at: string;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  completion_date: string;
  completed: boolean;
}

/**
 * Fetch all habits for the current user.
 * Also fetches today's completion status for each habit.
 */
export const fetchHabitsWithStatus = async () => {
  const today = new Date().toISOString().slice(0, 10);

  const { data: habits, error: habitsError } = await supabase
    .from("habits")
    .select("*")
    .order("created_at", { ascending: true });

  if (habitsError) throw habitsError;
  if (!habits) return [];

  // Fetch completions for TODAY only
  const { data: completions, error: completionsError } = await supabase
    .from("habit_completions")
    .select("habit_id, completed, completion_date")
    .eq("completion_date", today);

  if (completionsError) throw completionsError;

  // Merge habits with their completion status status AND filter by active day
  const currentDayName = new Date().toLocaleDateString('en-US', { weekday: 'short' }); // "Mon", "Tue"...

  return habits
    .filter(habit => {
        // If active_days is missing/undefined, assume daily (backwards compatibility). 
        // Or if it matches current day.
        if (!habit.active_days || habit.active_days.length === 0) return true;
        return habit.active_days.includes(currentDayName);
    })
    .map((habit) => {
    const todayCompletion = completions?.find((c) => c.habit_id === habit.id);
    return {
      id: habit.id,
      name: habit.name,
      microIdentity: habit.micro_identity, // Map snake_case to camelCase
      goal: habit.goal,
      completed: !!todayCompletion?.completed, // UI expects 'completed'
      progress: todayCompletion?.completed ? habit.goal : 0, 
    };
  });
};

export const createHabit = async (habit: {
  name: string;
  micro_identity?: string;
  habit_type?: 'boolean' | 'counter';
  goal: number;
  active_days?: string[];
  reminder_time?: string | null;
}) => {
  const { data, error } = await supabase
    .from("habits")
    .insert({
      name: habit.name,
      micro_identity: habit.micro_identity,
      habit_type: habit.habit_type || 'boolean',
      goal: habit.goal,
      active_days: habit.active_days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      reminder_time: habit.reminder_time,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteHabit = async (habitId: string) => {
  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", habitId);

  if (error) throw error;
};


export const toggleHabitCompletion = async (habitId: string) => {
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) throw new Error("User not found");

  const today = new Date().toISOString().slice(0, 10);

  // Check if already completed
  const { data: existing } = await supabase
    .from("habit_completions")
    .select("*")
    .eq("habit_id", habitId)
    .eq("completion_date", today)
    .maybeSingle();

  if (existing) {
    // If exists, toggle it (or delete it to uncomplete? Let's delete it to 'uncheck' implies cleaner data for simple boolean)
    // Actually, user might want to keep history of 'unchecking'? 
    // Let's just delete the completion row for 'uncomplete' to keep it simple as per requirements.
    const { error } = await supabase
      .from("habit_completions")
      .delete()
      .eq("id", existing.id);
    
    if (error) throw error;
    return false; // Not completed anymore
  } else {
    // Insert completion
    const { error } = await supabase
      .from("habit_completions")
      .insert({
        habit_id: habitId,
        user_id: user.id,
        completion_date: today,
        completed: true,
      });

    if (error) throw error;
    return true; // Completed
  }
};

/**
 * Calculates the current streak based on unique completion dates.
 * A streak is maintained if there is at least one completion for Today OR Yesterday.
 * Then it counts backwards for consecutive days.
 */
export const fetchGlobalStreak = async () => {
  const { data: completions, error } = await supabase
    .from("habit_completions")
    .select("completion_date")
    .order("completion_date", { ascending: false });

  if (error) throw error;
  if (!completions || completions.length === 0) return 0;

  // Get unique dates
  const uniqueDates = Array.from(new Set(completions.map(c => c.completion_date)));
  
  if (uniqueDates.length === 0) return 0;

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  // Check if streak is active (completed today or yesterday)
  const lastCompletion = uniqueDates[0];
  if (lastCompletion !== today && lastCompletion !== yesterday) {
    return 0;
  }

  let streak = 0;
  // Iterate backwards
  for (let i = 0; i < uniqueDates.length; i++) {
    const dateStr = uniqueDates[i];
    
    // Check if this date matches the expected consecutive date
    // (We allow the first date to be today OR yesterday, logic handled above)
    // But for the loop, we just need to ensure the sequence has no gaps > 1 day
    // Actually, simpler: uniqueDates is sorted DESC.
    // uniqueDates[0] is established as valid start.
    
    // Calculate difference in days between this date and previous one (for i > 0)
    if (i > 0) {
      const prevDateStr = uniqueDates[i - 1];
      const prevDate = new Date(prevDateStr);
      const currDateObj = new Date(dateStr);
      
      const diffTime = Math.abs(prevDate.getTime() - currDateObj.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays > 1) {
        break; // Gap found, streak ends
      }
    }
    streak++;
  }

  return streak;
};
