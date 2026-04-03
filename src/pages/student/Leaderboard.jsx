import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Crown, TrendingUp, Flame, Star, Award, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { learningService } from '../../services/api';

const STATIC_COMPETITORS = [
  { id: 'c1', name: 'Alice Smith', xp: 4200, streak: 8, badges: 12, level: 'Intermediate' },
  { id: 'c2', name: 'Bob Johnson', xp: 3800, streak: 5, badges: 6, level: 'Advanced' },
  { id: 'c3', name: 'Emma Wilson', xp: 3500, streak: 14, badges: 9, level: 'Beginner' },
  { id: 'c4', name: 'Michael Brown', xp: 3100, streak: 3, badges: 7, level: 'Intermediate' },
  { id: 'c5', name: 'Sophia Garcia', xp: 2900, streak: 7, badges: 5, level: 'Beginner' },
  { id: 'c6', name: 'James Lee', xp: 2700, streak: 2, badges: 4, level: 'Intermediate' },
  { id: 'c7', name: 'Olivia Taylor', xp: 2500, streak: 9, badges: 6, level: 'Advanced' },
];

const Leaderboard = () => {
  const { user } = useAuth();
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRank, setUserRank] = useState(0);
  const [userXP, setUserXP] = useState(0);

  useEffect(() => {
    const fetchRankings = async () => {
      if (!user?.email) return;
      try {
        const results = await learningService.getResults(user.email);
        const allUsers = await adminService.getSystemUsers();
        
        // XP Calculation for current user
        const totalXP = results.reduce((sum, r) => sum + parseInt(r.score), 0) * 10;
        setUserXP(totalXP);

        const userData = {
          id: 'current-user',
          name: user.displayName || 'You',
          xp: totalXP,
          streak: parseInt(localStorage.getItem('user_streak') || '0'),
          badges: results.filter(r => parseInt(r.score) >= 80).length,
          level: totalXP > 2000 ? 'Advanced' : totalXP > 500 ? 'Intermediate' : 'Beginner',
          isUser: true
        };

        // Combine current user with other system users
        const otherUsers = allUsers
          .filter(u => u.email !== user.email)
          .map(u => ({
            id: u.id,
            name: u.name,
            xp: u.score * 10,
            streak: 3, // Mock
            badges: u.courses * 2,
            level: u.level,
            isUser: false
          }));

        const combined = [...otherUsers, userData, ...STATIC_COMPETITORS]
          .sort((a, b) => b.xp - a.xp);
          
        const finalRankings = combined.map((player, index) => ({ ...player, rank: index + 1 }));
        
        setRankings(finalRankings);
        setUserRank(finalRankings.find(p => p.isUser).rank);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRankings();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="animate-spin text-indigo-600" size={48} />
      </div>
    );
  }

  const topThree = rankings.slice(0, 3);
  const rest = rankings.slice(3);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        
        <div className="text-center mb-16">
          <div className="inline-flex p-5 bg-amber-100 dark:bg-amber-900/30 rounded-[2rem] text-amber-600 dark:text-amber-400 mb-6 shadow-xl shadow-amber-100/50 dark:shadow-none">
            <Trophy size={48} />
          </div>
          <h1 className="text-5xl font-black text-gray-800 dark:text-white mb-3 tracking-tight">Global Rankings</h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">Compete with {rankings.length}+ learners worldwide.</p>
        </div>

        {/* Podium */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 relative">
          {/* Rank 2 */}
          {topThree[1] && (
            <div className={`bg-white dark:bg-gray-800 p-8 rounded-[3rem] shadow-sm border-b-8 border-gray-200 text-center order-2 md:order-1 self-end min-h-[260px] flex flex-col justify-center transition-all hover:shadow-2xl ${topThree[1].isUser ? 'ring-4 ring-indigo-500/20' : ''}`}>
              <div className="relative inline-block mb-4">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 flex items-center justify-center rounded-[1.5rem] text-3xl font-black mx-auto border-2 border-gray-200 text-gray-400 capitalize">
                  {topThree[1].name.charAt(0)}
                </div>
                <Medal className="absolute -bottom-2 -right-2 text-gray-400 bg-white dark:bg-gray-800 rounded-full p-0.5" size={32} />
              </div>
              <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-tight text-lg leading-tight">{topThree[1].name}</h3>
              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-black mt-2">{topThree[1].xp.toLocaleString()} XP</p>
            </div>
          )}

          {/* Rank 1 */}
          {topThree[0] && (
            <div className={`bg-white dark:bg-gray-800 p-10 rounded-[3.5rem] shadow-2xl border-b-8 border-amber-400 text-center order-1 md:order-2 scale-110 z-10 min-h-[320px] flex flex-col justify-center ring-8 ring-amber-50 dark:ring-amber-900/20 transition-all hover:shadow-amber-200/50 ${topThree[0].isUser ? 'ring-indigo-500/30' : ''}`}>
              <div className="relative inline-block mb-6">
                <div className="w-24 h-24 bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center rounded-[2rem] text-5xl font-black mx-auto border-4 border-amber-400 text-amber-500 capitalize">
                  {topThree[0].name.charAt(0)}
                </div>
                <Crown className="absolute -top-10 left-1/2 -translate-x-1/2 text-amber-500 animate-bounce" size={48} />
              </div>
              <h3 className="text-2xl font-black text-gray-800 dark:text-white uppercase tracking-tight leading-none">{topThree[0].name}</h3>
              <div className="flex items-center justify-center space-x-2 text-indigo-600 dark:text-indigo-400 mt-3">
                <Award size={24} />
                <span className="font-black text-2xl uppercase">{topThree[0].xp.toLocaleString()} XP</span>
              </div>
            </div>
          )}

          {/* Rank 3 */}
          {topThree[2] && (
            <div className={`bg-white dark:bg-gray-800 p-8 rounded-[3rem] shadow-sm border-b-8 border-amber-700 text-center order-3 md:order-3 self-end min-h-[260px] flex flex-col justify-center transition-all hover:shadow-2xl ${topThree[2].isUser ? 'ring-4 ring-indigo-500/20' : ''}`}>
              <div className="relative inline-block mb-4">
                <div className="w-20 h-20 bg-amber-50 dark:bg-gray-700 flex items-center justify-center rounded-[1.5rem] text-3xl font-black mx-auto border-2 border-amber-700 text-amber-900 capitalize">
                  {topThree[2].name.charAt(0)}
                </div>
                <Medal className="absolute -bottom-2 -right-2 text-amber-700 bg-white dark:bg-gray-800 rounded-full p-0.5" size={32} />
              </div>
              <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-tight text-lg leading-tight">{topThree[2].name}</h3>
              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-black mt-2">{topThree[2].xp.toLocaleString()} XP</p>
            </div>
          )}
        </div>

        {/* List */}
        <div className="bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700 mb-12">
          <div className="p-8 border-b border-gray-50 dark:border-gray-700">
             <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Global Challenger Pool</h4>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-700">
            {rest.map((player) => (
              <div 
                key={player.id} 
                className={`flex items-center justify-between p-8 transition-colors group ${player.isUser ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                <div className="flex items-center space-x-10">
                  <span className={`w-10 text-center font-black text-xl ${player.isUser ? 'text-indigo-600' : 'text-gray-300'}`}>#{player.rank}</span>
                  <div className="flex items-center space-x-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-transform group-hover:scale-110 capitalize ${player.isUser ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-700 text-indigo-600'}`}>
                      {player.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className={`font-black uppercase tracking-tight text-lg ${player.isUser ? 'text-indigo-900 dark:text-white' : 'text-gray-800 dark:text-gray-200'}`}>
                        {player.name} {player.isUser && <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full ml-2">YOU</span>}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">{player.level} ELITE</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-12">
                  <div className="flex flex-col items-end">
                    <div className="text-xl font-black text-gray-800 dark:text-white leading-none">{player.xp.toLocaleString()}</div>
                    <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">XP Points</span>
                  </div>
                  <ChevronRight size={20} className="text-gray-200 group-hover:text-indigo-400 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky User Summary */}
        <div className="p-8 bg-indigo-600 text-white rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-indigo-200 dark:shadow-none animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="flex items-center space-x-8 mb-6 md:mb-0">
            <div className="bg-white/20 p-5 rounded-[1.5rem] font-black text-2xl uppercase tracking-tighter">Rank #{userRank}</div>
            <div>
              <p className="font-black text-xl uppercase tracking-tight">Level {userXP > 1000 ? 'Master' : 'Rising Star'}</p>
              <p className="text-indigo-200 text-sm font-medium mt-1">You are outperforming <span className="font-black text-white">82%</span> of beginners this week!</p>
            </div>
          </div>
          <div className="flex space-x-4">
             <div className="text-center bg-white/10 px-6 py-3 rounded-2xl">
                <div className="text-lg font-black">{userXP.toLocaleString()}</div>
                <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Total XP</div>
             </div>
             <div className="text-center bg-white/10 px-6 py-3 rounded-2xl">
                <div className="text-lg font-black">{rankings.find(p => p.isUser)?.badges || 0}</div>
                <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Badges</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
