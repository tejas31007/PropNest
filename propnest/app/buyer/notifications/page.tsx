'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, Search, Bell, Heart,
  MessageCircle, Home, TrendingDown, Settings, ShieldCheck,
  ArrowRight, Download, X, Check, CheckCircle2
} from 'lucide-react';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockNotifications, mockProperties } from '@/lib/mock-data';
import { toast } from 'sonner';

type Notif = (typeof mockNotifications)[0] & { localIsRead: boolean };

export default function BuyerNotificationsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [activeTab, setActiveTab] = useState('All');
  const [showSettings, setShowSettings] = useState(false);

  // Settings State Flags
  const [optEmail, setOptEmail] = useState(true);
  const [optSms, setOptSms] = useState(false);
  const [prefDeal, setPrefDeal] = useState(true);
  const [prefListing, setPrefListing] = useState(true);
  const [prefPrice, setPrefPrice] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user) {
      router.push('/login');
      return;
    }

    // Filter notifications for user, or show all for demo if empty
    let userNotifs = mockNotifications.filter(n => n.userId === user.id);
    if (userNotifs.length === 0) {
      userNotifs = mockNotifications;
    }

    // Bind local state
    setNotifs(userNotifs.map(n => ({ ...n, localIsRead: n.isRead })));
    
  }, [user, isAuthenticated, router]);

  if (!isMounted || !user) return null;

  const handleMarkAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, localIsRead: true })));
    toast('All notifications marked as read.');
  };

  const handleMarkRead = (id: string, currentStatus: boolean, link: string) => {
    if (!currentStatus) {
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, localIsRead: true } : n));
    }
    // Action -> Navigation usually occurs here, but simulated
    if (link) router.push(link);
  };

  // Derive Filters and Counts
  const dealCount = notifs.filter(n => n.type === 'deal').length;
  const listingCount = notifs.filter(n => n.type === 'listing').length;
  const priceCount = notifs.filter(n => n.type === 'price').length;
  const systemCount = notifs.filter(n => n.type === 'system').length;
  const unreadCount = notifs.filter(n => !n.localIsRead).length;

  const displayNotifs = notifs.filter(n => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Deal Updates') return n.type === 'deal';
    if (activeTab === 'New Listings') return n.type === 'listing';
    if (activeTab === 'Price Drops') return n.type === 'price';
    if (activeTab === 'System') return n.type === 'system';
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Function to format time locally
  const getRelativeTime = (isoString: string) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hrs ago`;
    return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const TopNavigation = () => (
    <nav className="fixed top-0 w-full z-40 bg-white/70 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.06)] h-20 flex justify-between items-center px-6 md:px-8 font-['Plus_Jakarta_Sans']">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-2xl font-black bg-gradient-to-br from-[#0087EB] to-cyan-500 bg-clip-text text-transparent tracking-tight">PropNest</Link>
        <div className="hidden md:flex items-center gap-6">
          <Link href="/buyer/dashboard" className="text-gray-500 font-bold hover:text-[#0087EB] transition-colors">Properties</Link>
          <Link href="/buyer/saved" className="text-gray-500 font-bold hover:text-[#0087EB] transition-colors">Collections</Link>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center bg-gray-50 border border-gray-100 rounded-full px-4 py-2 shadow-inner">
          <Search className="text-gray-400 w-4 h-4" />
          <input className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-48 font-semibold text-gray-700 outline-none" placeholder="Search..." type="text"/>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-full hover:bg-sky-50 transition-colors text-[#0087EB] border-b-2 border-[#0087EB]">
            <Bell className="w-5 h-5 fill-[#0087EB]" />
            {unreadCount > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
          </button>
          <Link href="/buyer/saved" className="p-2 rounded-full hover:bg-gray-50 transition-colors text-gray-500">
            <Heart className="w-5 h-5" />
          </Link>
          <Link href="/buyer/profile" className="w-10 h-10 rounded-full border-2 border-gray-200 overflow-hidden bg-gradient-to-tr from-[#0087EB] to-cyan-400 text-white flex items-center justify-center font-bold shadow-sm cursor-pointer">
            {user.name.substring(0,2).toUpperCase()}
          </Link>
        </div>
      </div>
    </nav>
  );

  return (
    <ProtectedRoute allowedRoles={['buyer', 'builder', 'admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827] overflow-x-hidden relative">
      <TopNavigation />

      <main className="pt-32 pb-20 px-4 md:px-8 max-w-5xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-5xl font-black tracking-tight text-[#111827]">Notifications</h1>
            <p className="text-gray-600 mt-2 font-bold text-lg">Stay updated with your real estate journey.</p>
          </div>
          <div className="flex items-center gap-6">
            <button onClick={handleMarkAllRead} className="text-[#0087EB] font-black hover:underline transition-all">Mark all as read</button>
            <button onClick={() => setShowSettings(!showSettings)} className="flex items-center justify-center w-12 h-12 rounded-full bg-white/80 backdrop-blur-md text-[#111827] hover:scale-110 active:scale-95 transition-transform shadow-[0_10px_20px_rgba(0,0,0,0.05)] border border-white">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-6">
           <button onClick={() => setActiveTab('All')} className={`px-6 py-3.5 rounded-full font-black flex items-center gap-2 whitespace-nowrap transition-all ${activeTab === 'All' ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 border border-[#0087EB]' : 'bg-white/60 backdrop-blur-md text-gray-500 hover:bg-white border border-white'}`}>
             All <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'All' ? 'bg-white/20 text-white' : 'bg-gray-100/80 text-gray-400'}`}>{notifs.length}</span>
           </button>
           <button onClick={() => setActiveTab('Deal Updates')} className={`px-6 py-3.5 rounded-full font-black flex items-center gap-2 whitespace-nowrap transition-all ${activeTab === 'Deal Updates' ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 border border-[#0087EB]' : 'bg-white/60 backdrop-blur-md text-gray-500 hover:bg-white border border-white'}`}>
             Deal Updates <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'Deal Updates' ? 'bg-white/20 text-white' : 'bg-gray-100/80 text-gray-400'}`}>{dealCount}</span>
           </button>
           <button onClick={() => setActiveTab('New Listings')} className={`px-6 py-3.5 rounded-full font-black flex items-center gap-2 whitespace-nowrap transition-all ${activeTab === 'New Listings' ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 border border-[#0087EB]' : 'bg-white/60 backdrop-blur-md text-gray-500 hover:bg-white border border-white'}`}>
             New Listings <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'New Listings' ? 'bg-white/20 text-white' : 'bg-gray-100/80 text-gray-400'}`}>{listingCount}</span>
           </button>
           <button onClick={() => setActiveTab('Price Drops')} className={`px-6 py-3.5 rounded-full font-black flex items-center gap-2 whitespace-nowrap transition-all ${activeTab === 'Price Drops' ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 border border-[#0087EB]' : 'bg-white/60 backdrop-blur-md text-gray-500 hover:bg-white border border-white'}`}>
             Price Drops <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'Price Drops' ? 'bg-white/20 text-white' : 'bg-gray-100/80 text-gray-400'}`}>{priceCount}</span>
           </button>
           <button onClick={() => setActiveTab('System')} className={`px-6 py-3.5 rounded-full font-black flex items-center gap-2 whitespace-nowrap transition-all ${activeTab === 'System' ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 border border-[#0087EB]' : 'bg-white/60 backdrop-blur-md text-gray-500 hover:bg-white border border-white'}`}>
             System <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'System' ? 'bg-white/20 text-white' : 'bg-gray-100/80 text-gray-400'}`}>{systemCount}</span>
           </button>
        </div>

        {/* List Container */}
        <div className="flex flex-col gap-1 rounded-[2rem] overflow-hidden bg-white/40 shadow-[0_20px_40px_rgba(0,0,0,0.05)] border border-white/50 backdrop-blur-2xl">
           {displayNotifs.length === 0 ? (
             <div className="p-16 text-center text-gray-500 font-bold bg-white/80">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                No "{activeTab}" notifications found.
             </div>
           ) : (
             displayNotifs.map(n => {
               const unread = !n.localIsRead;
               
               // Determine icon & colors
               let Icon = Bell;
               let iconBg = 'bg-gray-100';
               let iconColor = 'text-gray-500';
               let borderColor = 'border-l-sky-400';
               let actionText = 'View Details';

               if (n.type === 'deal') {
                 Icon = MessageCircle;
                 iconBg = 'bg-sky-100';
                 iconColor = 'text-sky-600';
                 borderColor = 'border-l-[#0087EB]';
                 actionText = n.title.includes('Finalized') ? 'Download Deal Summary' : 'Open Deal Room';
               } else if (n.type === 'listing') {
                 Icon = Home;
                 iconBg = 'bg-purple-100';
                 iconColor = 'text-purple-600';
                 borderColor = 'border-l-purple-500';
                 actionText = 'View Property';
               } else if (n.type === 'price') {
                 Icon = TrendingDown;
                 iconBg = 'bg-emerald-100';
                 iconColor = 'text-emerald-600';
                 borderColor = 'border-l-emerald-500';
                 actionText = 'View Property';
               } else if (n.type === 'system') {
                 Icon = ShieldCheck;
                 iconBg = 'bg-gray-100';
                 iconColor = 'text-gray-600';
                 borderColor = 'border-l-gray-400';
                 actionText = 'View Settings';
               }

               // Extract special content (like image for Listing map)
               let propertyImg = null;
               if (n.type === 'listing' || n.type === 'price') {
                 // Try mapping the link id if it exists
                 const pId = n.link.split('/').pop();
                 const p = mockProperties.find(x => x.id === pId);
                 if (p && p.photos) propertyImg = p.photos[0];
               }

               return (
                 <div 
                   key={n.id}
                   onClick={() => handleMarkRead(n.id, n.localIsRead, n.link)}
                   className={`group relative p-6 flex flex-col md:flex-row gap-6 items-start transition-all cursor-pointer ${unread ? `bg-white/95 border-l-[6px] ${borderColor}` : 'bg-white/70 border-l-[6px] border-l-transparent hover:bg-white'} border-b border-gray-100/50 last:border-b-0`}
                 >
                    <div className="relative shrink-0 mt-1">
                       <div className={`w-14 h-14 rounded-2xl ${iconBg} ${iconColor} flex items-center justify-center border border-white shadow-sm`}>
                          <Icon className="w-6 h-6" />
                       </div>
                       {unread && <div className={`absolute -top-1 -right-1 w-4 h-4 bg-[#0087EB] rounded-full border-2 border-white`}></div>}
                    </div>

                    <div className="flex-1 w-full">
                       <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                          <h3 className={`font-black text-xl tracking-tight pr-4 ${unread ? 'text-[#111827]' : 'text-gray-700'}`}>{n.title}</h3>
                          <span className={`text-[10px] font-black uppercase tracking-widest shrink-0 ${unread ? 'text-[#0087EB]' : 'text-gray-400'}`}>{getRelativeTime(n.createdAt)}</span>
                       </div>
                       
                       <p className={`mb-5 font-semibold text-base leading-relaxed ${unread ? 'text-gray-600' : 'text-gray-500'}`}>{n.body}</p>

                       {(propertyImg && (n.type === 'listing' || n.type === 'price')) && (
                          <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl mb-5 max-w-sm border border-gray-100">
                             <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm relative">
                               <Image src={propertyImg} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
                             </div>
                             <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-bold text-[#111827] truncate">Linked Property View</p>
                                <p className="text-[10px] uppercase font-black tracking-widest text-[#0087EB] mt-0.5">Click to Inspect</p>
                             </div>
                          </div>
                       )}

                       <div className="inline-flex items-center gap-2 text-[#0087EB] font-black group-hover:gap-3 transition-all text-sm uppercase tracking-widest">
                           {actionText} {n.title.includes('Finalized') ? <Download className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                       </div>
                    </div>
                 </div>
               );
             })
           )}
        </div>
      </main>

      {/* Settings Panel Sliding Overlay */}
      {/* Backdrop */}
      {showSettings && (
        <div onClick={() => setShowSettings(false)} className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-[60] animate-in fade-in transition-opacity"></div>
      )}
      
      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-[340px] bg-white shadow-[-\-20px_0_40px_rgba(0,0,0,0.1)] z-[70] transform transition-transform duration-300 ease-out flex flex-col font-['Plus_Jakarta_Sans'] ${showSettings ? 'translate-x-0' : 'translate-x-full'}`}>
         
         <div className="p-8 flex flex-col h-full overflow-y-auto">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
               <h2 className="text-3xl font-black text-[#111827] tracking-tight">Settings</h2>
               <button onClick={() => setShowSettings(false)} className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500">
                  <X className="w-6 h-6" />
               </button>
            </div>

            <div className="flex flex-col gap-8 flex-1">
               
               <div className="space-y-6">
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg w-fit">Channels</h3>
                  
                  <label className="flex items-center justify-between cursor-pointer group">
                     <span className="font-bold text-[#111827]">Email Updates</span>
                     <div className={`relative w-12 h-7 rounded-full transition-colors flex items-center px-1 ${optEmail ? 'bg-[#0087EB]' : 'bg-gray-300'}`}>
                        <input type="checkbox" className="hidden" checked={optEmail} onChange={() => setOptEmail(!optEmail)}/>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${optEmail ? 'translate-x-5' : 'translate-x-0'}`}></div>
                     </div>
                  </label>
                  
                  <label className="flex items-center justify-between cursor-pointer group">
                     <span className="font-bold text-[#111827]">SMS Alerts</span>
                     <div className={`relative w-12 h-7 rounded-full transition-colors flex items-center px-1 ${optSms ? 'bg-[#0087EB]' : 'bg-gray-300'}`}>
                        <input type="checkbox" className="hidden" checked={optSms} onChange={() => setOptSms(!optSms)}/>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${optSms ? 'translate-x-5' : 'translate-x-0'}`}></div>
                     </div>
                  </label>
               </div>

               <div className="space-y-6 pt-8 border-t border-gray-100">
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg w-fit">Alert Map</h3>
                  
                  <label className="flex items-center justify-between cursor-pointer">
                     <span className="font-bold text-[#111827]">Deal Messages</span>
                     <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${prefDeal ? 'bg-[#0087EB]' : 'bg-gray-200'}`}>
                       <input type="checkbox" className="hidden" checked={prefDeal} onChange={() => setPrefDeal(!prefDeal)}/>
                       {prefDeal && <Check className="w-4 h-4 text-white" />}
                     </div>
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                     <span className="font-bold text-[#111827]">New Listings</span>
                     <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${prefListing ? 'bg-[#0087EB]' : 'bg-gray-200'}`}>
                       <input type="checkbox" className="hidden" checked={prefListing} onChange={() => setPrefListing(!prefListing)}/>
                       {prefListing && <Check className="w-4 h-4 text-white" />}
                     </div>
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                     <span className="font-bold text-[#111827]">Price Drops</span>
                     <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${prefPrice ? 'bg-[#0087EB]' : 'bg-gray-200'}`}>
                       <input type="checkbox" className="hidden" checked={prefPrice} onChange={() => setPrefPrice(!prefPrice)}/>
                       {prefPrice && <Check className="w-4 h-4 text-white" />}
                     </div>
                  </label>
                  
                  <label className="flex items-center justify-between opacity-50 cursor-not-allowed">
                     <span className="font-bold text-[#111827] flex items-center gap-2">Account Core <ShieldCheck className="w-4 h-4 text-gray-400"/></span>
                     <div className={`w-6 h-6 rounded-md flex items-center justify-center bg-gray-300`}>
                       <Check className="w-4 h-4 text-white" />
                     </div>
                  </label>
               </div>
            </div>

            <button onClick={() => {toast("Preferences updated."); setShowSettings(false);}} className="mt-8 w-full py-4 rounded-2xl bg-[#111827] text-white font-black text-lg shadow-xl shadow-black/10 hover:bg-black active:scale-95 transition-all">
                Sync Settings
            </button>
         </div>
      </div>

    </div>
    </ProtectedRoute>
  );
}
