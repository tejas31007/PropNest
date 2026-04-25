'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, LogOut, 
  Search, Bell, Settings, BadgeCheck, CheckCircle2,
  Banknote, MapPin, History, RefreshCw, Sparkles
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

export default function AdminAiSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // AI Central Control States
  const [listingAiOn, setListingAiOn] = useState(true);
  const [threshold, setThreshold] = useState(85);
  
  const [pricingAiOn, setPricingAiOn] = useState(true);
  
  const [scoringAiOn, setScoringAiOn] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/admin/login');
    }
  }, [user, isAuthenticated, router]);

  // Recalculation Effect logic
  useEffect(() => {
      let interval: NodeJS.Timeout;
      if (isRecalculating) {
         interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsRecalculating(false);
                    toast.success('All 1,247 property scores updated successfully against newest ML node bounds.');
                    return 0;
                }
                return prev + 5; // increment quickly for UX purposes
            });
         }, 100);
      }
      return () => clearInterval(interval);
  }, [isRecalculating]);

  if (!isMounted || !user) return null;

  // Handlers
  const handleToggle = (setter: React.Dispatch<React.SetStateAction<boolean>>, name: string, currentState: boolean) => {
      setter(!currentState);
      if (!currentState) {
         toast.success(`${name} Engine spin up initiated.`);
      } else {
         toast.error(`${name} Engine terminated.`);
      }
  };

  const handleRecalculate = () => {
      if (isRecalculating) return;
      setProgress(0);
      setIsRecalculating(true);
  };

  // Reusable System Toggle Component
  const ToggleSwitch = ({ isOn, onToggle }: { isOn: boolean, onToggle: () => void }) => (
      <div 
        onClick={onToggle}
        className={`w-14 h-7 rounded-full relative p-1 cursor-pointer transition-colors shadow-inner ${isOn ? 'bg-emerald-500' : 'bg-gray-300'}`}
      >
         <div className={`w-5 h-5 bg-white rounded-full absolute top-1 shadow-sm transition-transform duration-300 ${isOn ? 'right-1 translate-x-0' : 'left-1 translate-x-0'}`}></div>
      </div>
  );

  return (
    <ProtectedRoute allowedRoles={['admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827] overflow-x-hidden">
      <AdminSidebar />
      
      <main className="ml-[260px] relative min-h-screen pb-20">
         
         <header className="sticky top-0 w-full px-10 py-5 bg-white/70 backdrop-blur-2xl flex justify-between items-center z-40 shadow-sm border-b border-white/50">
            <div className="flex items-center gap-4 hidden">
               {/* Hide search contextually per design visual */}
            </div>
            <div className="flex-1 max-w-xl relative">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 font-black" />
               <input 
                 className="w-full pl-12 pr-6 py-2.5 bg-gray-50/50 border-none rounded-full focus:ring-2 focus:ring-[#0087EB]/20 focus:bg-white outline-none text-sm font-bold text-[#111827]" 
                 placeholder="Search global AI parameters..." 
               />
            </div>
            
            <div className="flex items-center gap-4">
               <button className="text-gray-500 hover:bg-gray-100 p-2.5 rounded-full transition-colors active:scale-90 relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-2.5 right-3 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
               </button>
               <button className="text-gray-500 hover:bg-gray-100 p-2.5 rounded-full transition-colors">
                  <Settings className="w-5 h-5" />
               </button>
               <div className="w-9 h-9 rounded-full bg-slate-800 text-white flex items-center justify-center font-black shadow-sm ml-2 ring-2 ring-white">AR</div>
            </div>
         </header>

         {/* Content Engine */}
         <div className="p-10 max-w-6xl space-y-10">
            
            <div className="flex items-end justify-between">
               <div>
                  <h1 className="text-5xl font-black text-[#111827] tracking-tight mb-2">AI Control Panel</h1>
                  <p className="text-xl text-gray-600 font-bold tracking-tight">Configure and track native neural-net evaluation pipelines natively.</p>
               </div>
               <div className="mb-2 bg-emerald-50 text-emerald-700 border border-emerald-100 px-5 py-2.5 rounded-full text-sm font-black flex items-center shadow-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2.5 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                  All Subsystems Active
               </div>
            </div>

            {/* SECTION 1: AI LISTING REVIEWER */}
            <section className="bg-white/80 backdrop-blur-3xl rounded-3xl p-8 border border-white shadow-[0_20px_40px_rgba(0,0,0,0.03)]">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-2xl bg-[#0087EB]/10 flex items-center justify-center text-[#0087EB]">
                        <BadgeCheck className="w-7 h-7" />
                     </div>
                     <h2 className="text-2xl font-black text-[#111827]">AI Listing Review Array</h2>
                  </div>
                  <div className="flex items-center gap-4 bg-gray-50 px-5 py-3 rounded-2xl border border-gray-100">
                     <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Network Status</span>
                     <ToggleSwitch isOn={listingAiOn} onToggle={() => handleToggle(setListingAiOn, 'Listing Verification', listingAiOn)} />
                     <span className={`text-[10px] font-black uppercase tracking-widest ${listingAiOn ? 'text-emerald-600' : 'text-gray-400'}`}>{listingAiOn ? 'Active' : 'Offline'}</span>
                  </div>
               </div>

               <div className="grid grid-cols-4 gap-6 mb-10">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Auto-Approved</p>
                     <p className="text-4xl font-black text-[#111827]">42</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Manual Intervene</p>
                     <p className="text-4xl font-black text-[#111827]">8</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Auto-Rejected</p>
                     <p className="text-4xl font-black text-[#111827]">3</p>
                  </div>
                  <div className="bg-[#0087EB]/5 p-6 rounded-2xl border border-[#0087EB]/10 shadow-sm">
                     <p className="text-[10px] font-black text-[#0087EB] uppercase tracking-widest mb-2">System Accuracy</p>
                     <p className="text-4xl font-black text-[#0087EB]">94.2%</p>
                  </div>
               </div>

               <div className="bg-gray-50/50 p-8 rounded-2xl border border-gray-100 mb-10">
                  <div className="flex justify-between items-center mb-6">
                     <label className="text-lg font-black text-[#111827]">Strictness Threshold Array</label>
                     <span className="text-3xl font-black text-[#0087EB]">{threshold}%</span>
                  </div>
                  <input 
                     type="range" min="50" max="95" value={threshold} onChange={(e) => setThreshold(parseInt(e.target.value))}
                     className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0087EB]"
                  />
                  <div className="flex justify-between mt-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
                     <span>50% Loose Parameter</span>
                     <span>95% Deep Verification</span>
                  </div>
                  
                  <div className="mt-8 flex items-center gap-3">
                     <button onClick={() => {setThreshold(85); toast('Threshold reset to 85% defaults.');}} className="text-sm font-black text-[#0087EB] hover:underline">Restore baseline config</button>
                     <span className="text-gray-300">|</span>
                     <span className="text-sm font-bold text-gray-500">
                        Currently: <strong>{Math.round((threshold/100) * 50)}</strong> out of 50 recent listings would bridge parameters safely.
                     </span>
                  </div>
               </div>

               <div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-2">Decision Log Nodes (Recent)</h3>
                  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                     <table className="w-full text-left">
                        <thead className="bg-gray-50">
                           <tr className="border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                              <th className="p-5">Asset Node</th>
                              <th className="p-5">Action Link</th>
                              <th className="p-5">Confidence Hook</th>
                              <th className="p-5">Output Route</th>
                              <th className="p-5">Timestamp</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                           <tr className="hover:bg-sky-50/30 transition-colors">
                              <td className="p-5 font-black text-[#111827]">Modern Villa, Aspen</td>
                              <td className="p-5"><span className="px-3 py-1.5 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider">Approve Matrix</span></td>
                              <td className="p-5 font-black text-gray-500">98%</td>
                              <td className="p-5 font-bold text-gray-500 italic">Auto-Published</td>
                              <td className="p-5 text-sm font-bold text-gray-400">2 mins ago</td>
                           </tr>
                           <tr className="hover:bg-sky-50/30 transition-colors">
                              <td className="p-5 font-black text-[#111827]">Urban Loft, NY</td>
                              <td className="p-5"><span className="px-3 py-1.5 rounded-md bg-amber-50 border border-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider">Manual Review</span></td>
                              <td className="p-5 font-black text-gray-500">72%</td>
                              <td className="p-5 font-bold text-gray-500 italic">Pending Agent Node</td>
                              <td className="p-5 text-sm font-bold text-gray-400">1 hour ago</td>
                           </tr>
                           <tr className="hover:bg-sky-50/30 transition-colors">
                              <td className="p-5 font-black text-[#111827]">Beachfront Cabin</td>
                              <td className="p-5"><span className="px-3 py-1.5 rounded-md bg-red-50 border border-red-100 text-red-600 text-[10px] font-black uppercase tracking-wider">Reject Link</span></td>
                              <td className="p-5 font-black text-gray-500">89%</td>
                              <td className="p-5 font-bold text-gray-500 italic">Fraud Block Active</td>
                              <td className="p-5 text-sm font-bold text-gray-400">3 hours ago</td>
                           </tr>
                        </tbody>
                     </table>
                  </div>
               </div>
            </section>

            <div className="grid grid-cols-2 gap-8">
               {/* SECTION 2: AI Pricing Engine */}
               <section className="bg-white/80 backdrop-blur-3xl rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600">
                           <Banknote className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-black text-[#111827]">Pricing Tool Core</h2>
                     </div>
                     <ToggleSwitch isOn={pricingAiOn} onToggle={() => handleToggle(setPricingAiOn, 'Pricing Inference', pricingAiOn)} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                     <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Compute Requests</p>
                        <p className="text-3xl font-black text-[#111827]">28</p>
                     </div>
                     <div className="bg-violet-50 p-5 rounded-2xl border border-violet-100 text-center">
                        <p className="text-[10px] font-black text-violet-600/80 uppercase tracking-widest mb-1">Tolerance Margin</p>
                        <p className="text-3xl font-black text-violet-600">±12%</p>
                     </div>
                  </div>

                  <div className="flex-1">
                     <div className="flex items-center justify-between mb-4 px-2">
                        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Calculated Matrices (Log)</h3>
                        <button onClick={() => toast.info('Log directory extractor initializing.')} className="text-[#0087EB] text-[10px] font-black uppercase tracking-widest hover:underline">Pull All</button>
                     </div>
                     <div className="space-y-3">
                        {/* rows */}
                        <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                           <div>
                              <p className="font-black text-[#111827]">Commercial Lot</p>
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Austin, TX | B-821</p>
                           </div>
                           <div className="text-right">
                              <p className="text-sm font-black text-violet-600">$1.2M - $1.4M</p>
                              <p className="text-[10px] font-bold text-gray-400 mt-1">Jan 22, 10:15</p>
                           </div>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                           <div>
                              <p className="font-black text-[#111827]">Penthouse Unit</p>
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Miami, FL | B-104</p>
                           </div>
                           <div className="text-right">
                              <p className="text-sm font-black text-violet-600">$3.8M - $4.1M</p>
                              <p className="text-[10px] font-bold text-gray-400 mt-1">Jan 21, 16:30</p>
                           </div>
                        </div>
                     </div>
                  </div>
               </section>

               {/* SECTION 3: Location Scorer */}
               <section className="bg-white/80 backdrop-blur-3xl rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600">
                           <MapPin className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-black text-[#111827]">Location Viability Model</h2>
                     </div>
                     <ToggleSwitch isOn={scoringAiOn} onToggle={() => handleToggle(setScoringAiOn, 'Geospatial Matrix', scoringAiOn)} />
                  </div>

                  <div className="bg-[#111827] text-white p-6 rounded-3xl mb-8 shadow-xl shadow-black/10">
                     <div className="flex items-center gap-2 mb-4 text-[#0087EB]">
                        <History className="w-4 h-4" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#0087EB]">Model Weights Synced: Jan 10, 2026</p>
                     </div>
                     <div className="flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-widest">
                        <span className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">Transit Hubs</span>
                        <span className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">Crime Index Logs</span>
                        <span className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">School Zones</span>
                     </div>
                  </div>

                  <div className="mb-8">
                     <div className="flex justify-between items-end mb-4 px-2">
                        <div>
                           <p className="font-black text-[#111827]">Mass Recalculation Loop</p>
                           <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 italic">{(isRecalculating && progress < 100) ? 'Matrix updating live...' : 'Awaiting triggers'}</p>
                        </div>
                        <button 
                           onClick={handleRecalculate}
                           disabled={isRecalculating}
                           className="flex items-center gap-2 px-6 py-2.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-orange-100 disabled:opacity-50 transition-colors"
                        >
                           <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} /> Fire Loop
                        </button>
                     </div>
                     
                     <div className="h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-200 shadow-inner">
                        <div 
                           className="h-full bg-orange-500 rounded-full transition-all duration-100 shadow-[0_0_12px_rgba(249,115,22,0.8)]"
                           style={{ width: `${progress}%` }}
                        ></div>
                     </div>
                     {isRecalculating && (
                         <p className="text-right mt-2 text-[10px] font-black text-orange-500 uppercase">{progress}% mapped</p>
                     )}
                  </div>

                  <div>
                     <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-2">Recently Evaluated</h3>
                     <div className="space-y-1">
                        <div className="flex items-center justify-between p-3 border-b border-gray-100">
                           <span className="font-black text-[#111827] text-sm">Riverside Estates, TX</span>
                           <div className="flex items-center gap-4">
                              <span className="text-xs font-bold text-gray-400">8.2 → 8.4</span>
                              <span className="text-emerald-500 font-black text-sm">+0.2</span>
                           </div>
                        </div>
                        <div className="flex items-center justify-between p-3 border-b border-gray-100">
                           <span className="font-black text-[#111827] text-sm">Old Town Square, WA</span>
                           <div className="flex items-center gap-4">
                              <span className="text-xs font-bold text-gray-400">6.7 → 6.3</span>
                              <span className="text-red-500 font-black text-sm">-0.4</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </section>
            </div>
         </div>

         {/* Standard System Intercept Wand */}
         <button className="fixed bottom-10 right-10 w-16 h-16 bg-[#0087EB] text-white rounded-full shadow-2xl shadow-[#0087EB]/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform z-50 group">
            <Sparkles className="w-8 h-8 group-hover:rotate-12 transition-transform" />
         </button>
      </main>

    </div>
    </ProtectedRoute>
  );
}
