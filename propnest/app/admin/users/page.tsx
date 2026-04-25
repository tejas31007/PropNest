'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, LogOut, 
  Search, Bell, Settings, Building2 as Domain, Verified, UserSearch as PersonSearchIcon,
  TrendingUp, Download, Eye, Ban, Trash2, X, Fingerprint, PenTool as Tool
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

// Mock Interfaces & Data
interface PlatformUser {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  status: 'Verified' | 'Pending' | 'Suspended';
  city: string;
  count: number; // Listings for builders, Inquiries for buyers
  joined: string;
  type: 'builder' | 'buyer';
}

const mockUsers: PlatformUser[] = [
  { id: 'usr-1', name: 'Rahul Sharma', company: 'Rahul Constructions', email: 'rahul@rahulconst.com', phone: '+91 98765 43210', status: 'Verified', city: 'Mumbai', count: 24, joined: 'Oct 12, 2023', type: 'builder' },
  { id: 'usr-2', name: 'Anita Kapoor', company: 'Skyline Realty', email: 'anita@skylinerealty.in', phone: '+91 88776 55443', status: 'Pending', city: 'Bangalore', count: 3, joined: 'Jan 05, 2024', type: 'builder' },
  { id: 'usr-3', name: 'Vikram Malhotra', company: 'Urban Nest Group', email: 'vikram@urbannest.com', phone: '+91 76655 44332', status: 'Suspended', city: 'Delhi', count: 12, joined: 'Nov 28, 2023', type: 'builder' },
  { id: 'usr-4', name: 'Arun Singh', company: 'Pinnacle Builders', email: 'arun@pinnacle.in', phone: '+91 99887 77665', status: 'Verified', city: 'Mumbai', count: 45, joined: 'Aug 14, 2023', type: 'builder' },
  { id: 'usr-5', name: 'Priya Desai', email: 'priya.desai@email.com', phone: '+91 88990 01122', status: 'Verified', city: 'Mumbai', count: 4, joined: 'Feb 10, 2024', type: 'buyer' },
  { id: 'usr-6', name: 'Karan Patel', email: 'karan.p@email.com', phone: '+91 77889 90011', status: 'Pending', city: 'Pune', count: 0, joined: 'Mar 15, 2024', type: 'buyer' },
  { id: 'usr-7', name: 'Neha Gupta', email: 'neha.g@email.com', phone: '+91 66778 89900', status: 'Suspended', city: 'Bangalore', count: 12, joined: 'Jan 20, 2024', type: 'buyer' },
];

