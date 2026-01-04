import { Zap, Brain } from 'lucide-react';

interface MentalModelCardProps {
  category: string;
  quote: string;
}

export function MentalModelCard({ category, quote }: MentalModelCardProps) {
  return (
    <div className="w-full bg-[#faebd7] rounded-3xl p-6 shadow-sm border border-[#e6d0b3]">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 rounded-full bg-white/50 flex items-center justify-center">
            <Zap size={14} className="text-[#d97706]" fill="#d97706" />
        </div>
        <span className="text-xs font-bold text-[#8c7851] uppercase tracking-wider">
            {category}
        </span>
      </div>

      {/* Quote */}
      <div className="mb-6">
        <h3 className="text-xl font-bold text-[#3d2f26] leading-tight font-serif italic">
            "{quote}"
        </h3>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2">
         <div className="w-5 h-5">
             <Brain size={20} className="text-[#e85d75]" fill="#e85d75" />
         </div>
         <span className="text-xs text-[#8a7a6e] font-medium">Mental Models for Habit Mastery</span>
      </div>
    </div>
  );
}
