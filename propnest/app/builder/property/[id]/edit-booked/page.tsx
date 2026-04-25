'use client';

import { use } from 'react';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
   LayoutDashboard, List, PlusSquare, Handshake, TrendingUp, User as UserIcon, LogOut,
   MapPin, AlertTriangle, ArrowRight, Calendar, Lock, X, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties, mockDeals } from '@/lib/mock-data';

type Props = { params: Promise<{ id: string }> };

export default function EditBookedPropertyPage({ params }: Props) {
   const { id } = use(params);
   const router = useRouter();
   const { user, isAuthenticated, logout } = useAuthStore();
   const [isMounted, setIsMounted] = useState(false);

   const [propData, setPropData] = useState<any>(null);
   const [dealId, setDealId] = useState<string | null>(null);

   useEffect(() => {
      setIsMounted(true);

      if (!isAuthenticated || !user || user.role !== 'builder') {
         router.push('/login');
         return;
      }

      const prop = mockProperties.find(p => p.id === id && p.builderId === user.id);
      if (!prop) {
         router.push('/builder/listings');
         return;
      }

      setPropData(prop);

      const activeDeal = mockDeals.find(d => d.propertyId === prop.id && d.status === 'active');
      if (activeDeal) setDealId(activeDeal.id);
      else setDealId('deal_1'); // fallback mock link if no exact deal mapped but status requested booked

   }, [user, isAuthenticated, router, id]);

   if (!isMounted || !user || !propData) return null;

   const handleLogout = () => {
      logout();
      router.push('/');
   };

   const formattedPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(propData.price);

   return (
      <div className="min-h-screen bg-[#e6e8e6] flex font-['Plus_Jakarta_Sans']">

         {/* Sidebar */}
         <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0B101E] border-r border-gray-800 z-40 flex flex-col py-8 px-4 hidden md:flex text-gray-400">
            <div className="mb-12 px-4 border-b border-gray-800 pb-4 -mt-4">
               <h1 className="text-2xl font-bold tracking-tight text-white">Builder Console</h1>
               <p className="text-[10px] uppercase tracking-widest text-[#0087EB] font-bold mt-1">Premium Access</p>
            </div>

            <nav className="flex-1 space-y-2">
               <Link href="/builder/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:text-white hover:bg-gray-800/50 font-medium transition-all">
                  <LayoutDashboard className="w-5 h-5" /> Dashboard
               </Link>
               <Link href="/builder/listings" className="flex items-center gap-3 px-4 py-3 rounded-xl text-white font-bold bg-[#0087EB] shadow-[0_0_15px_rgba(0,135,235,0.3)] transition-all">
                  <List className="w-5 h-5" /> My Listings
               </Link>
               <Link href="/builder/property/new" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:text-white hover:bg-gray-800/50 font-medium transition-all">
                  <PlusSquare className="w-5 h-5" /> Add Property
               </Link>
               <Link href="/builder/deals" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:text-white hover:bg-gray-800/50 font-medium transition-all">
                  <Handshake className="w-5 h-5" /> Deal Rooms
               </Link>
               <Link href="/builder/ai-pricing" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:text-white hover:bg-gray-800/50 font-medium transition-all">
                  <TrendingUp className="w-5 h-5" /> AI Pricing Tool
               </Link>
               <Link href="/builder/profile" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:text-white hover:bg-gray-800/50 font-medium transition-all">
                  <UserIcon className="w-5 h-5" /> My Profile
               </Link>
            </nav>

            <div className="mt-auto pt-6">
               <button className="w-full bg-gray-800/50 hover:bg-gray-800 rounded-xl px-4 py-3 text-sm font-bold text-white transition-all">View Live Listings</button>
            </div>
         </aside>

         {/* Main Container */}
         <main className="flex-1 md:ml-64 bg-gradient-to-br from-[#cce6f4] via-[#e2ede0] to-[#f4e2cc] min-h-screen relative overflow-hidden flex flex-col">

            {/* Top Navbar */}
            <header className="bg-white/40 backdrop-blur-md px-8 py-4 flex items-center justify-between border-b border-white/20 sticky top-0 z-20">
               <div className="flex items-center gap-2 text-sm font-bold text-gray-500 uppercase tracking-widest">
                  <Link href="/builder/listings" className="hover:text-gray-900">My Listings</Link>
                  <span>›</span>
                  <span className="truncate max-w-[150px]">{propData.title}</span>
                  <span>›</span>
                  <span className="text-[#0087EB]">Edit</span>
               </div>
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-gray-600 border border-gray-100">{user.name.substring(0, 2).toUpperCase()}</div>
               </div>
            </header>

            <div className="w-full max-w-6xl mx-auto px-6 py-8 relative z-10 space-y-6 pb-40">

               <div className="flex items-center gap-4">
                  <h1 className="text-4xl font-black text-[#111827] tracking-tight">Edit Property</h1>
                  <span className="bg-[#0087EB] text-white text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-md">BOOKED</span>
               </div>

               {/* Locked Banner */}
               <div className="bg-[#FFDCA8]/90 backdrop-blur-md border border-[#FFB444]/50 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
                  <div className="flex gap-4 relative z-10">
                     <div className="w-10 h-10 rounded-full bg-[#111827] flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5 text-[#FFB444]" />
                     </div>
                     <div>
                        <h3 className="text-lg font-black text-[#111827]">Editing Locked</h3>
                        <p className="text-[#111827]/70 font-medium text-sm mt-1 mb-4 max-w-3xl leading-relaxed">
                           This property has an active deal. You cannot edit it while a deal is in progress. Once the deal is resolved, editing will be re-enabled.
                        </p>
                        <Link href={`/builder/deal/${dealId}`} className="inline-flex items-center gap-2 text-[#0087EB] font-black text-sm hover:underline">
                           View Active Deal Room <ArrowRight className="w-4 h-4" />
                        </Link>
                     </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  {/* Left Column */}
                  <div className="lg:col-span-8 space-y-6">

                     {/* 1. Basic Information */}
                     <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center gap-4 mb-8 text-[#111827]">
                           <div className="w-8 h-8 rounded-full bg-[#0087EB]/20 flex items-center justify-center font-black text-sm text-[#0087EB]">1</div>
                           <h2 className="text-xl font-bold tracking-tight">Basic Information</h2>
                        </div>

                        <div className="space-y-6 opacity-60 pointer-events-none select-none">

                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Property Name</label>
                              <div className="w-full bg-gray-100/80 rounded-xl px-5 py-4 font-bold text-[#111827]">{propData.title}</div>
                           </div>

                           <div className="grid grid-cols-2 gap-6">
                              <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Property Type</label>
                                 <div className="w-full bg-gray-100/80 rounded-xl px-5 py-4 font-bold text-[#111827]">{propData.type}</div>
                              </div>
                              <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Listing Price (INR)</label>
                                 <div className="w-full bg-gray-100/80 rounded-xl px-5 py-4 font-bold text-[#111827]">{formattedPrice}</div>
                              </div>
                           </div>

                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Description</label>
                              <div className="w-full bg-gray-100/80 rounded-xl px-5 py-4 font-bold text-[#111827] min-h-[120px] text-sm leading-relaxed">
                                 An architectural masterpiece nestled on the coastal cliffs, featuring panoramic ocean views, private infinity pool, and sustainable smart-home technology integrated throughout.
                              </div>
                           </div>

                        </div>
                     </div>

                     {/* 2. Location & Maps */}
                     <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center gap-4 mb-8 text-[#111827]">
                           <div className="w-8 h-8 rounded-full bg-[#111827]/10 flex items-center justify-center font-black text-sm text-[#111827]">2</div>
                           <h2 className="text-xl font-bold tracking-tight">Location & Maps</h2>
                        </div>

                        <div className="space-y-6 opacity-60 pointer-events-none select-none">

                           <div className="w-full h-[200px] bg-[#d2dbd2] rounded-2xl overflow-hidden relative border border-white/50 flex flex-col items-center justify-center">
                              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), repeating-linear-gradient(45deg, #000 25%, #fff 25%, #fff 75%, #000 75%, #000)', backgroundPosition: '0 0, 10px 10px', backgroundSize: '20px 20px' }}></div>
                              <MapPin className="w-10 h-10 text-[#556972] drop-shadow-md relative z-10" />
                           </div>

                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Full Address</label>
                              <div className="w-full bg-gray-100/80 rounded-xl px-5 py-4 font-bold text-[#111827] text-sm">
                                 1284 Pacific Coast Highway, Malibu, CA 90265
                              </div>
                           </div>

                        </div>
                     </div>

                  </div>

                  {/* Right Column */}
                  <div className="lg:col-span-4 space-y-6">

                     <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-6">Media Gallery</h3>

                        <div className="grid grid-cols-2 gap-3 mb-6 opacity-80 select-none pointer-events-none">
                           {propData.photos && propData.photos.slice(0, 3).map((photo: string, idx: number) => (
                              <div key={idx} className={`aspect-square rounded-2xl overflow-hidden relative border border-white/50 shadow-sm ${idx === 0 ? 'col-span-1' : ''}`}>
                                 <Image src={photo} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
                              </div>
                           ))}
                           {propData.photos && propData.photos.length > 3 && (
                              <div className="aspect-square rounded-2xl bg-gray-200/50 flex flex-col items-center justify-center relative border border-white/50 shadow-sm">
                                 <div className="w-8 h-8 flex items-center justify-center mb-1"><Image src="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=100&q=80" alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="opacity-10 object-cover" /></div>
                                 <span className="text-[10px] font-black text-gray-500">+{propData.photos.length - 3} MORE</span>
                              </div>
                           )}
                        </div>

                        <button disabled className="w-full bg-gray-200/50 text-gray-400 font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                           <Lock className="w-4 h-4" /> Edit Gallery Locked
                        </button>
                     </div>

                     <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-6">Property Metadata</h3>

                        <div className="space-y-4">
                           <div className="flex items-center justify-between opacity-70">
                              <span className="text-xs font-bold text-gray-500 flex items-center gap-2"><Calendar className="w-4 h-4" /> Created Date</span>
                              <span className="text-xs font-black text-[#111827]">Oct 24, 2023</span>
                           </div>
                           <div className="flex items-center justify-between opacity-70">
                              <span className="text-xs font-bold text-gray-500 flex items-center gap-2"><Calendar className="w-4 h-4" /> Last Modified</span>
                              <span className="text-xs font-black text-[#111827]">Jan 12, 2024</span>
                           </div>
                           <div className="flex items-center justify-between opacity-70">
                              <span className="text-xs font-bold text-gray-500 flex items-center gap-2"><List className="w-4 h-4" /> Listing ID</span>
                              <span className="text-xs font-black text-[#111827] uppercase">{propData.id}</span>
                           </div>
                        </div>
                     </div>

                  </div>

               </div>

            </div>

            {/* Bottom Fixed Bar */}
            <div className="fixed bottom-0 left-0 md:left-64 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 p-4 px-8 flex items-center justify-between z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
               <div className="flex items-center gap-4">
                  <Link href="/builder/listings" className="px-6 py-3 rounded-full border border-gray-300 font-bold text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-2">
                     <X className="w-4 h-4" /> Cancel
                  </Link>
               </div>

               <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                     <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">CHANGES RESTRICTED</p>
                     <p className="text-xs font-medium text-gray-500">Active deal room #{dealId?.split('_')[1]} active</p>
                  </div>
                  <button disabled className="bg-gray-200 text-gray-400 font-bold px-8 py-3 rounded-full cursor-not-allowed flex items-center gap-2 shadow-sm">
                     <Lock className="w-4 h-4" /> Save Changes
                  </button>
               </div>
            </div>

         </main>
      </div>
   );
}
