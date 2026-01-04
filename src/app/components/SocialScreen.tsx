
import { useState, useEffect } from "react";
import { UserPlus, Users, Flame, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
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

  // Add Friend State
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [searchCode, setSearchCode] = useState("HABIT-");
  const [foundUser, setFoundUser] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [userCode, setUserCode] = useState<string | null>(null);
  const [searchAttempted, setSearchAttempted] = useState(false);
  
  // Friends List State
  const [friends, setFriends] = useState<any[]>([]);

  const fetchFriends = async () => {
     // Fetch friends with stats using our secure RPC function
     const { data, error } = await supabase
         .rpc('get_friends_with_stats', { current_user_id: (await supabase.auth.getUser()).data.user?.id });
     
     if (error) {
         console.error("Error fetching friends:", error);
     } else if (data) {
         setFriends(data);
     }
  };

  useEffect(() => {
     // Fetch my own friend code
     const fetchMyCode = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data } = await supabase
                .from('profiles')
                .select('friend_code')
                .eq('id', user.id)
                .maybeSingle();
            if (data) setUserCode(data.friend_code);
        }
     };
     fetchMyCode();
     fetchFriends();
  }, []);
  
  // ... (handleOpenAddFriend, handleCloseAddFriend, handleSearch, handleAddFriend remain same)

  const handleOpenAddFriend = () => {
      setSearchCode("HABIT-");
      setFoundUser(null);
      setSearchAttempted(false);
      setShowAddFriend(true);
  };

  const handleCloseAddFriend = () => {
      setShowAddFriend(false);
      setSearchCode("HABIT-");
      setFoundUser(null);
      setSearchAttempted(false);
  };

  const handleSearch = async () => {
      setSearchLoading(true);
      setFoundUser(null);
      setSearchAttempted(true);
      try {
          // Normalize input: ensure uppercase
          const codeToSearch = searchCode.trim().toUpperCase();
          
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('friend_code', codeToSearch)
            .maybeSingle();
          
          if (error) throw error;
          setFoundUser(data);
      } catch (err) {
          console.error("User not found", err);
      } finally {
          setSearchLoading(false);
      }
  };

  const handleAddFriend = async () => {
      if (!foundUser) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      try {
          await supabase.from('friends').insert({
              user_id: user.id,
              friend_id: foundUser.id
          });
          
          handleCloseAddFriend();
          toast.success("Friend added successfully! 🎉");
          fetchFriends(); // Refresh list immediately
      } catch (error) {
          console.error("Error adding friend:", error);
          toast.error("Failed to add friend. Try again.");
      }
  };

  const handleCreateSquad = () => {
      if (friends.length === 0) {
          toast.error("Add some friends first to create a squad!");
          return;
      }
      toast.info("Squad creation coming soon! Stay tuned. 🚀");
      // Logic for squad creation would go here (e.g., opening a multi-select modal)
  };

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
           
           <div className="flex items-center justify-between">
               <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${habitsLeft === 0 ? 'bg-green-500' : 'bg-[#ff5722]'}`} />
                   <p className="text-sm text-[#8a7a6e]">
                       {habitsLeft === 0 
                          ? "All habits done" 
                          : `${habitsLeft} habit${habitsLeft === 1 ? '' : 's'} left`
                       }
                   </p>
               </div>
               
               {userCode && (
                 <div className="bg-[#1a1410] px-2 py-1 rounded text-[10px] border border-[#3d2f26] text-[#8a7a6e] font-mono">
                    {userCode}
                 </div>
               )}
           </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-10">
          <button 
              onClick={handleOpenAddFriend}
              className="bg-white hover:bg-gray-100 text-black font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
              <UserPlus size={18} />
              Add Friend
          </button>
          <button 
              onClick={handleCreateSquad}
              className="bg-[#2a1f19] hover:bg-[#3d2f26] border border-[#3d2f26] text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
              <Users size={18} />
              Create Squad
          </button>
      </div>

      {/* Add Friend Modal Overlay */}
      {showAddFriend && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
              <div className="bg-[#1a1410] border border-[#3d2f26] w-full max-w-sm rounded-3xl p-6 relative">
                  <button 
                      onClick={handleCloseAddFriend}
                      className="absolute right-4 top-4 p-2 text-[#8a7a6e] hover:text-white cursor-pointer"
                  >
                      <X size={20} />
                  </button>
                  
                  <h3 className="text-xl font-bold text-white mb-1">Add Friend</h3>
                  <p className="text-sm text-[#8a7a6e] mb-6">Enter their unique friend code</p>
                  
                  <div className="space-y-4">
                      <div className="flex gap-2">
                        <input 
                            value={searchCode}
                            onChange={(e) => setSearchCode(e.target.value)}
                            placeholder="HABIT-XXXXXX"
                            className="bg-[#2a1f19] border border-[#3d2f26] text-white rounded-xl px-4 py-3 w-full font-mono uppercase focus:outline-none focus:border-[#ff5722]"
                        />
                        <button 
                            onClick={handleSearch}
                            disabled={searchLoading}
                            className="bg-[#ff5722] text-white px-4 rounded-xl font-semibold cursor-pointer disabled:opacity-50"
                        >
                            {searchLoading ? "..." : "Find"}
                        </button>
                      </div>
                      
                      {foundUser && (
                          <div className="bg-[#2a1f19] rounded-xl p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-2 border border-[#3d2f26]">
                              <div>
                                  <p className="font-bold text-white">{foundUser.display_name}</p>
                                  <p className="text-xs text-[#8a7a6e]">@{foundUser.username || "user"}</p>
                              </div>
                              <button 
                                  onClick={handleAddFriend}
                                  className="bg-white text-black text-xs font-bold px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-200"
                              >
                                  Add
                              </button>
                          </div>
                      )}

                      {!foundUser && !searchLoading && searchAttempted && (
                          <p className="text-xs text-center text-[#ff5722]">User not found</p>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Friends List or Empty State */}
      <h1 className="text-sm font-medium text-[#8a7a6e] mb-2 uppercase tracking-wide">Your Friends</h1>

      {friends.length === 0 ? (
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
         <div className="space-y-4 pb-20">
             {friends.map((friend) => (
                <div key={friend.friend_id} className="bg-[#2a1f19] border border-[#3d2f26] rounded-2xl p-4 flex items-center gap-4 shadow-lg animate-in fade-in slide-in-from-bottom-2">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                        {(friend.display_name || friend.username || "?").charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-0.5">
                            <div className="flex items-center gap-2">
                                <h2 className="font-bold text-lg text-white">{friend.display_name}</h2>
                                {friend.streak > 0 && (
                                    <div className="bg-[#ff5722] px-2 py-0.5 rounded-full flex items-center gap-1">
                                        <Flame size={10} fill="white" className="text-white" />
                                        <span className="text-[10px] font-bold text-white">{friend.streak}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                               <div className={`w-2 h-2 rounded-full ${friend.habits_left_count === 0 ? 'bg-green-500' : 'bg-[#ff5722]'}`} />
                               <p className="text-sm text-[#8a7a6e]">
                                   {friend.habits_left_count === 0 
                                      ? "All habits done" 
                                      : `${friend.habits_left_count} habit${friend.habits_left_count === 1 ? '' : 's'} left`
                                   }
                               </p>
                           </div>

                            <div className="bg-[#1a1410] px-2 py-1 rounded text-[10px] border border-[#3d2f26] text-[#8a7a6e] font-mono">
                                {friend.friend_code}
                            </div>
                        </div>
                    </div>
                </div>
             ))}
         </div>
      )}
    </div>
  );
}
