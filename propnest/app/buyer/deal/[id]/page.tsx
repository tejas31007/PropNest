'use client';

import { use } from 'react';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Building2, BadgeCheck, Search, MoreVertical, Send, DollarSign,
  ChevronLeft, AlertTriangle, X
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { dealApi } from '@/lib/deal-api';
import { toast } from 'sonner';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

type Props = { params: Promise<{ id: string }> };

export default function BuyerDealRoomPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [deal, setDeal] = useState<any>(null);
  const [propData, setPropData] = useState<any>(null);
  const [builderData, setBuilderData] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('active');
  const [msgText, setMsgText] = useState('');
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    setIsMounted(true);

    if (!isAuthenticated || !user || user.role !== 'buyer') {
      router.push('/login');
      return;
    }

    // Fetch real deal data
    const fetchDeal = async () => {
      try {
        const data = await dealApi.getDealById(id);
        if (data.success && data.deal) {
          setDeal(data.deal);
          setPropData(data.deal.propertyId || {});
          setBuilderData(data.deal.builderId || {});
          setMessages(data.deal.messages || []);
          setStatus(data.deal.status);
        } else {
          router.push('/buyer/deals');
        }
      } catch {
        router.push('/buyer/deals');
      }
    };
    fetchDeal();
  }, [user, isAuthenticated, router, id]);

  // Socket.io connection
  useEffect(() => {
    if (!isMounted || !user || !deal) return;
    
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;

    socket.emit('join-deal-room', id);

    socket.on('new-message', (msg: any) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on('new-offer', (offer: any) => {
      setMessages(prev => [...prev, offer]);
    });

    socket.on('deal-finalized', () => {
      setStatus('finalized');
      toast.success('Deal has been finalized!');
    });

    socket.on('deal-rejected', () => {
      toast('Deal has been rejected by the builder.');
      router.push('/buyer/deals');
    });

    return () => {
      socket.disconnect();
    };
  }, [isMounted, user, deal, id, router]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showOfferInput]);

  if (!isMounted || !user || !deal || !propData) return null;

  const handleWithdraw = async () => {
    try {
      await dealApi.withdrawDeal(id);
      setStatus('rejected');
      setShowConfirmModal(false);
      toast("You have withdrawn from this deal.");
      router.push('/buyer/deals');
    } catch {
      toast.error("Failed to withdraw from deal.");
    }
  };

  const handleSendMessage = () => {
    if (!msgText.trim() || !socketRef.current) return;
    socketRef.current.emit('send-message', { dealId: id, content: msgText });
    setMsgText('');
  };

  const handleSubmitOffer = () => {
    const val = parseFloat(offerAmount.replace(/,/g, ''));
    if (isNaN(val) || val <= 0) {
      toast.error("Please enter a valid offer amount");
      return;
    }

    if (socketRef.current) {
      socketRef.current.emit('send-offer', { dealId: id, offerAmount: val });
    }

    setOfferAmount('');
    setShowOfferInput(false);
  };

  const handleOfferKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmitOffer();
  };
  const handleMsgKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSendMessage();
  };

  const formatTime = (isoString: string) => {
    return new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' }).format(new Date(isoString));
  };
  const formatDateDay = (isoString: string) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(isoString));
  };

  const propTitle = propData?.title || 'Property';
  const propPhoto = propData?.photos?.[0] || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80";
  const propCity = propData?.location?.city || propData?.city || '';
  const propPrice = propData?.price || 0;
  const builderName = builderData?.name || 'Builder';
  const builderCompany = builderData?.companyName || '';
  const builderPhoto = builderData?.profilePhoto || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80";
  const builderVerified = builderData?.isVerified || builderData?.verificationStatus === 'approved';

  const originalPriceStr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(propPrice);

  // Extract offers for timeline
  const offerMessages = messages.filter(m => m.type === 'offer');
  const currentNegotiatedPrice = offerMessages.length > 0
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(offerMessages[offerMessages.length - 1].content))
    : originalPriceStr;

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] overflow-hidden">

      {/* Top Navbar */}
      <nav className="flex justify-between items-center px-8 shrink-0 h-20 w-full bg-white/70 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.06)] z-50">
        <div className="flex items-center gap-4">
          <Link href="/buyer/deals" className="p-2 hover:bg-white/50 rounded-full transition-colors active:scale-95"><ChevronLeft className="w-5 h-5 text-gray-600" /></Link>
          <div className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-amber-500 bg-clip-text text-transparent">PropNest</div>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <Link className="text-gray-500 hover:text-sky-500 transition-colors font-medium" href="/buyer/deals">My Deals</Link>
          <Link className="text-sky-600 font-bold border-b-2 border-sky-600" href="#">Active Room</Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0087EB] to-cyan-400 text-white font-bold flex items-center justify-center shadow-sm">
            {user.name.substring(0, 2).toUpperCase()}
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 flex overflow-hidden">

        {/* Left Panel */}
        <aside className="w-[380px] h-full bg-white/80 backdrop-blur-2xl border-r border-white/40 flex flex-col overflow-y-auto no-scrollbar shrink-0 z-40 relative shadow-[10px_0_30px_rgba(0,0,0,0.02)]">

          <div className="p-6 pb-0">
            <div className="relative w-full h-[180px] rounded-2xl overflow-hidden shadow-lg group">
              <Image src={propPhoto} alt={propTitle} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
              <div className="absolute bottom-4 left-4 text-white">
                <h2 className="font-extrabold text-lg leading-tight drop-shadow-md">{propTitle}</h2>
                <p className="text-xs font-medium opacity-90 drop-shadow-md flex items-center gap-1 mt-1"><Building2 className="w-3 h-3" /> {propCity}</p>
              </div>
            </div>
          </div>

          <div className="p-6 flex-1 flex flex-col">

            <div className="bg-[#f0f4f9] rounded-2xl p-6 mb-8 border border-white shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-100 rounded-full blur-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-3 py-1 ${status === 'active' ? 'bg-[#0087EB]' : status === 'finalized' ? 'bg-emerald-500' : 'bg-red-500'} text-white text-[10px] font-black tracking-widest rounded-full uppercase shadow-sm`}>
                    {status} DEAL
                  </span>
                </div>
                <div className="text-[#0087EB] font-black text-3xl mb-1 tracking-tight">{currentNegotiatedPrice}</div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Last Negotiated</p>
                <div className="w-full h-px bg-gray-200 my-4"></div>
                <p className="text-xs font-bold text-gray-400 line-through">{originalPriceStr} (Listing Price)</p>
              </div>
            </div>

            {/* Timeline */}
            <div className="mb-8 flex-1">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6 opacity-60">Deal Timeline</h3>
              <div className="space-y-6 relative ml-2">
                <div className="absolute left-0 top-2 bottom-2 w-px bg-gray-300"></div>

                <div className="flex gap-4 relative pl-6">
                  <div className="absolute -left-1 top-1.5 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">{formatDateDay(deal.createdAt)}</p>
                    <p className="text-sm font-bold text-gray-800">Deal room opened</p>
                  </div>
                </div>

                {offerMessages.map((msg, idx) => {
                  const isCurrent = idx === offerMessages.length - 1;
                  return (
                    <div key={msg._id || msg.id} className="flex gap-4 relative pl-6">
                      <div className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full ${isCurrent ? 'bg-[#0087EB] ring-4 ring-[#0087EB]/20 shadow-sm' : 'bg-gray-300'} transition-all`}></div>
                      <div className={`${isCurrent ? 'bg-[#0087EB]/5 p-3 rounded-xl border border-[#0087EB]/10 w-full' : ''}`}>
                        <p className={`text-[10px] uppercase tracking-widest font-bold mb-0.5 ${isCurrent ? 'text-[#0087EB]' : 'text-gray-400'}`}>{formatDateDay(msg.timestamp)}</p>
                        <p className={`text-sm font-bold ${isCurrent ? 'text-[#0087EB]' : 'text-gray-800'}`}>
                          {msg.senderRole === 'buyer' ? 'Your offer: ' : 'Counter offer: '}
                          <span className="font-extrabold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(msg.content))}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}

              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 mt-auto pt-6 border-t border-gray-100">
              <button onClick={() => setShowConfirmModal(true)} disabled={status !== 'active'} className={`w-full py-4 border-2 border-red-500 text-red-500 hover:bg-red-50 font-black rounded-full active:scale-95 transition-all shadow-sm ${status !== 'active' && 'opacity-50 pointer-events-none'}`}>
                Withdraw from Deal
              </button>
            </div>
          </div>
        </aside>

        {/* Right Panel - Chat */}
        <section className="flex-1 flex flex-col bg-white/20 relative">

          <header className="h-24 glass-panel border-b border-white/30 px-8 flex items-center justify-between z-10 shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0">
                <Image src={builderPhoto} alt="Builder" width={48} height={48} className="object-cover h-full" />
              </div>
              <div className="flex flex-col justify-center h-full">
                <h2 className="text-xl font-extrabold text-[#111827] leading-tight mb-1">{builderName}</h2>
                <div className="flex items-center gap-1.5 h-5">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider h-full flex items-center">{builderCompany}</p>
                  {builderVerified && <BadgeCheck className="w-3.5 h-3.5 text-[#0087EB]" />}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="w-10 h-10 rounded-full bg-white/60 hover:bg-white text-gray-500 flex items-center justify-center transition-colors shadow-sm"><Search className="w-5 h-5" /></button>
              <button className="w-10 h-10 rounded-full bg-white/60 hover:bg-white text-gray-500 flex items-center justify-center transition-colors shadow-sm"><MoreVertical className="w-5 h-5" /></button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar scroll-smooth">

            <div className="flex justify-center">
              <span className="px-5 py-2 bg-white/60 text-[10px] font-black text-gray-500 rounded-full uppercase tracking-widest backdrop-blur-md shadow-sm border border-white/40">Negotiation Started • {formatDateDay(deal.createdAt)}</span>
            </div>

            {messages.map((msg) => {
              const isBuyer = msg.senderRole === 'buyer';

              if (msg.type === 'offer') {
                return (
                  <div key={msg._id || msg.id} className={`flex items-end gap-3 max-w-[80%] ${isBuyer ? 'ml-auto flex-row-reverse' : ''}`}>
                    {!isBuyer && (
                      <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white shadow-sm mb-6">
                        <Image src={builderPhoto} alt="Builder" width={32} height={32} className="object-cover h-full w-full" />
                      </div>
                    )}
                    <div className="w-full">
                      <div className={`${isBuyer ? 'bg-gradient-to-br from-[#0087EB] to-[#005ea6] shadow-[#0087EB]/20 border-white/20' : 'bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-500/20 border-white/20'} text-white p-6 md:p-8 rounded-3xl ${isBuyer ? 'rounded-br-sm' : 'rounded-bl-sm'} shadow-xl border`}>
                        <div className="flex items-center gap-3 mb-4 opacity-90">
                          <div className="bg-white/20 p-2 rounded-full"><DollarSign className="w-5 h-5 text-white" /></div>
                          <span className="font-extrabold tracking-widest text-sm uppercase">{isBuyer ? 'YOU PROPOSED AN OFFER' : 'BUILDER COUNTER-OFFER'}</span>
                        </div>
                        <div className="text-4xl md:text-5xl font-black mb-1 font-['Plus_Jakarta_Sans'] tracking-tight">
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(msg.content))}
                        </div>
                      </div>
                      <p className={`text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest ${isBuyer ? 'text-right mr-2' : 'ml-2'}`}>{formatTime(msg.timestamp)}</p>
                    </div>
                  </div>
                );
              }

              // Normal text message
              return (
                <div key={msg._id || msg.id} className={`flex items-end gap-3 max-w-[70%] ${isBuyer ? 'ml-auto flex-row-reverse' : ''}`}>
                  {!isBuyer && (
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white shadow-sm mb-6">
                      <Image src={builderPhoto} alt="Builder" width={32} height={32} className="object-cover h-full w-full" />
                    </div>
                  )}
                  <div>
                    <div className={`${isBuyer ? 'bg-[#0087EB] text-white shadow-md shadow-[#0087EB]/10 rounded-br-sm' : 'bg-white text-[#111827] shadow-sm border border-gray-100 rounded-bl-sm'} p-5 rounded-3xl leading-relaxed font-medium text-[15px]`}>
                      {msg.content}
                    </div>
                    <p className={`text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest ${isBuyer ? 'text-right mr-2' : 'ml-2'}`}>{formatTime(msg.timestamp)}</p>
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Contextual Input */}
          <footer className="p-8 pt-0 shrink-0 relative mt-4">

            {showOfferInput && (
              <div className="absolute bottom-full left-8 right-8 mb-4 bg-white/95 backdrop-blur-xl border border-sky-100 shadow-[0_10px_40px_rgba(0,135,235,0.1)] rounded-3xl p-6 animate-in slide-in-from-bottom-4 zoom-in-95 font-['Plus_Jakarta_Sans']">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-extrabold text-[#111827] text-lg flex items-center gap-2"><DollarSign className="text-[#0087EB]" /> Compose Offer</h4>
                  <button onClick={() => setShowOfferInput(false)} className="text-gray-400 hover:bg-gray-100 p-2 rounded-full transition-colors"><X className="w-5 h-5" /></button>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-xl">₹</span>
                    <input
                      type="text"
                      value={offerAmount}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value.replace(/,/g, ''));
                        if (!isNaN(val)) setOfferAmount(new Intl.NumberFormat('en-IN').format(val));
                        else if (e.target.value === '') setOfferAmount('');
                      }}
                      onKeyDown={handleOfferKey}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl h-16 pl-12 pr-6 text-2xl font-black text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 transition-all outline-none"
                      placeholder="0.00"
                      autoFocus
                    />
                  </div>
                  <button onClick={handleSubmitOffer} className="px-10 bg-gradient-to-r from-[#0087EB] to-[#005ea6] text-white font-extrabold rounded-2xl shadow-lg shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all">Submit Bid</button>
                </div>
              </div>
            )}

            <div className={`bg-white/90 backdrop-blur-2xl rounded-full p-2.5 pl-8 flex items-center gap-4 shadow-[0_10px_30px_rgba(0,0,0,0.06)] border border-white transition-opacity duration-300 ${status !== 'active' ? 'opacity-50 pointer-events-none' : ''}`}>
              <button onClick={() => setShowOfferInput(!showOfferInput)} className="shrink-0 px-6 py-2.5 border-2 border-[#0087EB]/20 text-[#0087EB] text-sm font-extrabold tracking-tight rounded-full hover:bg-[#0087EB]/5 hover:border-[#0087EB]/30 transition-all active:scale-95">
                Make an Offer
              </button>
              <div className="w-px h-8 bg-gray-200"></div>
              <input
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                onKeyDown={handleMsgKey}
                className="flex-1 bg-transparent border-none focus:ring-0 text-[#111827] placeholder:text-gray-400/80 font-semibold outline-none text-base"
                placeholder="Type your message to builder..."
                type="text"
              />
              <button onClick={handleSendMessage} className="w-14 h-14 bg-gradient-to-r from-[#0087EB] to-[#006abc] text-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[#0087EB]/30 shrink-0">
                <Send className="w-5 h-5 ml-1" />
              </button>
            </div>
          </footer>

        </section>
      </main>

      {/* Confirmation Modal overlay */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in select-none">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full mx-4 shadow-2xl border border-white animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-6 mx-auto">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-black text-center text-[#111827] mb-2 tracking-tight">Withdraw Offer?</h3>
            <p className="text-gray-500 text-center font-medium leading-relaxed mb-8">
              This will permanently close the deal room. The builder will be notified and your negotiation history will be locked.
            </p>
            <div className="flex gap-4">
              <button onClick={() => setShowConfirmModal(false)} className="flex-1 py-4 bg-gray-50 font-bold text-gray-600 rounded-2xl hover:bg-gray-100 transition-colors">Cancel</button>
              <button onClick={handleWithdraw} className="flex-1 py-4 bg-red-500 font-extrabold text-white rounded-2xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 active:scale-95">Confirm</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
