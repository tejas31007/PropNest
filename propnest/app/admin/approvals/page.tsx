'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, LogOut, 
  CheckCircle2, AlertTriangle, XCircle, Bot, ArrowRight,
  MapPin, Verified
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function AdminApprovalsPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [activeTab, setActiveTab] = useState('All Pending');
  const [properties, setProperties] = useState(mockProperties); // Full local mock state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rejectFormId, setRejectFormId] = useState<string | null>(null);
  
  // AI Settings
  const [aiEnabled, setAiEnabled] = useState(true);
  const [threshold, setThreshold] = useState(85);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/admin/login');
    }
  }, [user, isAuthenticated, router]);

  if (!isMounted || !user) return null;

  // Derive display list
  // Note: Since mockProperties don't have built in "approved/rejected" explicitly mapping flags,
  // we will filter on our local component mapping logic mock statuses.
  const displayProperties = properties.slice(0, 6); // Mock subset

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(displayProperties.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkApprove = () => {
    if (selectedIds.length === 0) return;
    setProperties(prev => prev.filter(p => !selectedIds.includes(p.id)));
    setSelectedIds([]);
    toast.success(`Successfully approved ${selectedIds.length} listings.`, {
       icon: <CheckCircle2 className="w-5 h-5 text-emerald-500"/>
    });
  };

  const handleBulkReject = () => {
    if (selectedIds.length === 0) return;
    setProperties(prev => prev.filter(p => !selectedIds.includes(p.id)));
    setSelectedIds([]);
    toast(`Successfully rejected ${selectedIds.length} listings.`, {
       icon: <XCircle className="w-5 h-5 text-red-500"/>
    });
  };

  const handleSingleApprove = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
    toast.success('Listing conditionally approved.');
  };

  const handleSubmitRejection = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
    setRejectFormId(null);
    toast('Listing rejected. Builder has been notified.', {
       icon: <XCircle className="w-5 h-5 text-red-500"/>
    });
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827] overflow-x-hidden">
      <AdminSidebar />

      <main className="ml-[260px] pt-16 px-10 pb-20 min-h-screen">
        
        {/* Header */}
        <header className="mb-10">
          <h2 className="text-5xl font-black tracking-tight text-[#111827] mb-2 leading-tight">Listing Review Queue</h2>
          <p className="text-xl text-gray-600 font-bold">Review and approve property listings submitted by builders.</p>
        </header>

        {/* AI Control Matrix Bento Box */}
        <section className="bg-white/80 backdrop-blur-2xl rounded-3xl p-8 mb-8 flex flex-col md:flex-row items-center justify-between shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white">
           <div className="flex items-center gap-6 mb-6 md:mb-0">
              <div className="w-14 h-14 bg-sky-100 rounded-full flex items-center justify-center text-[#0087EB] border border-sky-200 shadow-sm">
                 <Bot className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black text-[#111827]">AI Auto-Approval Routing</h3>
                 <p className="text-sm font-bold text-gray-500">Automate high-confidence listing checks natively.</p>
              </div>
              <div className="ml-4">
                 <button 
                   onClick={() => setAiEnabled(!aiEnabled)}
                   className={`w-14 h-8 rounded-full relative flex items-center px-1 transition-colors ${aiEnabled ? 'bg-[#0087EB]' : 'bg-gray-300'}`}
                 >
                    <div className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${aiEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                 </button>
              </div>
           </div>
           
           <div className="w-full md:w-96">
              <div className="flex justify-between items-center mb-4">
                 <label className="text-sm font-black text-gray-600">Strict Confidence Threshold</label>
                 <span className="text-sm font-black text-[#0087EB] px-3 py-1 bg-sky-50 rounded-full">{threshold}%</span>
              </div>
              <input 
                type="range" 
                min="0" max="100" 
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0087EB]"
                disabled={!aiEnabled}
              />
              <p className={`text-[10px] mt-2 font-bold uppercase tracking-widest ${aiEnabled ? 'text-gray-400' : 'text-transparent'}`}>
                {threshold > 90 ? 'Very Strict Filtering' : threshold > 70 ? 'Optimal Balanced Coverage' : 'Loose Coverage Constraints'}
              </p>
           </div>
        </section>

        {/* Filters & Bulk Mapping */}
        <div className="flex flex-col gap-6 mb-8">
           <div className="flex items-center gap-8 overflow-x-auto pb-2 px-2">
              {['All Pending', 'AI Flagged', 'Auto-Approved', 'Rejected'].map(tab => (
                 <button 
                   key={tab}
                   onClick={() => setActiveTab(tab)}
                   className={`pb-4 border-b-[3px] font-black whitespace-nowrap transition-all ${activeTab === tab ? 'border-[#0087EB] text-[#111827]' : 'border-transparent text-gray-500 hover:text-[#111827]'}`}
                 >
                    {tab} 
                    {tab === 'All Pending' && <span className="ml-2 text-[#0087EB]">({displayProperties.length})</span>}
                    {tab === 'AI Flagged' && <span className="ml-2 text-red-500">(3)</span>}
                 </button>
              ))}
           </div>
           
           <div className="flex items-center justify-between bg-white/60 backdrop-blur-md p-4 rounded-full px-8 shadow-sm border border-white">
              <div className="flex items-center gap-4">
                 <input 
                   type="checkbox" 
                   checked={selectedIds.length === displayProperties.length && displayProperties.length > 0}
                   onChange={handleSelectAll}
                   className="w-5 h-5 rounded border-gray-300 text-[#0087EB] focus:ring-[#0087EB] cursor-pointer"
                 />
                 <span className="text-sm font-black text-[#111827]">Select Entire Buffer</span>
              </div>
              <div className="flex items-center gap-3">
                 <button onClick={handleBulkApprove} className="bg-emerald-600 text-white px-6 py-2.5 rounded-full text-sm font-black hover:bg-emerald-700 active:scale-95 transition-all shadow-md">
                    Approve Selected
                 </button>
                 <button onClick={handleBulkReject} className="border-2 border-red-500 text-red-600 px-6 py-2 rounded-full text-sm font-black hover:bg-red-50 active:scale-95 transition-all">
                    Reject Selected
                 </button>
              </div>
           </div>
        </div>

        {/* Listing Review Queue Blocks */}
        <div className="flex flex-col gap-6">
           {displayProperties.length === 0 ? (
              <div className="p-16 text-center w-full bg-white/50 backdrop-blur-md rounded-3xl border border-white">
                 <ClipboardCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                 <h3 className="text-xl font-black text-[#111827]">Queue Completed</h3>
                 <p className="text-gray-500 font-bold mt-2">No pending items available mapping to current filters.</p>
              </div>
           ) : (
             displayProperties.map((prop, idx) => {
               // Assigning AI Logic Mock conditions rotationally
               const isRecommendApprove = idx % 3 === 0;
               const isNeedsReview = idx % 3 === 1;
               // idx % 3 === 2 is reject
               const isSelected = selectedIds.includes(prop.id);

               return (
                 <div key={prop.id} className={`bg-white/80 backdrop-blur-2xl rounded-3xl p-6 flex flex-col xl:flex-row items-stretch gap-8 transition-all duration-300 border ${isSelected ? 'border-[#0087EB] shadow-lg shadow-[#0087EB]/10 scale-[1.01]' : 'border-white shadow-[0_20px_40px_rgba(0,0,0,0.04)] hover:scale-[1.01]'}`}>
                    
                    {/* Select Injector */}
                    <div className="hidden xl:flex items-center justify-center">
                       <input 
                         type="checkbox" 
                         checked={isSelected}
                         onChange={() => toggleSelection(prop.id)}
                         className="w-5 h-5 rounded border-gray-300 text-[#0087EB] focus:ring-[#0087EB] cursor-pointer"
                       />
                    </div>

                    {/* Left: Property Graphic */}
                    <div className="flex gap-6 w-full xl:w-1/3 pt-2 xl:pt-0">
                       <div className="flex xl:hidden items-center mr-2">
                           <input 
                             type="checkbox" checked={isSelected} onChange={() => toggleSelection(prop.id)}
                             className="w-5 h-5 rounded border-gray-300 text-[#0087EB] focus:ring-[#0087EB] cursor-pointer"
                           />
                       </div>
                       
                       <div className="relative flex-shrink-0 w-32 h-32 md:w-40 md:h-40 xl:w-48 xl:h-48 rounded-2xl overflow-hidden shadow-inner bg-gray-100">
                          {prop.photos && prop.photos.length > 0 ? (
                            <Image src={prop.photos[0]} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                          ) : (
                            <Home className="w-8 h-8 text-gray-300 m-10" />
                          )}
                          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                             <span className="text-[10px] font-black tracking-widest text-[#111827] uppercase">{prop.type.split(' ')[0]}</span>
                          </div>
                          <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md">
                             <span className="text-[10px] font-bold text-white uppercase">ID: {prop.id.substring(0,6)}</span>
                          </div>
                       </div>

                       <div className="flex flex-col justify-center">
                          <h4 className="text-2xl font-black text-[#111827] leading-tight mb-2">{prop.title}</h4>
                          <p className="text-gray-500 font-bold mb-4 flex items-center gap-1.5 text-sm">
                             <MapPin className="w-4 h-4 text-gray-400" /> {prop.location.city}, {prop.location.state}
                          </p>
                          <p className="text-2xl font-black text-[#0087EB] mb-2">₹{prop.price.toLocaleString('en-IN')}</p>
                          <div className="flex items-center gap-2">
                             <span className="text-xs text-gray-600 font-black uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-lg">Elite Network</span>
                             <Verified className="text-[#0087EB] w-4 h-4" />
                          </div>
                       </div>
                    </div>

                    {/* Center: AI Analysis Array */}
                    <div className="w-full xl:w-1/3 bg-gray-50/50 rounded-2xl p-6 flex flex-col justify-center border border-gray-100">
                       <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">AI Matrix Link</span>
                          <div className={`flex items-center gap-1.5 text-xs font-black ${isRecommendApprove ? 'text-emerald-600' : isNeedsReview ? 'text-amber-600' : 'text-red-500'}`}>
                             {isRecommendApprove ? '94%' : isNeedsReview ? '61%' : '32%'} Confidence Loop
                          </div>
                       </div>
                       
                       <div className={`px-4 py-2.5 rounded-xl font-black text-center text-[10px] uppercase tracking-widest mb-4 shadow-sm border ${isRecommendApprove ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : isNeedsReview ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                          {isRecommendApprove ? 'Recommend Pre-Approve' : isNeedsReview ? 'Manual Override Recommended' : 'Action Likely Reject'}
                       </div>

                       <ul className="space-y-3">
                          <li className="flex items-center gap-3 text-xs font-bold text-gray-600">
                             <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Local market parity synced
                          </li>
                          <li className="flex items-center gap-3 text-xs font-bold text-gray-600">
                             {isRecommendApprove || isNeedsReview ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />} Image authenticity checks
                          </li>
                          <li className="flex items-center gap-3 text-xs font-bold text-gray-600">
                             {isRecommendApprove ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <XCircle className="w-4 h-4 text-red-500 shrink-0" />} Security builder document alignment
                          </li>
                       </ul>
                    </div>

                    {/* Right: Actions */}
                    <div className="w-full xl:w-1/3 flex flex-col justify-center gap-4">
                       
                       <button onClick={() => handleSingleApprove(prop.id)} className="w-full bg-[#0087EB] text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-[#0087EB]/20 hover:scale-[1.02] active:scale-95 transition-all outline-none">
                           Confirm Listing
                       </button>
                       
                       <button onClick={() => setRejectFormId(rejectFormId === prop.id ? null : prop.id)} className="w-full border-2 border-red-100 text-red-600 py-3 rounded-2xl font-black hover:bg-red-50 active:scale-95 transition-colors outline-none text-sm">
                           {rejectFormId === prop.id ? 'Cancel Action' : 'Initiate Rejection'}
                       </button>

                       {/* Accordion Reject Form */}
                       <div className={`overflow-hidden transition-all duration-300 ${rejectFormId === prop.id ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
                          <textarea className="w-full text-sm font-bold resize-none rounded-xl bg-red-50/50 border border-red-100 p-3 outline-none focus:ring-2 focus:ring-red-200 text-[#111827] placeholder:text-gray-400" rows={2} placeholder="Supply rejection cause..."></textarea>
                          <button onClick={() => handleSubmitRejection(prop.id)} className="w-full mt-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl text-sm font-black transition-colors">
                              Submit & Notify Builder
                          </button>
                       </div>

                       <Link href={`/property/${prop.id}`} target="_blank" className="text-center text-[#0087EB] font-black text-[10px] uppercase tracking-widest hover:underline flex items-center justify-center gap-1.5 mt-2">
                          View Published Render Simulation <ArrowRight className="w-3.5 h-3.5" />
                       </Link>

                    </div>
                 </div>
               )
             })
           )}

        </div>
        
        {displayProperties.length > 0 && (
          <div className="mt-12 flex items-center justify-between border-t border-gray-200/50 pt-8">
             <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Processing Node: {displayProperties.length} active matrices</p>
             <div className="flex items-center gap-2">
                <button className="w-10 h-10 rounded-full bg-white/40 flex items-center justify-center text-gray-400 cursor-not-allowed border border-white">1</button>
             </div>
          </div>
        )}

      </main>
    </div>
    </ProtectedRoute>
  );
}
