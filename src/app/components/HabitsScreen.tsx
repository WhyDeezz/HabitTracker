import { Flame, Plus, Check, Menu } from 'lucide-react';
import { motion } from 'motion/react';
import { HabitCard } from './HabitCard';
import { MentalModelCard } from './MentalModelCard';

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
          className="p-2 -mr-2 hover:bg-[#2a1f19] rounded-lg text-[#8a7a6e] hover:text-white transition-colors"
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
              // Adjust so it shows surrounding week or just last 7 days? 
              // Let's show current week (Mon-Sun) or just last 6 days + today?
              // User said "how long the streak has been going". 
              // Let's do a simple "Last 6 days + Today" for context.
              date.setDate(date.getDate() - (6 - i));
              
              const isToday = i === 6;
              const dayName = date.toLocaleDateString('en-US', { weekday: 'narrow' });
              const dayNum = date.getDate();
              
              // Logic: specific style for Today if all done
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
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onComplete={() => onCompleteHabit(habit.id)}
            onDelete={() => onDeleteHabit(habit.id)}
          />
        ))}
      </div>

      {/* Add Habit Button */}
      <button
        onClick={() => onNavigate('create')}
        className="w-full bg-[#2a1f19] hover:bg-[#3d2f26] border border-[#3d2f26] rounded-2xl p-4 flex items-center justify-center gap-2 transition-colors mb-6"
      >
        <Plus size={20} className="text-[#ff5722]" />
        <span className="text-[#b5a79a]">Add New Habit</span>
      </button>

      {/* Mental Models Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Mental Models</h2>
          <button className="text-sm text-[#ff5722]">View All</button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
          <MentalModelCard
            image="https://images.unsplash.com/photo-1547476547-82f7fbe9988f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGlkZW50aXR5JTIwbWluZHNldHxlbnwxfHx8fDE3Njc0NTM5ODR8MA&ixlib=rb-4.1.0&q=80&w=400"
            duration="2 min read"
            title="Identity Shifting"
            subtitle="How to become the person who naturally does the habit"
          />
          <MentalModelCard
            image="https://images.unsplash.com/photo-1752485290014-67e3cccfcd11?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZW52aXJvbm1lbnQlMjBjYWxtfGVufDF8fHx8MTc2NzQ1Mzk4NHww&ixlib=rb-4.1.0&q=80&w=400"
            duration="3 min read"
            title="Environment Design"
            subtitle="Design your space to make habits inevitable"
          />
        </div>
      </div>
    </div>
  );
}