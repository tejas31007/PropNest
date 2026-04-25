'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, Bell, Search, 
  TrendingUp, Handshake, Star, BarChart3, CheckCircle2, 
  XCircle, Eye, LogOut, Clock, ShieldCheck, AlertTriangle
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties, mockNotifications } from '@/lib/mock-data';
import { toast } from 'sonner';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis } from 'recharts';

// Chart Data Mocks
const barData = [
  { name: 'Week 1', count: 18 },
  { name: 'Week 2', count: 28 },
  { name: 'Week 3', count: 42 },
  { name: 'Week 4', count: 31 },
];

const pieData = [
  { name: 'Residential', value: 65, color: '#0087EB' },
  { name: 'Commercial', value: 20, color: '#10B981' },
  { name: 'Plots', value: 10, color: '#F59E0B' },
  { name: 'Villas', value: 5, color: '#8B5CF6' }
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [approvals, setApprovals] = useState(mockProperties.slice(0, 4));

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/admin/login');
    }
  }, [user, isAuthenticated, router]);

  if (!isMounted || !user) return null;

  const handleApprove = (id: string) => {
    setApprovals(prev => prev.filter(p => p.id !== id));
    toast.success('Property approved and moved to active listings.', {
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500"/>
    });
  };

  const handleReject = (id: string) => {
    setApprovals(prev => prev.filter(p => p.id !== id));
    toast('Listing rejected. Builder has been notified.', {
      icon: <XCircle className="w-5 h-5 text-red-500"/>
    });
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827]">
      <AdminSidebar />

      {/* Top Header */}
      <header className="fixed top-0 right-0 w-[calc(100%-260px)] bg-white/70 backdrop-blur-xl z-40 shadow-[0_4px_20px_rgba(0,0,0,0.02)] px-8 h-20 flex justify-between items-center">
        <div className="flex-1 max-w-md relative">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
           <input 
             type="text" 
             placeholder="Search properties, builders, or compliance flags..." 
             className="w-full bg-gray-50 border-none rounded-full py-2.5 pl-12 pr-4 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#0087EB]/20 transition-all"
           />
        </div>
        <div className="flex items-center gap-6">
           <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
           </button>
           <div className="flex items-center gap-3 border-l pl-6 border-gray-200">
              <div className="text-right hidden md:block">
                 <p className="text-sm font-black text-[#111827]">Alex Rivera</p>
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">System Administrator</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-black shadow-md border-2 border-white">
                 AR
              </div>
           </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="ml-[260px] pt-28 px-10 pb-12 min-h-screen">
        
        {/* Title */}
        <div className="mb-10">
          <h2 className="text-5xl font-black tracking-tight text-[#111827]">Admin Dashboard</h2>
          <div className="flex items-center gap-2 text-gray-600 mt-3">
             <Clock className="w-4 h-4" />
             <p className="text-sm font-bold">Last login session: Today, 9:14 AM</p>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-10">
           
           <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white hover:-translate-y-1 transition-transform">
              <p className="text-[10px] font-black tracking-widest uppercase text-[#0087EB] mb-2">Total Listings</p>
              <h3 className="text-3xl font-black text-[#111827]">1,247</h3>
              <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600 font-bold bg-emerald-50 w-fit px-2 py-0.5 rounded-md">
                 <TrendingUp className="w-3.5 h-3.5" /> +4.2%
              </div>
           </div>

           <div className="bg-amber-100 p-6 rounded-2xl shadow-sm border border-amber-200 hover:-translate-y-1 transition-transform">
              <p className="text-[10px] font-black tracking-widest uppercase text-amber-800 mb-2">Pending Approvals</p>
              <h3 className="text-3xl font-black text-amber-900">12</h3>
              <p className="mt-4 text-[10px] font-black uppercase text-amber-700 tracking-wider">Action Required</p>
           </div>

           <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white hover:-translate-y-1 transition-transform">
              <p className="text-[10px] font-black tracking-widest uppercase text-[#0087EB] mb-2">Total Builders</p>
              <h3 className="text-3xl font-black text-[#111827]">340</h3>
              <div className="mt-3 flex items-center gap-1 text-xs text-gray-500 font-bold">
                 <Building2 className="w-3.5 h-3.5" /> Active Partners
              </div>
           </div>

           <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white hover:-translate-y-1 transition-transform">
              <p className="text-[10px] font-black tracking-widest uppercase text-[#0087EB] mb-2">Total Buyers</p>
              <h3 className="text-3xl font-black text-[#111827]">2,840</h3>
              <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600 font-bold bg-emerald-50 w-fit px-2 py-0.5 rounded-md">
                 <TrendingUp className="w-3.5 h-3.5" /> +128 this week
              </div>
           </div>

           <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white hover:-translate-y-1 transition-transform">
              <p className="text-[10px] font-black tracking-widest uppercase text-[#0087EB] mb-2">Active Deals</p>
              <h3 className="text-3xl font-black text-[#111827]">89</h3>
              <div className="mt-4 flex items-center gap-1 text-[10px] uppercase font-black text-[#0087EB] tracking-widest">
                 <Handshake className="w-3.5 h-3.5" /> In Negotiation
              </div>
           </div>

           <div className="bg-emerald-50/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-emerald-200 hover:-translate-y-1 transition-transform">
              <p className="text-[10px] font-black tracking-widest uppercase text-emerald-800 mb-2">Deals This Month</p>
              <h3 className="text-3xl font-black text-emerald-900">23</h3>
              <div className="mt-4 flex items-center gap-1 text-[10px] uppercase font-black text-emerald-700 tracking-widest">
                 <Star className="w-3.5 h-3.5" /> Target: 30
              </div>
           </div>

        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-12 gap-8">
           
           {/* Main Left Column (Span 8) */}
           <div className="col-span-12 xl:col-span-8 space-y-8">
              
              {/* Charts Segment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 
                 {/* Bar Chart Container */}
                 <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white">
                    <div className="flex justify-between items-center mb-6">
                       <h4 className="text-xl font-black text-[#111827] tracking-tight">New Listings</h4>
                       <BarChart3 className="text-[#0087EB] w-6 h-6" />
                    </div>
                    <div className="h-48 w-full -ml-4">
                       <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={barData}>
                           <RechartsTooltip 
                             cursor={{fill: 'transparent'}}
                             contentStyle={{backgroundColor:'#111827', borderRadius:'12px', border:'none', color:'white', fontWeight:'bold', fontSize:'12px'}}
                           />
                           <Bar dataKey="count" fill="#0087EB" radius={[6, 6, 0, 0]} />
                           <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af', fontWeight: 'bold'}} dy={10} />
                         </BarChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 {/* Pie Chart Container */}
                 <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white relative">
                    <div className="flex justify-between items-center mb-6 text-center w-full">
                       <h4 className="text-xl font-black text-[#111827] tracking-tight text-center w-full">Asset Classification Map</h4>
                    </div>
                    
                    <div className="h-40 w-full relative">
                       <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <RechartsTooltip 
                              contentStyle={{backgroundColor:'#111827', borderRadius:'12px', border:'none', color:'white', fontWeight:'bold', fontSize:'12px'}}
                            />
                            <Pie 
                              data={pieData} 
                              cx="50%" cy="50%" 
                              innerRadius={50} outerRadius={70} 
                              paddingAngle={5} dataKey="value"
                              stroke="none"
                            >
                               {pieData.map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={entry.color} />
                               ))}
                            </Pie>
                         </PieChart>
                       </ResponsiveContainer>

                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                          <span className="text-2xl font-black text-[#111827] block">1.2k</span>
                          <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Total</span>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-y-3 gap-x-2 mt-4 px-2">
                       {pieData.slice(0, 2).map(d => (
                         <div key={d.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shrink-0" style={{backgroundColor: d.color}}></div>
                            <span className="text-xs font-bold text-gray-600 truncate">{d.name} ({d.value}%)</span>
                         </div>
                       ))}
                    </div>
                 </div>

              </div>

              {/* Pending Approvals Table */}
              <div className="bg-white/80 backdrop-blur-2xl rounded-3xl overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white">
                 <div className="px-8 py-6 flex justify-between items-center border-b border-gray-100">
                    <div>
                       <h4 className="text-2xl font-black tracking-tight text-[#111827]">Pending Approvals</h4>
                       <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Requires Immediate Verification</p>
                    </div>
                    <button className="bg-[#0087EB] text-white px-6 py-2.5 rounded-full font-black text-sm shadow-xl shadow-[#0087EB]/20 hover:bg-[#0070c4] hover:scale-105 active:scale-95 transition-all">
                       Review Queue
                    </button>
                 </div>
                 
                 {approvals.length === 0 ? (
                   <div className="p-16 text-center flex flex-col items-center">
                      <ShieldCheck className="w-12 h-12 text-emerald-400 mb-4" />
                      <p className="text-xl font-black text-[#111827]">Queue Cleared</p>
                      <p className="text-gray-500 font-bold max-w-sm mt-2">All administrative approval tickets have been securely processed.</p>
                   </div>
                 ) : (
                   <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                         <thead className="bg-gray-50/50">
                            <tr className="text-[10px] uppercase font-black tracking-widest text-gray-400">
                               <th className="px-8 py-4">Property Origin</th>
                               <th className="px-8 py-4">Submitted By</th>
                               <th className="px-8 py-4">AI Scan</th>
                               <th className="px-8 py-4 text-right">Actions</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-100/50">
                            {approvals.map((prop, idx) => {
                               // Simulating AI Status logic 
                               let aiNode = <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest"><ShieldCheck className="w-3.5 h-3.5"/> Auto-Approve 94%</span>;
                               if(idx === 1) aiNode = <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black uppercase tracking-widest"><AlertTriangle className="w-3.5 h-3.5"/> Manual Review 67%</span>;
                               if(idx === 2) aiNode = <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-[10px] font-black uppercase tracking-widest"><XCircle className="w-3.5 h-3.5"/> Likely Reject 31%</span>;

                               return (
                                 <tr key={prop.id} className="hover:bg-white transition-colors group">
                                    <td className="px-8 py-5">
                                      <div className="flex items-center gap-4">
                                         <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm">
                                            {prop.photos && prop.photos.length > 0 ? (
                                              <Image src={prop.photos[0]} alt="" width={56} height={56} className="w-full h-full object-cover" />
                                            ) : (
                                              <Home className="w-6 h-6 text-gray-300 m-4" />
                                            )}
                                         </div>
                                         <div>
                                            <p className="font-black text-[#111827]">{prop.title}</p>
                                            <p className="text-xs font-bold text-gray-500 mt-0.5">{prop.location.city}, {prop.location.state}</p>
                                         </div>
                                      </div>
                                    </td>
                                    <td className="px-8 py-5 font-bold text-sm text-gray-600">
                                       Elite Constructors
                                    </td>
                                    <td className="px-8 py-5">
                                       {aiNode}
                                    </td>
                                    <td className="px-8 py-5 text-right flex items-center justify-end gap-2 h-[96px]">
                                       <Link href={`/property/${prop.id}`} className="p-2.5 text-gray-400 hover:text-[#0087EB] hover:bg-sky-50 rounded-full transition-all">
                                          <Eye className="w-5 h-5" />
                                       </Link>
                                       <button onClick={() => handleApprove(prop.id)} className="p-2.5 text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-full transition-all">
                                          <CheckCircle2 className="w-5 h-5" />
                                       </button>
                                       <button onClick={() => handleReject(prop.id)} className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
                                          <XCircle className="w-5 h-5" />
                                       </button>
                                    </td>
                                 </tr>
                               )
                            })}
                         </tbody>
                      </table>
                   </div>
                 )}
                 <div className="p-4 bg-gray-50/50 text-center border-t border-gray-100">
                    <Link href="/admin/approvals" className="text-[10px] font-black text-[#0087EB] tracking-widest uppercase hover:underline">View Entire Approval Matrix</Link>
                 </div>
              </div>

           </div>

           {/* Side Column (Span 4) */}
           <div className="col-span-12 xl:col-span-4">
              
              <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white sticky top-28">
                 <h4 className="text-2xl font-black text-[#111827] tracking-tight mb-8">System Activity Stream</h4>
                 
                 <div className="space-y-8 relative before:absolute before:inset-0 before:ml-1.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                    
                    {/* Event Mapping */}
                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-white bg-emerald-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 ml-0.5 md:ml-0"></div>
                      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-4 rounded-2xl bg-white shadow-sm border border-gray-50">
                        <div className="flex items-center justify-between space-x-2 mb-1">
                          <div className="font-black text-[#111827] text-sm">New Listing Approved</div>
                          <time className="font-bold text-[10px] text-gray-400 uppercase tracking-widest">10:45 AM</time>
                        </div>
                        <div className="text-xs font-bold text-gray-500">"Skyline Penthouse" cleared AI automated verification.</div>
                      </div>
                    </div>

                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-white bg-[#0087EB] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 ml-0.5 md:ml-0"></div>
                      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-4 rounded-2xl bg-white shadow-sm border border-gray-50">
                        <div className="flex items-center justify-between space-x-2 mb-1">
                          <div className="font-black text-[#111827] text-sm">Builder KYC Verified</div>
                          <time className="font-bold text-[10px] text-gray-400 uppercase tracking-widest">09:30 AM</time>
                        </div>
                        <div className="text-xs font-bold text-gray-500">Lodha Group documentation officially cleared for pipeline.</div>
                      </div>
                    </div>

                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-white bg-amber-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 ml-0.5 md:ml-0"></div>
                      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-4 rounded-2xl bg-amber-50 shadow-sm border border-amber-100">
                        <div className="flex items-center justify-between space-x-2 mb-1">
                          <div className="font-black text-amber-900 text-sm">Suspicious Login Attempt</div>
                          <time className="font-bold text-[10px] text-amber-600 uppercase tracking-widest">08:15 AM</time>
                        </div>
                        <div className="text-xs font-bold text-amber-800">IP: 192.168.1.1 (Blocked & Red-flagged)</div>
                      </div>
                    </div>

                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-white bg-gray-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 ml-0.5 md:ml-0"></div>
                      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-4 rounded-2xl bg-white shadow-sm border border-gray-50">
                        <div className="flex items-center justify-between space-x-2 mb-1">
                          <div className="font-black text-[#111827] text-sm">Report Generated</div>
                          <time className="font-bold text-[10px] text-gray-400 uppercase tracking-widest">Yesterday</time>
                        </div>
                        <div className="text-xs font-bold text-gray-500">Monthly sales forecast actively completed processing.</div>
                      </div>
                    </div>

                 </div>

                 <button className="w-full mt-10 py-4 bg-gray-50 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-colors border border-gray-200 text-gray-600">
                     Access Full Audit Terminal
                 </button>
              </div>

           </div>

        </div>
      </main>

    </div>
    </ProtectedRoute>
  );
}
