'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  LayoutDashboard, List, PlusSquare, Handshake, TrendingUp, User as UserIcon, LogOut, 
  Settings, Bell, AlertTriangle, X, Home, CheckCircle, MessageSquare
} from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, YAxis, Cell } from 'recharts';
import BuilderSidebar from '@/components/builder/BuilderSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockDeals, mockProperties } from '@/lib/mock-data';

export default function BuilderDashboard() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [showWarning, setShowWarning] = useState(true);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      if (!isAuthenticated || !user || user.role !== 'builder') {
        router.push('/login');
      }
    }
  }, [isMounted, isAuthenticated, user, router]);

  if (!isMounted || !user) {
    return null; // Return null to prevent hydration mismatch while redirecting
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // derived mock data
  const builderProperties = mockProperties.filter(p => p.builderId === user.id);
  const builderDeals = mockDeals.filter(d => d.builderId === user.id).slice(0, 5); // recent 5

  const stats = {
    total: builderProperties.length || 12,
    active: builderProperties.filter(p => p.status === 'approved').length || 8,
    inquiries: builderDeals.length > 0 ? builderDeals.length * 3 : 34,
    finalized: builderDeals.filter(d => d.status === 'finalized').length || 5
  };

  const chartData = [
    { name: 'Skyline Res', views: 2400 },
    { name: 'Emerald Gardens', views: 1800 },
    { name: 'Blue Villas', views: 3200 },
    { name: 'Metro Heights', views: 1200 },
    { name: 'Azure Tower', views: 2900 },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold bg-blue-100 text-blue-700 uppercase">Negotiation</span>;
      case 'finalized':
        return <span className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold bg-green-100 text-green-700 uppercase">Finalized</span>;
      case 'rejected':
        return <span className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold bg-red-100 text-red-700 uppercase">Closed</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold bg-amber-100 text-amber-700 uppercase">Pending KYC</span>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={['builder']}>
    <div className="min-h-screen bg-gray-50 flex font-['Plus_Jakarta_Sans']">
      <BuilderSidebar />

      {/* Main Column */}
      <main className="flex-1 md:ml-64 bg-gradient-to-br from-[#B1E3FF]/30 to-[#FFE0AE]/30 min-h-screen pb-20">
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-6 md:px-10 py-8 gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#111827]">Good morning, {user.name.split(' ')[0]} 👋</h2>
            <p className="text-gray-500 font-medium mt-1 text-sm md:text-base">{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-4 md:gap-6 self-end sm:self-auto">
            <div className="relative cursor-pointer hover:scale-105 transition-transform bg-white/50 p-2.5 rounded-full shadow-sm">
              <Bell className="w-5 h-5 text-gray-700" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
            </div>
            <div className="cursor-pointer hover:rotate-12 transition-transform bg-white/50 p-2.5 rounded-full shadow-sm hidden sm:block">
              <Settings className="w-5 h-5 text-gray-700" />
            </div>
            <Link href="/builder/property/new" className="bg-[#0087EB] text-white px-5 md:px-6 py-2.5 rounded-full font-bold shadow-lg shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all text-sm md:text-base">
              Add Property
            </Link>
          </div>
        </header>

        <div className="px-6 md:px-10 space-y-8">
          
          {/* Warning Banner */}
          {showWarning && (
            <div className="bg-amber-100/90 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between shadow-sm border border-amber-200">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-amber-900 font-bold text-sm md:text-base">Your account is under review.</p>
                  <p className="text-amber-800/80 text-xs md:text-sm font-medium mt-0.5">You'll be notified once approved. You cannot list properties until then.</p>
                </div>
              </div>
              <button onClick={() => setShowWarning(false)} className="p-2 hover:bg-amber-200/50 rounded-full text-amber-700 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Stats Multi-Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-white hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#0087EB]">
                  <Home className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden sm:block">Total</span>
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-[#111827]">{stats.total}</p>
              <p className="text-gray-500 font-medium mt-1 text-xs md:text-sm">Total Listings</p>
            </div>
            
            <div className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-white hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                  <CheckCircle className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden sm:block">Live</span>
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-[#111827]">{stats.active}</p>
              <p className="text-gray-500 font-medium mt-1 text-xs md:text-sm">Active Listings</p>
            </div>

            <div className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-white hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                  <MessageSquare className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden sm:block">Hot</span>
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-[#111827]">{stats.inquiries}</p>
              <p className="text-gray-500 font-medium mt-1 text-xs md:text-sm">Deal Inquiries</p>
            </div>

            <div className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-white hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <Handshake className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden sm:block">Done</span>
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-[#111827]">{stats.finalized}</p>
              <p className="text-gray-500 font-medium mt-1 text-xs md:text-sm">Deals Finalized</p>
            </div>
          </div>

          {/* Bar Chart & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            
            {/* Chart Area */}
            <div className="lg:col-span-2 bg-white/90 backdrop-blur-2xl rounded-3xl p-6 md:p-8 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
                <h3 className="text-lg md:text-xl font-bold text-[#111827]">Property Performance — Views this month</h3>
              </div>
              <div className="h-64 md:h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12, fontWeight: 600 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                    <Tooltip 
                      cursor={{ fill: 'transparent' }} 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="views" radius={[6, 6, 6, 6]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#0087EB" className="hover:opacity-80 transition-opacity cursor-pointer" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Promo / Action Block */}
            <div className="lg:col-span-1">
              <div className="bg-[#0087EB] p-8 md:p-10 rounded-3xl shadow-xl shadow-[#0087EB]/30 text-white flex flex-col justify-between h-full group hover:bg-[#0073C7] transition-colors relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="relative z-10">
                  <h3 className="text-2xl md:text-3xl font-extrabold mb-4 leading-tight">Start your next big project</h3>
                  <p className="text-blue-100 font-medium text-sm md:text-base leading-relaxed">Ready to showcase your newest development to thousands of verified investors?</p>
                </div>
                <div className="mt-10 relative z-10">
                  <Link href="/builder/property/new" className="bg-white text-[#0087EB] w-full py-4 rounded-full font-bold text-sm md:text-base flex items-center justify-center gap-2 group-hover:gap-4 transition-all shadow-lg active:scale-95">
                    Add New Property <PlusSquare className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
            
          </div>

          {/* Deals Table */}
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl p-6 md:p-8 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg md:text-xl font-bold text-[#111827]">Recent Deal Activity</h3>
              <Link href="/builder/deals" className="text-[#0087EB] font-bold text-sm flex items-center gap-2 hover:underline">
                View All Deals
              </Link>
            </div>
            
            <div className="overflow-x-auto pb-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                    <th className="pb-4 px-4 font-bold whitespace-nowrap">Property / Client</th>
                    <th className="pb-4 px-4 font-bold">Deal ID</th>
                    <th className="pb-4 px-4 font-bold">Status</th>
                    <th className="pb-4 px-4 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {builderDeals.length > 0 ? builderDeals.map((deal) => {
                    const property = mockProperties.find(p => p.id === deal.propertyId);
                    return (
                      <tr key={deal.id} className="group hover:bg-blue-50/50 transition-colors">
                        <td className="py-4 md:py-5 px-4 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden shadow-sm shrink-0 bg-gray-100">
                              {property?.photos?.[0] ? (
                                <Image src={property.photos[0]} alt="Property" width={48} height={48} className="w-full h-full object-cover" />
                              ) : (
                                <Home className="w-6 h-6 m-auto mt-3 text-gray-400" />
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-[#111827] text-sm line-clamp-1">{property?.title || 'Unknown Property'}</span>
                              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">Buyer: {deal.buyerId}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 md:py-5 px-4 font-bold text-gray-500 text-xs tracking-wider">{deal.id}</td>
                        <td className="py-4 md:py-5 px-4">
                          {getStatusBadge(deal.status)}
                        </td>
                        <td className="py-4 md:py-5 px-4 text-right">
                          <Link href={`/builder/deal/${deal.id}`} className="inline-flex items-center font-bold text-sm text-[#0087EB] hover:text-[#0073C7] bg-[#0087EB]/10 px-4 py-2 rounded-full hover:bg-[#0087EB]/20 transition-all">
                            Open <span className="ml-1 hidden sm:inline">&rarr;</span>
                          </Link>
                        </td>
                      </tr>
                    )
                  }) : (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-gray-500 text-sm font-medium">No recent deals found. Invite buyers to view your properties.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
    </ProtectedRoute>
  );
}
