'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, Search, Bell, Heart, MessageCircle, 
  Download, Star, AlertTriangle, ArrowRight, X, User as UserIcon, CheckCircle2 as BadgeCheck
} from 'lucide-react';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockDeals, mockProperties, mockBuilders } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function MyDealRoomsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  const [activeTab, setActiveTab] = useState('All Deals');
  const [deals, setDeals] = useState<any[]>([]);

  // Modals state
  const [withdrawDealId, setWithdrawDealId] = useState<string | null>(null);
  const [ratingDealId, setRatingDealId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'buyer') {
      router.push('/login');
      return;
    }

    // Filter deals for logged in buyer
    const userDeals = mockDeals.filter(d => d.buyerId === user.id);
    setDeals(userDeals);
  }, [user, isAuthenticated, router]);

  if (!isMounted || !user) return null;

  // Derive stats
  const activeCount = deals.filter(d => d.status === 'active').length;
  const finalizedCount = deals.filter(d => d.status === 'finalized').length;
  const rejectedCount = deals.filter(d => d.status === 'rejected').length;

  // Filter for tabs
  const filteredDeals = deals.filter(d => {
    if (activeTab === 'All Deals') return true;
    return d.status.toLowerCase() === activeTab.toLowerCase();
  });

  const handleWithdraw = () => {
    if (!withdrawDealId) return;
    // Local state update
    setDeals(prev => prev.map(d => d.id === withdrawDealId ? { ...d, status: 'rejected' } : d));
    setWithdrawDealId(null);
    toast("You have withdrawn from this deal.");
  };

  const handleDownloadSummary = (dealId: string, propTitle: string) => {
    const blob = new Blob([`DEAL SUMMARY\n\nProperty: ${propTitle}\nStatus: Finalized\nPlatform: PropNest`], {type:'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PropNest_Deal_${dealId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRateBuilder = () => {
    if (!ratingDealId || rating === 0) {
      toast.error("Please select a rating.");
      return;
    }
    toast.success("Thank you! Your feedback has been submitted.");
    setRatingDealId(null);
    setRating(0);
  };

  return (
    <ProtectedRoute allowedRoles={['buyer', 'builder', 'admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] flex flex-col text-[#111827]">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-white/70 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-amber-500 bg-clip-text text-transparent tracking-tight">PropNest</Link>
          <div className="hidden md:flex gap-6 items-center">
            <Link className="text-gray-500 hover:text-[#0087EB] font-bold transition-colors" href="/buyer/dashboard">Explore</Link>
            <Link className="text-[#0087EB] font-bold border-b-2 border-[#0087EB]" href="/buyer/deals">My Deals</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input className="pl-10 pr-4 py-2.5 bg-white/50 border border-white rounded-full text-sm focus:ring-2 focus:ring-[#0087EB]/20 w-64 shadow-sm outline-none font-semibold text-gray-700" placeholder="Search deals..." type="text"/>
          </div>
          <button className="text-gray-500 hover:text-[#0087EB] transition-colors"><Bell className="w-5 h-5"/></button>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0087EB] to-cyan-400 text-white font-bold flex items-center justify-center shadow-sm ml-2 border-2 border-white">
             {user.name.substring(0,2).toUpperCase()}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mt-24 flex-grow px-6 max-w-6xl mx-auto w-full pb-20 pt-8">
        
        {/* Page Header */}
        <header className="mb-12">
          <h1 className="text-5xl md:text-6xl font-black tracking-tight text-[#111827] mb-3 leading-tight">My Deal Rooms</h1>
          <p className="text-gray-600 text-lg font-medium">Your private negotiations with verified builders.</p>
          
          <div className="flex gap-8 mt-10">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#0087EB] shadow-[0_0_10px_rgba(0,135,235,0.4)]"></span>
              <span className="font-black text-[#0087EB] text-2xl">{activeCount}</span>
              <span className="text-xs uppercase tracking-widest font-bold text-gray-500">Active</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]"></span>
              <span className="font-black text-green-600 text-2xl">{finalizedCount}</span>
              <span className="text-xs uppercase tracking-widest font-bold text-gray-500">Finalized</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]"></span>
              <span className="font-black text-red-500 text-2xl">{rejectedCount}</span>
              <span className="text-xs uppercase tracking-widest font-bold text-gray-500">Rejected</span>
            </div>
          </div>
        </header>

        {/* Status Tabs */}
        <div className="flex gap-8 mb-10 border-b border-gray-400/20">
           {['All Deals', 'Active', 'Finalized', 'Rejected'].map(tab => (
             <button 
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`pb-4 text-sm font-extrabold tracking-tight transition-all duration-300 ${activeTab === tab ? 'text-[#0087EB] border-b-2 border-[#0087EB]' : 'text-gray-500 hover:text-[#0087EB]'}`}
             >
               {tab}
             </button>
           ))}
        </div>

        {/* Deals Stack */}
        <div className="flex flex-col gap-6">
           {filteredDeals.length === 0 ? (
             <div className="bg-white/60 backdrop-blur-2xl border border-white py-20 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm">
                <MessageCircle className="w-16 h-16 text-gray-300 mb-4" />
                <h3 className="text-2xl font-black text-[#111827] tracking-tight mb-2">No deal rooms yet</h3>
                <p className="text-gray-500 font-medium mb-8">You haven't initiated any offers on properties yet.</p>
                <Link href="/buyer/dashboard" className="bg-[#111827] text-white px-8 py-3.5 rounded-full font-bold hover:bg-black transition-colors shadow-lg shadow-black/10">
                   Browse Properties
                </Link>
             </div>
           ) : (
             filteredDeals.map(deal => {
               const property = mockProperties.find(p => p.id === deal.propertyId);
               const builder = mockBuilders.find(b => b.id === deal.builderId);
               if (!property || !builder) return null;

               const isFinalized = deal.status === 'finalized';
               const isRejected = deal.status === 'rejected';
               const isActive = deal.status === 'active';

               // Timestamps and Logic
               const lastMsg = deal.messages[deal.messages.length - 1];
               const originalPriceStr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(property.price);
               
               const offerMessages = deal.messages.filter((m: any) => m.type === 'offer');
               const currentNegotiatedPrice = offerMessages.length > 0 
                  ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(offerMessages[offerMessages.length-1].content))
                  : originalPriceStr;

               return (
                 <div key={deal.id} className={`bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 lg:p-8 flex flex-col lg:flex-row gap-8 items-center border border-white shadow-[0_20px_40px_rgba(0,0,0,0.03)] transition-all overflow-hidden relative ${isRejected ? 'opacity-70 grayscale-[0.8]' : 'hover:scale-[1.01]'}`}>
                    
                    <div className="w-full lg:w-72 h-48 lg:h-56 rounded-2xl overflow-hidden shrink-0 relative shadow-sm">
                       <Image src={property.photos[0]} alt={property.title} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
                       {isFinalized && <div className="absolute inset-0 bg-green-500/10 mix-blend-multiply"></div>}
                    </div>

                    <div className="flex-grow space-y-4 w-full">
                       <div>
                         <h3 className="text-2xl font-black tracking-tight text-[#111827] leading-tight mb-2">{property.title} — {property.city}</h3>
                         <div className="flex items-center gap-2 text-gray-500 font-bold uppercase tracking-widest text-[10px]">
                            <span>by {builder.companyName}</span>
                            {builder.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-[#0087EB]" />}
                         </div>
                       </div>

                       <div className="flex flex-col gap-0.5">
                         {isActive && <span className="text-xs text-gray-400 font-bold line-through">Listed: {originalPriceStr}</span>}
                         <span className={`text-2xl font-black tracking-tight ${isFinalized ? 'text-green-600' : isActive ? 'text-[#0087EB]' : 'text-gray-500'}`}>
                           {isFinalized ? `Finalized at ${currentNegotiatedPrice}` : isRejected ? 'Deal Closed' : `Current Offer: ${currentNegotiatedPrice}`}
                         </span>
                         {isFinalized && <span className="text-sm font-medium text-gray-500 mt-1">Deal closed via PropNest Platform</span>}
                         {isRejected && <span className="text-sm font-medium text-gray-500 mt-1 max-w-md leading-relaxed">The negotiation was closed or withdrawn. You can still view the market insights for this property.</span>}
                       </div>

                       {!isRejected && !isFinalized && lastMsg && (
                          <div className="flex items-center gap-2 mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest bg-gray-100/80 px-4 py-2 rounded-full w-fit">
                            <MessageCircle className="w-4 h-4 text-[#0087EB]" />
                            <span>Last message: {new Date(lastMsg.timestamp).toLocaleDateString()}</span>
                          </div>
                       )}
                       {isFinalized && (
                          <div className="flex items-center gap-3 mt-4">
                             <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-sm shrink-0">
                               <Image src={builder.profilePhoto} alt="" width={32} height={32} className="object-cover" />
                             </div>
                             <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Agreement docs uploaded securely</span>
                          </div>
                       )}
                    </div>

                    <div className="flex flex-col lg:items-end gap-3 shrink-0 w-full lg:w-auto mt-4 lg:mt-0 pt-6 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                       <span className={`lg:mb-4 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest w-fit lg:w-auto text-center ${isFinalized ? 'bg-green-100 text-green-700' : isRejected ? 'bg-red-100 text-red-600' : 'bg-[#0087EB]/10 text-[#0087EB]'}`}>
                          {isFinalized ? 'Deal Finalized' : isRejected ? 'Deal Withdrawn' : 'Active Room'}
                       </span>
                       
                       {isActive && (
                          <>
                            <Link href={`/buyer/deal/${deal.id}`} className="w-full lg:w-auto bg-[#0087EB] text-white px-8 py-3.5 rounded-full font-black shadow-lg shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all text-center">
                               Open Deal Room <ArrowRight className="w-4 h-4 inline-block ml-1" />
                            </Link>
                            <button onClick={() => setWithdrawDealId(deal.id)} className="text-red-500 text-sm font-bold mt-2 hover:underline">Withdraw</button>
                          </>
                       )}

                       {isFinalized && (
                          <>
                            <button onClick={() => handleDownloadSummary(deal.id, property.title)} className="w-full lg:w-auto bg-green-50 text-green-700 border-2 border-green-200 px-6 py-3 rounded-full font-bold hover:bg-green-100 transition-colors flex items-center justify-center gap-2">
                               <Download className="w-4 h-4" /> Summary
                            </button>
                            <button onClick={() => setRatingDealId(deal.id)} className="w-full lg:w-auto bg-white border-2 border-gray-200 text-[#111827] px-6 py-3 rounded-full font-bold hover:bg-gray-50 transition-colors">
                               Rate Builder
                            </button>
                          </>
                       )}

                       {isRejected && (
                          <Link href={`/property/${property.id}`} className="w-full lg:w-auto bg-white border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-full font-bold hover:bg-gray-50 shadow-sm transition-colors text-center inline-flex items-center justify-center gap-2">
                              View Property Again <ArrowRight className="w-4 h-4"/>
                          </Link>
                       )}
                    </div>
                 </div>
               );
             })
           )}
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full py-12 px-8 flex flex-col md:flex-row justify-between items-center gap-6 bg-white/60 backdrop-blur-md mt-auto shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
         <span className="font-['Plus_Jakarta_Sans'] text-[10px] font-black uppercase tracking-widest text-gray-400">© 2024 PropNest. All rights reserved.</span>
         <div className="flex gap-8">
            {['Privacy Policy', 'Terms of Service', 'Help Center'].map(link => (
              <a key={link} className="font-['Plus_Jakarta_Sans'] text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-[#0087EB] transition-colors" href="#">{link}</a>
            ))}
         </div>
      </footer>

      {/* Withdraw Modal Overlay */}
      {withdrawDealId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in select-none px-4">
          <div className="bg-white rounded-[2rem] p-10 max-w-sm w-full shadow-2xl border border-white animate-in zoom-in-95">
             <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-6 mx-auto">
               <AlertTriangle className="w-8 h-8 text-red-500" />
             </div>
             <h3 className="text-2xl font-black text-center text-[#111827] mb-2 tracking-tight">Withdraw Deal?</h3>
             <p className="text-gray-500 text-center font-medium leading-relaxed mb-8">
               Are you sure you want to withdraw from this negotiation? The builder will be notified and this deal room will permanently close.
             </p>
             <div className="flex gap-4">
               <button onClick={() => setWithdrawDealId(null)} className="flex-1 py-4 bg-gray-50 font-bold text-gray-600 rounded-2xl hover:bg-gray-100 transition-colors">Cancel</button>
               <button onClick={handleWithdraw} className="flex-1 py-4 bg-red-500 font-extrabold text-white rounded-2xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 active:scale-95">Confirm</button>
             </div>
          </div>
        </div>
      )}

      {/* Rating Modal Overlay */}
      {ratingDealId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in select-none px-4">
          <div className="bg-white rounded-[2rem] p-10 max-w-md w-full shadow-2xl border border-white animate-in zoom-in-95 relative">
             <button onClick={() => setRatingDealId(null)} className="absolute top-6 right-6 text-gray-400 hover:bg-gray-100 p-2 rounded-full transition-colors"><X className="w-5 h-5"/></button>
             
             <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-6 mx-auto shadow-sm">
               <Star className="w-8 h-8 text-amber-500 fill-amber-500" />
             </div>
             <h3 className="text-2xl font-black text-center text-[#111827] mb-2 tracking-tight">Rate your Builder</h3>
             <p className="text-gray-500 text-center font-medium leading-relaxed mb-8">
               How was your experience negotiating and closing with this builder? Your feedback helps the community.
             </p>

             <div className="flex items-center justify-center gap-4 mb-10">
               {[1,2,3,4,5].map(idx => (
                 <button 
                   key={idx} 
                   onClick={() => setRating(idx)}
                   className="hover:scale-110 active:scale-95 transition-transform"
                 >
                   <Star className={`w-10 h-10 ${rating >= idx ? 'text-amber-400 fill-amber-400 text-shadow-sm' : 'text-gray-200'}`} />
                 </button>
               ))}
             </div>

             <div className="flex gap-4">
               <button onClick={handleRateBuilder} className="w-full py-4 bg-[#111827] font-extrabold text-white rounded-2xl hover:bg-black transition-colors shadow-xl shadow-black/20 active:scale-95">
                 Submit Review
               </button>
             </div>
          </div>
        </div>
      )}

    </div>
    </ProtectedRoute>
  );
}
