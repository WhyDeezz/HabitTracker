import { useState } from "react";
import { UserPlus, Users, Flame } from "lucide-react";
import type { AppScreen } from "../App";

interface SocialScreenProps {
  onNavigate: (screen: AppScreen) => void;
  habits: any[];
  streak: number;
  userName: string;
}

export function SocialScreen({ onNavigate, habits, streak, userName }: SocialScreenProps) {
  // Logic to calculate habits left
  const habitsLeft = habits.filter(h => !h.completed).length;

  return (
    <div className="px-5 pt-8 min-h-screen relative">
      <h1 className="text-sm font-medium text-[#8a7a6e] mb-2 uppercase tracking-wide">You</h1>
      
      {/* User Card */}
      <div className="bg-[#2a1f19] border border-[#3d2f26] rounded-2xl p-4 flex items-center gap-4 mb-6 shadow-lg">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-[#ff5722] flex items-center justify-center text-white font-bold text-lg shadow-[0_0_10px_rgba(255,87,34,0.3)]">
           {userName.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1">
           <div className="flex items-center gap-2 mb-0.5">
               <h2 className="font-bold text-lg text-white">{userName}</h2>
               {/* Streak Badge */}
               <div className="bg-[#ff5722] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Flame size={12} fill="white" className="text-white" />
                  <span className="text-xs font-bold text-white">{streak}</span>
               </div>
           </div>
           
           <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${habitsLeft === 0 ? 'bg-green-500' : 'bg-[#ff5722]'}`} />
               <p className="text-sm text-[#8a7a6e]">
                   {habitsLeft === 0 
                      ? "All habits done" 
                      : `${habitsLeft} habit${habitsLeft === 1 ? '' : 's'} left`
                   }
               </p>
           </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-10">
          <button className="bg-white hover:bg-gray-100 text-black font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer">
              <UserPlus size={18} />
              Add Friend
          </button>
          <button className="bg-[#2a1f19] hover:bg-[#3d2f26] border border-[#3d2f26] text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer">
              <Users size={18} />
              Create Squad
          </button>
      </div>

      {/* Friends List or Empty State */}
      {/* For now, we assume empty as per design request, but ready for logic */}
      {true ? ( // replacing 'true' with 'friends.length === 0' later
        <div className="flex flex-col items-center justify-center mt-12 text-center">
            <div className="mb-4 bg-[#2a1f19] p-4 rounded-3xl inline-flex shadow-lg shadow-purple-900/10">
                <Users size={48} className="text-purple-500" fill="currentColor" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Add some accountability buddies</h3>
            <p className="text-[#8a7a6e] max-w-[250px] mx-auto leading-relaxed">
               Invite friends to stay motivated together
            </p>
        </div>
      ) : (
         <div className="text-center text-[#8a7a6e]">Friends list goes here...</div>
      )}
    </div>
  );
}
