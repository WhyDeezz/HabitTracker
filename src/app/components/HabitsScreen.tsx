import React from 'react';
import { Flame, Plus, Check, Menu } from 'lucide-react';
import { motion } from 'motion/react';
import { HabitCard } from './HabitCard';
import { MentalModelCard } from './MentalModelCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

interface Habit {
  id: string;
  microIdentity: string | null;
  name: string;
  progress: number;
  goal: number;
  completed: boolean;
}

interface HabitsScreenProps {
  habits: Habit[];
  streak: number;
  userName: string;
  onCompleteHabit: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onNavigate: (screen: 'habits' | 'create' | 'profile' | 'social') => void;
}

export function HabitsScreen({ habits, streak, userName, onCompleteHabit, onDeleteHabit, onNavigate }: HabitsScreenProps) {
  const hasIncompleteHabits = habits.some(h => !h.completed);

  // Random Rotation on Mount (changes every time you visit)
  const [dailyModel, setDailyModel] = React.useState(MENTAL_MODELS[0]);
  
  React.useEffect(() => {
     const randomIndex = Math.floor(Math.random() * MENTAL_MODELS.length);
     setDailyModel(MENTAL_MODELS[randomIndex]);
  }, []);

  // Delete State
  const [habitToDelete, setHabitToDelete] = React.useState<string | null>(null);

  const confirmDelete = () => {
    if (habitToDelete) {
        onDeleteHabit(habitToDelete);
        setHabitToDelete(null);
    }
  };

  return (
    <div className="px-5 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-500" />
          <div>
            <p className="text-sm text-[#b5a79a]">Welcome back,</p>
            <p className="font-medium">{userName}</p>
          </div>
        </div>
        <button 
          onClick={() => onNavigate('profile')}
          className="p-2 -mr-2 hover:bg-[#2a1f19] rounded-lg text-[#8a7a6e] hover:text-white transition-colors cursor-pointer"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Streak Section */}
      <div className="flex flex-col items-center mb-8">
        <motion.div 
          className="mb-4"
          animate={hasIncompleteHabits ? {
            scale: [1, 1.05, 1],
          } : {}}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Flame size={64} className="text-[#ff5722]" fill="#ff5722" />
        </motion.div>
        <h1 className="text-3xl font-bold mb-2">{streak} Day Streak</h1>
        <p className="text-[#b5a79a]">Keep the fire burning!</p>
      </div>

      {/* Date & Weekly Status */}
      <div className="mb-8">
        <div className="flex items-end justify-between mb-4">
             <div>
                 <p className="text-xs font-medium text-[#ff5722] uppercase tracking-wider mb-1">
                    {new Date().getFullYear()}
                 </p>
                 <h2 className="text-2xl font-bold text-white leading-none">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                 </h2>
             </div>
             {/* Completion Status Badge */}
             {habits.length > 0 && !hasIncompleteHabits && (
                 <div className="bg-[#ff5722]/20 text-[#ff5722] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 animate-in fade-in slide-in-from-right-4">
                     <Flame size={12} fill="#ff5722" />
                     DAY COMPLETE
                 </div>
             )}
        </div>

        {/* Weekly Calendar Row */}
        <div className="flex justify-between items-center bg-[#2a1f19]/50 p-4 rounded-2xl border border-[#3d2f26]">
          {Array.from({ length: 7 }).map((_, i) => {
              const date = new Date();
              date.setDate(date.getDate() - (6 - i));
              
              const isToday = i === 6;
              const dayName = date.toLocaleDateString('en-US', { weekday: 'narrow' });
              const dayNum = date.getDate();
              
              const isTodayDone = isToday && !hasIncompleteHabits && habits.length > 0;
              
              return (
                  <div key={i} className="flex flex-col items-center gap-2">
                      <span className="text-[10px] text-[#8a7a6e] font-medium">{dayName}</span>
                      <div 
                        className={`
                            w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-500
                            ${isToday 
                                ? (isTodayDone 
                                    ? 'bg-[#ff5722] text-white shadow-[0_0_15px_rgba(255,87,34,0.5)] scale-110' 
                                    : 'bg-white text-black scale-110')
                                : 'bg-[#3d2f26] text-[#8a7a6e]'
                            }
                        `}
                      >
                          {isTodayDone ? <Check size={14} strokeWidth={4} /> : dayNum}
                      </div>
                  </div>
              );
          })}
        </div>
      </div>

      {/* Today's Focus Label */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Today's Focus</h2>
        <span className="text-sm text-[#ff5722]">{habits.filter(h => !h.completed).length} Remaining</span>
      </div>

      {/* Habit Cards */}
      <div className="space-y-4 mb-8">
        {habits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 text-[#ffe8d6]">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                    </svg>
                </div>
                <h3 className="text-xl font-semibold text-[#ffe8d6] mb-2">Start your journey</h3>
                <p className="text-[#8a7a6e] max-w-[200px]">
                    Add your first daily habit to begin building your streak
                </p>
            </div>
        ) : (
            habits.map((habit) => (
            <HabitCard
                key={habit.id}
                habit={habit}
                onComplete={() => onCompleteHabit(habit.id)}
                onDelete={() => setHabitToDelete(habit.id)} 
            />
            ))
        )}
      </div>

      {/* Add Habit Button */}
      <button
        onClick={() => onNavigate('create')}
        className="w-full bg-[#2a1f19] hover:bg-[#3d2f26] border border-[#3d2f26] rounded-2xl p-4 flex items-center justify-center gap-2 transition-colors mb-6 cursor-pointer"
      >
        <Plus size={20} className="text-[#ff5722]" />
        <span className="text-[#b5a79a]">Add New Habit</span>
      </button>

      {/* Mental Models Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Daily Mental Model</h2>
        </div>
        
        <MentalModelCard 
           category={dailyModel.category}
           quote={dailyModel.quote}
        />
      </div>

      {/* Alert Dialog */}
      <AlertDialog open={!!habitToDelete} onOpenChange={(open) => !open && setHabitToDelete(null)}>
        <AlertDialogContent className="bg-[#2a1f19] border-[#3d2f26] text-[#ffe8d6]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Habit?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8a7a6e]">
              This will permanently delete this habit. Your historical streak will be preserved, but today's progress for this habit will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[#3d2f26] text-[#b5a79a] hover:bg-[#3d2f26] hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-500 hover:bg-red-600 text-white border-0">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// DATA: 13 Mental Models for Rotation
const MENTAL_MODELS = [
    // Category A: The "Elastic" mindset
    { category: "ELASTIC MINDSET", quote: "Bad day? Just do the Mini version. One pushup is better than zero." },
    { category: "ELASTIC MINDSET", quote: "Don't break the chain. If you can't run a mile, walk a block." },
    { category: "ELASTIC MINDSET", quote: "Focus on the identity, not the outcome. Today, you are a person who doesn't miss." },
    { category: "ELASTIC MINDSET", quote: "A 10-minute workout beats the 60-minute workout you didn't do." },
    
    // Category B: The "Two-Day Rule"
    { category: "THE TWO-DAY RULE", quote: "Missing once is an accident. Missing twice is the start of a new habit. Don't miss today." },
    { category: "THE TWO-DAY RULE", quote: "Your streak isn't a number; it's a momentum. If it falls to 0, pick it up immediately." },
    { category: "THE TWO-DAY RULE", quote: "Life happens. Use your Streak Freeze wisely, but never miss two days in a row." },
    
    // Category C: Habit Stacking
    // Removed the "placeholder" style quote as requested
    { category: "HABIT STACKING", quote: "Design your environment. Make the cue for your habit impossible to miss." },
    { category: "HABIT STACKING", quote: "Small habits + Consistency + Time = Radical Transformation." },
    
    // Category D: Social Accountability
    { category: "SOCIAL ACCOUNTABILITY", quote: "Your friends are watching. Show them what showing up looks like." },
    { category: "SOCIAL ACCOUNTABILITY", quote: "Accountability is the shortcut to willpower. Check in so they don't have to nudge you." },
    { category: "SOCIAL ACCOUNTABILITY", quote: "A shared habit is twice as likely to stick. Invite a 'Streak Partner' today." },
    
    // Extra to make 13/Rotation
    { category: "THE 1% RULE", quote: "Improving by 1% everyday results in being 37x better by the end of the year." }
];