export default function AdminUserManagementPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [activeTab, setActiveTab] = useState<'builder' | 'buyer'>('builder');
  const [usersLocal, setUsersLocal] = useState<PlatformUser[]>(mockUsers);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');

  // Interactive UI States
  const [modalUser, setModalUser] = useState<PlatformUser | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/admin/login');
    }
  }, [user, isAuthenticated, router]);

  const filteredUsers = useMemo(() => {
    return usersLocal.filter(u => {
        if (u.type !== activeTab) return false;
        
        const q = search.toLowerCase();
        const matchesSearch = u.name.toLowerCase().includes(q) || 
                              (u.company && u.company.toLowerCase().includes(q)) ||
                              u.email.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
        const matchesCity = cityFilter === 'All Cities' || u.city === cityFilter;
        
        return matchesSearch && matchesStatus && matchesCity;
    });
  }, [usersLocal, activeTab, search, statusFilter, cityFilter]);

  if (!isMounted || !user) return null;

  // Actions
  const handleSuspend = (id: string, name: string) => {
    setUsersLocal(prev => prev.map(u => u.id === id ? { ...u, status: 'Suspended' } : u));
    setExpandedRow(null);
    if (modalUser && modalUser.id === id) {
       setModalUser({ ...modalUser, status: 'Suspended' });
    }
    toast.error(`Account for ${name} has been formally suspended.`);
  };

  const handleDelete = (id: string, name: string) => {
    setUsersLocal(prev => prev.filter(u => u.id !== id));
    toast('User record purged from backend.', { icon: <Trash2 className="w-5 h-5 text-red-500" />});
  };

  const StatusPill = ({ status }: { status: PlatformUser['status'] }) => {
    switch (status) {
      case 'Verified': return <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest">Verified</span>;
      case 'Pending': return <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest">Pending</span>;
      case 'Suspended': return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest">Suspended</span>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827] overflow-x-hidden">
      <AdminSidebar />
      
      {/* Modal Profile Dialog */}
      {modalUser && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-[#0A0F1C]/40 backdrop-blur-sm" onClick={() => setModalUser(null)}></div>
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
               
               <div className="bg-[#0087EB] p-8 text-white relative">
                  <button onClick={() => setModalUser(null)} className="absolute top-6 right-6 text-white/70 hover:text-white hover:bg-black/10 rounded-full p-2 transition-colors">
                     <X className="w-6 h-6" />
                  </button>
                  <div className="flex items-center gap-6">
                     <div className="w-24 h-24 rounded-full border-4 border-white/20 bg-indigo-500 flex items-center justify-center text-4xl font-black text-white shrink-0 shadow-lg">
                        {modalUser.name.substring(0,2).toUpperCase()}
                     </div>
                     <div>
                        <h3 className="text-3xl font-black">{modalUser.company || modalUser.name}</h3>
                        {modalUser.company && <p className="text-white/80 font-bold text-lg mt-1">Managed by {modalUser.name}</p>}
                        
                        <div className="flex flex-wrap items-center gap-4 mt-4">
                           {modalUser.type === 'builder' && (
                              <span className="flex items-center text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
                                 <Verified className="w-3.5 h-3.5 mr-1" /> Network Partner
                              </span>
                           )}
                           <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">Added {modalUser.joined}</span>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="p-8 space-y-8 bg-gray-50/50">
                  <div className="grid grid-cols-2 gap-8">
                     
                     <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verification Status</h4>
                        <div className="space-y-3">
                           <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 border border-emerald-100 shadow-sm">
                              <div className="flex items-center gap-3">
                                 <Fingerprint className="w-5 h-5 text-emerald-600" />
                                 <span className="text-sm font-black text-[#111827]">Govt ID / Aadhaar</span>
                              </div>
                              <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-md uppercase tracking-wider">Verified</span>
                           </div>
                           {modalUser.type === 'builder' && (
                              <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 border border-emerald-100 shadow-sm">
                                 <div className="flex items-center gap-3">
                                    <Tool className="w-5 h-5 text-emerald-600" />
                                    <span className="text-sm font-black text-[#111827]">License (RERA)</span>
                                 </div>
                                 <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-md uppercase tracking-wider">Verified</span>
                              </div>
                           )}
                        </div>
                     </div>

                     <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Platform Activity</h4>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-5 bg-white rounded-xl shadow-sm border border-gray-100">
                              <p className="text-3xl font-black text-[#111827]">{modalUser.count}</p>
                              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">
                                 {modalUser.type === 'builder' ? 'Active Listings' : 'Open Inquiries'}
                              </p>
                           </div>
                           <div className="p-5 bg-white rounded-xl shadow-sm border border-gray-100">
                              <p className="text-3xl font-black text-[#111827]">{modalUser.type === 'builder' ? '182' : '4'}</p>
                              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">
                                 {modalUser.type === 'builder' ? 'Inbounds' : 'Saved Assets'}
                              </p>
                           </div>
                        </div>
                     </div>

                  </div>
               </div>

               <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 bg-white">
                  <button onClick={() => setModalUser(null)} className="px-6 py-2.5 text-gray-500 font-black hover:text-[#111827] hover:bg-gray-50 rounded-xl transition-colors">Close View</button>
                  {modalUser.status !== 'Suspended' && (
                     <button onClick={() => handleSuspend(modalUser.id, modalUser.name)} className="px-8 py-3 bg-red-500 text-white font-black rounded-xl shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-95 transition-all">Suspend Node</button>
                  )}
                  <button onClick={() => {toast.info('Raw dossier compiling module firing.')}} className="px-8 py-3 bg-[#111827] text-white font-black rounded-xl shadow-lg shadow-black/20 hover:scale-[1.02] active:scale-95 transition-all">Export Local Dossier</button>
               </div>
            </div>
         </div>
      )}

      {/* Main Canvas Area */}
      <main className="ml-[260px] relative">
         
         {/* TopAppBar */}
         <header className="sticky top-0 w-full px-10 py-5 bg-white/70 backdrop-blur-2xl flex justify-between items-center z-40 border-b border-white/50 shadow-sm">
            <div className="flex items-center gap-4">
               <div className="bg-gray-100 rounded-full px-5 py-2.5 flex items-center gap-3 invisible">
                  <Search className="text-gray-400 w-4 h-4" />
                  <input className="bg-transparent border-none focus:ring-0 text-sm font-bold w-64 placeholder-gray-400 outline-none" placeholder="Search across core components..." type="text"/>
               </div>
            </div>
            <div className="flex items-center gap-6">
               <button className="relative text-gray-500 hover:bg-gray-100 p-2 rounded-full transition-colors active:scale-90">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
               </button>
               <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full transition-colors active:scale-90">
                  <Settings className="w-5 h-5" />
               </button>
               <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                  <div className="text-right">
                     <p className="text-sm font-black text-[#111827] leading-none">Alex Rivera</p>
                     <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mt-1">Super Admin</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-black shadow-md border-2 border-white">AR</div>
               </div>
            </div>
         </header>

         {/* Content Area */}
         <div className="p-10 space-y-8 min-h-[calc(100vh-80px)]">
            
            {/* Header Block */}
            <div className="flex justify-between items-end">
               <div>
                  <h2 className="text-5xl font-black text-[#111827] tracking-tight mb-2">User Management</h2>
                  <p className="text-lg text-gray-600 font-bold">Manage global structural roles across Builders and standard network Buyers.</p>
               </div>
               <button onClick={() => toast.success('CSV compiled successfully.')} className="flex items-center gap-2 px-6 py-3 border-2 border-[#0087EB] text-[#0087EB] font-black rounded-2xl hover:bg-[#0087EB]/5 transition-all active:scale-95">
                  <Download className="w-4 h-4" />
                  Extract Registry CSV
               </button>
            </div>

            {/* Subsystem KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:scale-[1.01] transition-transform">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Network Builders</span>
                     <Domain className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="text-4xl font-black text-[#111827]">{usersLocal.filter(u => u.type === 'builder').length}</div>
               </div>
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:scale-[1.01] transition-transform">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified Actors</span>
                     <Verified className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div className="text-4xl font-black text-[#111827]">{usersLocal.filter(u => u.type === 'builder' && u.status === 'Verified').length}</div>
               </div>
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:scale-[1.01] transition-transform">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Global Total Buyers</span>
                     <PersonSearchIcon className="w-5 h-5 text-amber-500" />
                  </div>
                  <div className="text-4xl font-black text-[#111827]">{usersLocal.filter(u => u.type === 'buyer').length}</div>
               </div>
               <div className="bg-[#0087EB]/5 backdrop-blur-2xl p-6 rounded-3xl border-2 border-[#0087EB]/20 hover:scale-[1.01] transition-transform">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-black text-[#0087EB] uppercase tracking-widest">Growth Delta (Week)</span>
                     <TrendingUp className="w-5 h-5 text-[#0087EB]" />
                  </div>
                  <div className="text-4xl font-black text-[#0087EB]">+47</div>
               </div>
            </div>

            <div className="space-y-6">
               <div className="flex gap-2 p-1.5 bg-white/40 backdrop-blur-md rounded-full w-fit shadow-inner border border-white">
                  <button 
                    onClick={() => setActiveTab('builder')}
                    className={`px-8 py-3 font-black rounded-full transition-all text-sm ${activeTab === 'builder' ? 'bg-white text-[#0087EB] shadow-md border border-gray-100' : 'text-gray-500 hover:text-[#111827]'}`}
                  >
                    Partner Builders ({usersLocal.filter(u => u.type === 'builder').length})
                  </button>
                  <button 
                    onClick={() => setActiveTab('buyer')}
                    className={`px-8 py-3 font-black rounded-full transition-all text-sm ${activeTab === 'buyer' ? 'bg-white text-[#0087EB] shadow-md border border-gray-100' : 'text-gray-500 hover:text-[#111827]'}`}
                  >
                    Target Buyers ({usersLocal.filter(u => u.type === 'buyer').length})
                  </button>
               </div>

               {/* Master Controls */}
               <div className="bg-white/80 backdrop-blur-2xl p-4 rounded-3xl flex flex-wrap gap-4 items-center shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white">
                  <div className="flex-1 min-w-[300px] relative">
                     <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                     <input 
                       value={search} onChange={e => setSearch(e.target.value)}
                       className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#0087EB]/20 text-sm font-bold outline-none text-[#111827]" 
                       placeholder="Locate object by Identity Name, Email Protocol, or Registry Entity..." 
                     />
                  </div>
                  <div className="flex items-center gap-3 ml-2">
                     <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Node Status:</span>
                     <select 
                       value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                       className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-black text-[#111827] focus:ring-2 focus:ring-[#0087EB]/20 outline-none"
                     >
                        <option value="All">All Formats</option>
                        <option value="Verified">Verified</option>
                        <option value="Pending">Pending Auth</option>
                        <option value="Suspended">Locked</option>
                     </select>
                  </div>
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Locator City:</span>
                     <select 
                       value={cityFilter} onChange={e => setCityFilter(e.target.value)}
                       className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-black text-[#111827] focus:ring-2 focus:ring-[#0087EB]/20 outline-none"
                     >
                        <option value="All Cities">Global (All)</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Bangalore">Bangalore</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Pune">Pune</option>
                     </select>
                  </div>
               </div>

               {/* Engine Data Table */}
               <div className="bg-white/90 backdrop-blur-2xl rounded-3xl overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white">
                  <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1000px]">
                     <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100">
                           <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">{activeTab === 'builder' ? 'Architect' : 'Buyer Target'}</th>
                           {activeTab === 'builder' && <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Network Entity</th>}
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Direct Contact Hook</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Validation</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">{activeTab === 'builder' ? 'Asset Count' : 'Inbound Hooks'}</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Integration Epoch</th>
                           <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Overrides</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {filteredUsers.length === 0 ? (
                           <tr>
                              <td colSpan={7} className="text-center py-20 text-gray-400 font-black">Zero target intercepts located.</td>
                           </tr>
                        ) : filteredUsers.map((u) => (
                           <React.Fragment key={u.id}>
                              <tr className="hover:bg-slate-50/50 transition-colors group">
                                 <td className="px-8 py-5">
                                    <div className="flex items-center gap-4">
                                       <div className="w-12 h-12 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-black shadow-sm shrink-0">
                                          {u.name.substring(0,2).toUpperCase()}
                                       </div>
                                       <span className="font-black text-[#111827]">{u.name}</span>
                                    </div>
                                 </td>
                                 {activeTab === 'builder' && (
                                    <td className="px-6 py-5 font-bold text-gray-500">{u.company || '-'}</td>
                                 )}
                                 <td className="px-6 py-5">
                                    <p className="font-black text-[#111827] text-sm">{u.email}</p>
                                    <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{u.phone.replace(/(\d{3})\d{4}(\d{3})/, '$1XXXXX$2')}</p>
                                 </td>
                                 <td className="px-6 py-5"><StatusPill status={u.status} /></td>
                                 <td className="px-6 py-5 text-center font-black text-[#111827]">{u.count}</td>
                                 <td className="px-6 py-5 text-xs font-bold text-gray-500">{u.joined}</td>
                                 <td className="px-8 py-5 text-right flex items-center gap-1 h-[88px] justify-end">
                                    <button onClick={() => setModalUser(u)} className="p-2.5 text-gray-400 hover:text-[#0087EB] hover:bg-sky-50 rounded-xl transition-all"><Eye className="w-5 h-5"/></button>
                                    <button onClick={() => setExpandedRow(expandedRow === u.id ? null : u.id)} className={`p-2.5 rounded-xl transition-all ${u.status === 'Suspended' ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'} ${expandedRow === u.id ? 'bg-amber-50 text-amber-600' : ''}`} disabled={u.status === 'Suspended'}>
                                       <Ban className="w-5 h-5"/>
                                    </button>
                                    <button onClick={() => handleDelete(u.id, u.name)} className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-5 h-5"/></button>
                                 </td>
                              </tr>
                              
                              {/* Inline Suspend Confirm */}
                              {expandedRow === u.id && u.status !== 'Suspended' && (
                                 <tr className="bg-amber-50/50 border-b border-amber-100">
                                    <td colSpan={activeTab === 'builder' ? 7 : 6} className="px-8 py-6">
                                       <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-3 text-amber-800">
                                             <Ban className="w-5 h-5" />
                                             <div>
                                                <p className="font-black">Suspend Authority Privileges for '{u.name}'?</p>
                                                <p className="text-[10px] font-bold uppercase tracking-widest mt-0.5 opacity-80">This action temporarily restricts node login protocols.</p>
                                             </div>
                                          </div>
                                          <div className="flex items-center gap-3">
                                             <button onClick={() => setExpandedRow(null)} className="px-5 py-2 rounded-xl text-amber-700 font-black hover:bg-amber-100 transition-colors">Cancel Override</button>
                                             <button onClick={() => handleSuspend(u.id, u.name)} className="px-6 py-2 bg-amber-500 text-white font-black rounded-xl hover:bg-amber-600 shadow-md transition-colors active:scale-95">Affirm Suspension</button>
                                          </div>
                                       </div>
                                    </td>
                                 </tr>
                              )}
                           </React.Fragment>
                        ))}
                     </tbody>
                  </table>
                  </div>
               </div>
            </div>

         </div>
      </main>

    </div>
    </ProtectedRoute>
  );
}
