'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, LogOut, 
  MapPin, CheckCircle, Search, TrendingUp,
  Eye, Trash2, X, RefreshCcw, Unlock, ShieldAlert
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties } from '@/lib/mock-data';
import { toast } from 'sonner';

// Define complex local admin type matching mock elements
type AdminProperty = typeof mockProperties[0] & {
  adminStatus: 'Active' | 'Pending' | 'Booked' | 'Rejected';
  listedDate: string;
  builderName: string;
};

export default function AdminAllPropertiesPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // Hydrate local properties with strictly mapped admin statuses for interactive behavior demonstration
  const [properties, setProperties] = useState<AdminProperty[]>([]);

  // Filters State
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Drawer State
  const [drawerProperty, setDrawerProperty] = useState<AdminProperty | null>(null);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/admin/login');
    } else {
        // Hydrate
        const builders = ['Rahul Constructions', 'MK Builders', 'Elite Estates', 'Metropolitan Hubs'];
        const statuses: ('Active' | 'Pending' | 'Booked' | 'Rejected')[] = ['Active', 'Pending', 'Booked', 'Rejected', 'Active', 'Pending', 'Active'];
        const hydrated = mockProperties.map((p, idx) => ({
            ...p,
            adminStatus: statuses[idx % statuses.length],
            builderName: builders[idx % builders.length],
            listedDate: `1${idx % 9 + 1} Oct 2025`
        }));
        setProperties(hydrated);
    }
  }, [user, isAuthenticated, router]);

  const filteredProperties = useMemo(() => {
    return properties.filter(prop => {
        const matchesSearch = prop.title.toLowerCase().includes(search.toLowerCase()) || 
                              prop.id.toLowerCase().includes(search.toLowerCase()) ||
                              prop.builderName.toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter === 'All' || prop.type.includes(typeFilter);
        const matchesStatus = statusFilter === 'All' || prop.adminStatus === statusFilter;
        const matchesCity = cityFilter === 'All' || prop.location.city === cityFilter;
        
        return matchesSearch && matchesType && matchesStatus && matchesCity;
    });
  }, [properties, search, typeFilter, statusFilter, cityFilter]);

  const paginatedProperties = useMemo(() => {
     const startIndex = (currentPage - 1) * itemsPerPage;
     return filteredProperties.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProperties, currentPage]);

  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);

  if (!isMounted || !user) return null;

  // KPIs
  const kpiStats = {
      total: properties.length,
      active: properties.filter(p => p.adminStatus === 'Active').length,
      pending: properties.filter(p => p.adminStatus === 'Pending').length,
      booked: properties.filter(p => p.adminStatus === 'Booked').length,
      rejected: properties.filter(p => p.adminStatus === 'Rejected').length,
  };

  // Actions
  const updateStatus = (id: string, newStatus: AdminProperty['adminStatus'], successMessage: string) => {
     setProperties(prev => prev.map(p => p.id === id ? { ...p, adminStatus: newStatus } : p));
     toast.success(successMessage);
     if (drawerProperty && drawerProperty.id === id) {
        setDrawerProperty(prev => prev ? { ...prev, adminStatus: newStatus } : null);
     }
  };

  const removeProperty = (id: string) => {
     setProperties(prev => prev.filter(p => p.id !== id));
     setDrawerProperty(null);
     toast.error('Property strictly purged from core database.');
  };

  // UI Constructors
  const StatusBadge = ({ status }: { status: AdminProperty['adminStatus'] }) => {
     switch(status) {
        case 'Active': return <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Active</span>;
        case 'Pending': return <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Pending</span>;
        case 'Booked': return <span className="bg-[#0087EB]/10 text-[#0087EB] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Booked</span>;
        case 'Rejected': return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Rejected</span>;
     }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827] overflow-x-hidden">
      <AdminSidebar />

      {/* Drawer Overlay */}
      <div 
        className={`fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${drawerProperty ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setDrawerProperty(null)}
      >
         <div 
           className={`absolute right-0 top-0 w-full sm:w-[500px] bg-white h-full shadow-2xl flex flex-col transform transition-transform duration-500 will-change-transform ${drawerProperty ? 'translate-x-0' : 'translate-x-full'}`}
           onClick={e => e.stopPropagation()}
         >
            {drawerProperty && (
               <>
                  <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur z-10">
                     <div>
                        <h3 className="text-2xl font-black text-[#111827]">Property Details</h3>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">ID: {drawerProperty.id}</p>
                     </div>
                     <button onClick={() => setDrawerProperty(null)} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors">
                        <X className="w-5 h-5" />
                     </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-8 relative">
                     <div className="absolute top-10 right-10 z-10">
                         <StatusBadge status={drawerProperty.adminStatus} />
                     </div>

                     <div className="grid grid-cols-2 gap-3 mb-8">
                        {drawerProperty.photos && drawerProperty.photos.length > 0 ? (
                           <>
                             <div className="col-span-2 relative h-48 rounded-xl overflow-hidden shadow-sm">
                                <Image src={drawerProperty.photos[0]} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                             </div>
                             {drawerProperty.photos[1] && (
                                <div className="col-span-1 relative h-32 rounded-xl overflow-hidden shadow-sm">
                                   <Image src={drawerProperty.photos[1]} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                                </div>
                             )}
                             {drawerProperty.photos[2] && (
                                <div className="col-span-1 relative h-32 rounded-xl overflow-hidden shadow-sm">
                                   <Image src={drawerProperty.photos[2]} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                                </div>
                             )}
                           </>
                        ) : (
                           <div className="col-span-2 h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                              <Home className="w-10 h-10 text-gray-300" />
                           </div>
                        )}
                     </div>

                     <div className="space-y-8">
                        <div>
                           <h4 className="text-2xl font-black text-[#111827] mb-2">{drawerProperty.title}</h4>
                           <div className="flex items-center gap-2 text-gray-500 text-sm font-bold">
                              <MapPin className="w-5 h-5 text-gray-400" />
                              <span>{drawerProperty.location.address}, {drawerProperty.location.city}</span>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                              <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Configuration</p>
                              <p className="text-[#111827] font-black">{drawerProperty.type}</p>
                           </div>
                           <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                              <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Valuation</p>
                              <p className="text-[#0087EB] font-black">₹{drawerProperty.price.toLocaleString('en-IN')}</p>
                           </div>
                        </div>

                        <div>
                           <h5 className="text-sm font-black text-[#111827] uppercase tracking-widest mb-4">Network Partner Entity</h5>
                           <div className="flex items-center gap-4 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                              <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 font-black">
                                 {drawerProperty.builderName.substring(0,2).toUpperCase()}
                              </div>
                              <div>
                                 <p className="font-black text-[#111827]">{drawerProperty.builderName}</p>
                                 <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Verified PropNest Partner</p>
                              </div>
                           </div>
                        </div>

                        <div>
                           <h5 className="text-sm font-black text-[#111827] uppercase tracking-widest mb-4">Live Parameter Matrix</h5>
                           <div className="space-y-4">
                              <div>
                                 <div className="flex justify-between text-xs mb-2">
                                    <span className="font-bold text-gray-600">Location Viability Index</span>
                                    <span className="font-black text-[#111827]">{drawerProperty.locationScore}/10</span>
                                 </div>
                                 <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(drawerProperty.locationScore / 10) * 100}%` }}></div>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="p-8 bg-gray-50 border-t border-gray-200 flex flex-col gap-3">
                     <div className="flex gap-3">
                        {drawerProperty.adminStatus === 'Pending' && (
                           <>
                             <button onClick={() => updateStatus(drawerProperty.id, 'Active', 'Property successfully activated.')} className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-black hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20 active:scale-95 flex justify-center items-center gap-2">
                                <CheckCircle className="w-4 h-4"/> Approve
                             </button>
                             <button onClick={() => updateStatus(drawerProperty.id, 'Rejected', 'Property sent to rejection bin.')} className="flex-1 py-4 bg-white border border-red-200 text-red-600 rounded-2xl font-black hover:bg-red-50 transition-colors active:scale-95">
                                Reject
                             </button>
                           </>
                        )}
                        {drawerProperty.adminStatus === 'Booked' && (
                           <button onClick={() => updateStatus(drawerProperty.id, 'Active', 'Booking lock cleared.')} className="flex-1 py-4 bg-amber-500 text-white rounded-2xl font-black hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20 active:scale-95 flex justify-center items-center gap-2">
                              <Unlock className="w-4 h-4"/> Forcibly Unbook
                           </button>
                        )}
                        {drawerProperty.adminStatus === 'Rejected' && (
                           <button onClick={() => updateStatus(drawerProperty.id, 'Active', 'Property restored to active list.')} className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-black hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20 active:scale-95 flex justify-center items-center gap-2">
                              <RefreshCcw className="w-4 h-4"/> Restore
                           </button>
                        )}
                     </div>
                     <button onClick={() => removeProperty(drawerProperty.id)} className="w-full py-4 bg-[#111827] text-white rounded-2xl font-black hover:bg-black transition-colors active:scale-95 flex items-center justify-center gap-2">
                        <Trash2 className="w-4 h-4 text-red-400"/> Purge from Network
                     </button>
                  </div>
               </>
            )}
         </div>
      </div>

      {/* Main Core View */}
      <main className="ml-[260px] pt-16 px-10 pb-20 min-h-screen">
        
        {/* Header */}
        <header className="mb-10">
          <h2 className="text-5xl font-black tracking-tight text-[#111827] mb-2 leading-tight flex items-center gap-4">
             Global Registry Array
          </h2>
          <p className="text-xl text-gray-600 font-bold">Comprehensive data warehouse mapping all active and archived registry nodes.</p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-5 gap-4 mb-10">
           <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-white">
              <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Total Payload</p>
              <p className="text-4xl font-black text-[#111827]">{kpiStats.total}</p>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-600 font-black">
                 <TrendingUp className="w-4 h-4" /> Volume up 12%
              </div>
           </div>
           <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-white border-b-4 border-b-emerald-400">
              <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Active Renders</p>
              <p className="text-4xl font-black text-[#111827]">{kpiStats.active}</p>
           </div>
           <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-white border-b-4 border-b-amber-400">
              <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Awaiting Checks</p>
              <p className="text-4xl font-black text-[#111827]">{kpiStats.pending}</p>
           </div>
           <div className="bg-[#0087EB]/5 backdrop-blur-xl p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-white border-b-4 border-b-[#0087EB]">
              <p className="text-[10px] uppercase font-black text-[#0087EB] tracking-widest mb-1">Booked In Process</p>
              <p className="text-4xl font-black text-[#111827]">{kpiStats.booked}</p>
           </div>
           <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-white border-b-4 border-b-red-400">
              <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-1">Flagged Errata</p>
              <p className="text-4xl font-black text-[#111827]">{kpiStats.rejected}</p>
           </div>
        </div>

        {/* Dynamic Filters */}
        <div className="bg-white/60 backdrop-blur-2xl rounded-2xl p-4 shadow-sm border border-white mb-8 flex flex-wrap items-center gap-3">
           <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0087EB] font-black" />
              <input 
                 className="w-full pl-12 pr-6 py-3.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-[#0087EB]/20 outline-none text-sm font-bold text-[#111827]" 
                 placeholder="Locate UID, Title, or Architect..." 
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
              />
           </div>
           
           <select 
             value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
             className="bg-white border border-gray-100 rounded-xl py-3.5 px-6 min-w-[140px] focus:ring-2 focus:ring-[#0087EB]/20 text-sm font-black text-gray-600 outline-none cursor-pointer"
           >
              <option value="All">All Formats</option>
              <option value="Apartment">Apartments</option>
              <option value="Villa">Villas</option>
              <option value="Plot">Plots</option>
           </select>

           <select 
             value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
             className="bg-white border border-gray-100 rounded-xl py-3.5 px-6 min-w-[140px] focus:ring-2 focus:ring-[#0087EB]/20 text-sm font-black text-gray-600 outline-none cursor-pointer"
           >
              <option value="All">All Statuses</option>
              <option value="Active">Active Nodes</option>
              <option value="Pending">Pending Auth</option>
              <option value="Booked">Locked Nodes</option>
              <option value="Rejected">Quarantined</option>
           </select>
        </div>

        {/* Master Table Structure */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.03)] border border-white overflow-hidden">
           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                 <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                       <th className="px-6 py-5 rounded-tl-3xl">Rank</th>
                       <th className="px-6 py-5">Property Hash</th>
                       <th className="px-6 py-5">Partner</th>
                       <th className="px-6 py-5">Format</th>
                       <th className="px-6 py-5">Node Value</th>
                       <th className="px-6 py-5 text-center">Status</th>
                       <th className="px-6 py-5 text-center">AI Rating</th>
                       <th className="px-6 py-5 text-right rounded-tr-3xl">Oversight</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-50">
                    {paginatedProperties.length === 0 ? (
                       <tr>
                          <td colSpan={8} className="py-20 text-center">
                             <ShieldAlert className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                             <p className="font-black text-[#111827]">Zero Mapping Matrix Returns</p>
                             <p className="text-xs font-bold text-gray-500 mt-1">Try resetting filter constraints.</p>
                          </td>
                       </tr>
                    ) : (
                       paginatedProperties.map((prop, index) => (
                         <tr key={prop.id} className="hover:bg-sky-50/50 transition-colors cursor-pointer group" onClick={() => setDrawerProperty(prop)}>
                            <td className="px-6 py-4 text-xs font-black text-gray-300">
                               {(currentPage - 1) * itemsPerPage + index + 1 < 10 ? `0${(currentPage - 1) * itemsPerPage + index + 1}` : (currentPage - 1) * itemsPerPage + index + 1}
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-4">
                                  <div className="w-14 h-10 rounded-lg overflow-hidden bg-gray-100 relative shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0">
                                     {prop.photos && prop.photos.length > 0 ? (
                                       <Image src={prop.photos[0]} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                                     ) : (
                                       <Home className="w-4 h-4 text-gray-300 m-auto mt-3" />
                                     )}
                                  </div>
                                  <span className="font-black text-[#111827] text-sm group-hover:text-[#0087EB] transition-colors">{prop.title}</span>
                               </div>
                            </td>
                            <td className="px-6 py-4 text-xs font-black text-gray-500">{prop.builderName}</td>
                            <td className="px-6 py-4">
                               <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
                                  {prop.type.split(' ')[0]}
                               </span>
                            </td>
                            <td className="px-6 py-4 font-black text-[#0087EB]">₹{prop.price.toLocaleString('en-IN')}</td>
                            <td className="px-6 py-4 text-center">
                               <StatusBadge status={prop.adminStatus} />
                            </td>
                            <td className="px-6 py-4 text-center">
                               <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-[10px] font-black border border-indigo-100">{prop.locationScore}/10</span>
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                  <button onClick={() => setDrawerProperty(prop)} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-[#0087EB] hover:bg-sky-100 transition-colors">
                                     <Eye className="w-4 h-4" />
                                  </button>
                                  {prop.adminStatus !== 'Pending' && prop.adminStatus !== 'Booked' && (
                                     <button onClick={() => removeProperty(prop.id)} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                     </button>
                                  )}
                               </div>
                            </td>
                         </tr>
                       ))
                    )}
                 </tbody>
              </table>
           </div>

           {/* Pagination Footer */}
           {totalPages > 0 && (
             <div className="px-8 py-5 bg-white/50 border-t border-gray-100 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-500">
                <p>Outputting {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredProperties.length)} of {filteredProperties.length} active nodes</p>
                <div className="flex gap-2">
                   <button 
                     disabled={currentPage === 1}
                     onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                     className="px-4 py-2.5 rounded-full border border-gray-200 hover:bg-gray-50 hover:text-[#111827] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     Prev Seq
                   </button>
                   {Array.from({length: totalPages}, (_, i) => i + 1).map(page => (
                      <button 
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 rounded-full transition-colors flex items-center justify-center text-sm ${currentPage === page ? 'bg-[#0087EB] text-white shadow-md' : 'border border-gray-200 hover:bg-gray-50'}`}
                      >
                         {page}
                      </button>
                   ))}
                   <button 
                     disabled={currentPage === totalPages}
                     onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                     className="px-4 py-2.5 rounded-full border border-gray-200 hover:bg-gray-50 hover:text-[#111827] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     Next Seq
                   </button>
                </div>
             </div>
           )}
        </div>

      </main>
    </div>
    </ProtectedRoute>
  );
}
