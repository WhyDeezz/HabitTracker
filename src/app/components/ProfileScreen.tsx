import {
  Bell,
  UserPlus,
  LogOut,
  Trash2,
  ChevronRight,
  Pencil,
  Check,
  X,
} from "lucide-react";
import * as Switch from "@radix-ui/react-switch";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import { fetchGlobalStreak } from "../lib/habits";

import type { AppScreen } from "../App";

interface ProfileScreenProps {
  onNavigate: (screen: AppScreen) => void;
  session: any;
}

interface Profile {
  id: string;
  display_name: string;
  username: string | null;
  friend_code: string | null;
}

export function ProfileScreen({ onNavigate, session }: ProfileScreenProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [errorEvent, setErrorEvent] = useState<string | null>(null);

  /* ---------------------------
     LOAD PROFILE + STREAK
  ---------------------------- */
  useEffect(() => {
    const loadProfile = async (): Promise<void> => {
      const user = session?.user;

      if (!user) {
          console.log('No user session passed to Profile.');
          setLoading(false);
          return;
      }

      // If we already have a profile from parent, we don't need to show loading spinner
      if (!profile) {
          setLoading(true);
      }
      setErrorEvent(null);

      try {
          // If we already have profile data, we can just fetch streak.
          // But to be safe on re-mounts or refreshes, we might re-fetch profile silently.
          // Let's re-fetch to keep sync.
          
          const { data: profileData, error: fetchError } = await supabase
            .from("profiles")
            .select("id, display_name, username, friend_code")
            .eq("id", user.id)
            .maybeSingle();

          if (fetchError) throw fetchError;

          if (profileData) {
            setProfile(profileData);
          } else {
            // Profile missing. Create now.
            const generateFriendCode = () => {
                const chars = '0123456789';
                let result = 'HABIT-';
                for (let i = 0; i < 6; i++) {
                    result += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                return result;
            };

            const newProfile = {
                id: user.id,
                display_name: user.user_metadata.full_name || user.email?.split('@')[0] || "User",
                username: user.email?.split('@')[0] || null,
                friend_code: generateFriendCode() 
            };
            
            // Optimistic update
            setProfile(newProfile);
            
            // Persist to DB
            const { error: insertError } = await supabase
                .from("profiles")
                .upsert(newProfile)
                .select()
                .single();
                
            if (insertError) {
                 console.error("Error creating profile:", insertError);
            }
          }

          const currentStreak = await fetchGlobalStreak();
          setStreak(currentStreak);

      } catch (err: any) {
          console.error("Error loading profile:", err);
          if (!profile) {
              setErrorEvent(err.message || "Failed to load profile");
          }
      } finally {
          setLoading(false);
      }
    };

    // Always load to refresh streak and sync profile
    loadProfile();
  }, [session]); // Removed session dependency to avoid loop if object ref changes, but logic needs user. user is inside session.

  const handleLogout = async (): Promise<void> => {
    console.log("Logout clicked - starting aggressive sequence");
    toast.info("Signing out...");

    // 1. Define the forced exit strategy
    const forceExit = () => {
        console.log("Forcing exit...");
        // Nuclear option: clear potential Supabase keys
        localStorage.clear(); 
        window.location.reload();
    };

    // 2. Set failure timeout (2 seconds)
    const timeoutId = setTimeout(forceExit, 2000);

    try {
        // 3. Attempt standard signout
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        
        console.log("Standard signout success");
        clearTimeout(timeoutId); // Cancel force exit
        window.location.reload(); // Reload immediately cleanly

    } catch (error) {
        console.error("Signout error/hang:", error);
        // Fallthrough to forceExit via timeout or immediate call
        forceExit();
    }
  };

  const handleDeleteAccount = async (): Promise<void> => {
    const confirmed = window.confirm(
      "This will permanently delete your account and all data. Continue?"
    );
    if (!confirmed) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    await supabase.from("profiles").delete().eq("id", user.id);
    await supabase.auth.signOut();
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");

  const startEditing = () => {
    setEditName(profile?.display_name || "");
    setIsEditing(true);
  };

  const saveProfile = async () => {
    if (!profile) return;
    try {
        const { error } = await supabase
            .from("profiles")
            .update({ display_name: editName })
            .eq("id", profile.id);

        if (error) throw error;
        
        // Update both passed prop (via callback) and optimistic
        setProfile({ ...profile, display_name: editName });
        setIsEditing(false);
    } catch (err) {
        console.error("Error updating profile:", err);
        alert("Failed to update profile");
    }
  };

  const cancelEditing = () => {
      setIsEditing(false);
  };

  if (loading) {
      return (
        <div className="min-h-screen bg-[#1a1410] flex items-center justify-center text-white flex-col gap-4">
            <div className="w-8 h-8 rounded-full border-2 border-[#ff5722] border-t-transparent animate-spin"/>
            <p className="text-sm text-[#8a7a6e]">Loading Profile...</p>
        </div>
      );
  }

  if (errorEvent) {
       return (
        <div className="min-h-screen bg-[#1a1410] flex items-center justify-center text-white flex-col gap-4 p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mb-2">
                <Trash2 size={24} />
            </div>
            <h2 className="text-xl font-bold">Something went wrong</h2>
            <p className="text-[#8a7a6e] mb-4">{errorEvent}</p>
            <button 
                onClick={() => window.location.reload()}
                className="bg-[#2a1f19] text-white px-6 py-2 rounded-xl border border-[#3d2f26] hover:bg-[#3d2f26] transition-colors"
                title="Reload"
            >
                Reload
            </button>
        </div>
      );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-6">
        <button
          onClick={() => onNavigate("habits")}
          className="p-2 hover:bg-[#2a1f19] rounded-lg transition-colors cursor-pointer"
        >
          <X size={24} />
        </button>
        <h1 className="text-xl font-semibold">Profile & Settings</h1>
        <div className="w-10" />
      </div>

      <div className="px-5 pb-6">
        {/* Profile Section */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-pink-500" />
            {!isEditing && (
                <button 
                    onClick={startEditing}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-[#ff5722] rounded-full flex items-center justify-center border-2 border-[#1a1410] cursor-pointer"
                >
                  <Pencil size={14} className="text-white" />
                </button>
            )}
          </div>
          
          {isEditing ? (
              <div className="flex flex-col items-center gap-3 w-full max-w-[200px] animate-in fade-in zoom-in duration-200">
                  <input 
                      autoFocus
                      className="w-full bg-transparent border-b-2 border-[#ff5722] text-2xl font-bold text-center text-white pb-1 focus:outline-none placeholder-white/20"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Your Name"
                  />
                  <div className="flex items-center gap-3">
                    <button 
                        onClick={cancelEditing} 
                        className="p-2 rounded-full bg-[#2a1f19] text-[#8a7a6e] hover:bg-[#3d2f26] hover:text-white transition-all cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                    <button 
                        onClick={saveProfile} 
                        className="p-2 rounded-full bg-[#ff5722] text-white hover:bg-[#ff6b3d] shadow-lg shadow-orange-500/20 transition-all cursor-pointer"
                    >
                        <Check size={18} strokeWidth={3} />
                    </button>
                  </div>
              </div>
          ) : (
            <h2 className="text-2xl font-bold mb-1">
                {profile.display_name}
            </h2>
          )}

          <p className="text-[#8a7a6e]">
            @{profile.username ?? profile.display_name.toLowerCase().replace(/\s+/g, '')}
          </p>

          {profile.friend_code && (
             <div className="mt-3 bg-[#2a1f19] px-3 py-1.5 rounded-xl border border-[#3d2f26] flex items-center gap-2">
                <span className="text-[10px] text-[#8a7a6e] uppercase tracking-wider font-bold">Code</span>
                <span className="text-[#ff5722] font-mono font-bold text-sm tracking-wide">{profile.friend_code}</span>
             </div>
          )}
        </div>

        {/* Current Streak */}
        <div className="bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] rounded-2xl p-6 mb-6 text-center">
          <p className="text-sm text-white/80 mb-2 uppercase tracking-wide">
            Current Streak
          </p>
          <p className="text-5xl font-bold mb-2">{streak}</p>
          <p className="text-white/90">Days on fire 🔥</p>
        </div>

        {/* Preferences */}
        <div className="mb-6">
          <h3 className="text-xs text-[#8a7a6e] uppercase tracking-wide mb-3 px-1">
            Preferences
          </h3>
          <div className="bg-[#2a1f19] rounded-2xl overflow-hidden divide-y divide-[#3d2f26]">
            <div className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#ff5722]/20 flex items-center justify-center">
                  <Bell size={20} className="text-[#ff5722]" />
                </div>
                <span>Push Notifications</span>
              </div>
              <Switch.Root
                checked={notificationsEnabled}
                onCheckedChange={async (checked) => {
                    if (checked) {
                        const permission = await Notification.requestPermission();
                        if (permission === 'granted') {
                            setNotificationsEnabled(true);
                            toast.success("Notifications enabled!", {
                                description: "You'll receive reminders for your habits."
                            });
                        } else {
                            setNotificationsEnabled(false);
                            toast.error("Permission denied", {
                                description: "Please enable notifications in your browser settings."
                            });
                        }
                    } else {
                        setNotificationsEnabled(false);
                        toast.info("Notifications disabled");
                    }
                }}
                className="w-11 h-6 bg-[#3d2f26] rounded-full relative data-[state=checked]:bg-[#ff5722]"
              >
                <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
              </Switch.Root>
            </div>

            <button className="w-full flex items-center justify-between p-4 hover:bg-[#3d2f26]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <UserPlus size={20} className="text-green-500" />
                </div>
                <span>Invite a friend</span>
              </div>
              <ChevronRight size={20} className="text-[#8a7a6e]" />
            </button>
          </div>
        </div>

        {/* Account */}
        <div>
          <h3 className="text-xs text-[#8a7a6e] uppercase tracking-wide mb-3 px-1">
            Account
          </h3>
          <div className="bg-[#2a1f19] rounded-2xl overflow-hidden divide-y divide-[#3d2f26]">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between p-4 hover:bg-[#3d2f26]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <LogOut size={20} className="text-blue-500" />
                </div>
                <span>Logout</span>
              </div>
              <ChevronRight size={20} className="text-[#8a7a6e]" />
            </button>

            <button
              onClick={handleDeleteAccount}
              className="w-full flex items-center justify-between p-4 hover:bg-[#3d2f26]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                  <Trash2 size={20} className="text-red-500" />
                </div>
                <span className="text-red-500">Delete account</span>
              </div>
            </button>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-xs text-[#8a7a6e]">Accountability Board v1.0.6</p>
        </div>
      </div>
    </div>
  );
}