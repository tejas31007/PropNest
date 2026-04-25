'use client';

import { use } from 'react';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, Send, DollarSign, ChevronLeft, X, Check } from 'lucide-react';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { dealApi } from '@/lib/deal-api';
import { toast } from 'sonner';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
type Props = { params: Promise<{ id: string }> };

export default function BuilderDealRoomPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [deal, setDeal] = useState<any>(null);
  const [propData, setPropData] = useState<any>(null);
  const [buyerData, setBuyerData] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('active');
  const [msgText, setMsgText] = useState('');
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [showFinalizeModal, setShowFinalizeModal] = useState(false);
  const [welcomeBids, setWelcomeBids] = useState(false);
  const [cbDocs, setCbDocs] = useState(false);
  const [cbRemove, setCbRemove] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'builder') { router.push('/login'); return; }
    const fetchDeal = async () => {
      try {
        const data = await dealApi.getDealById(id);
        if (data.success && data.deal) {
          setDeal(data.deal); setPropData(data.deal.propertyId || {}); setBuyerData(data.deal.buyerId || {});
          setMessages(data.deal.messages || []); setStatus(data.deal.status); setWelcomeBids(data.deal.welcomeHigherBids || false);
        } else { router.push('/builder/listings'); }
      } catch { router.push('/builder/listings'); }
    };
    fetchDeal();
  }, [user, isAuthenticated, router, id]);

  useEffect(() => {
    if (!isMounted || !user || !deal) return;
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;
    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;
    socket.emit('join-deal-room', id);
    socket.on('new-message', (msg: any) => setMessages(prev => [...prev, msg]));
    socket.on('new-offer', (offer: any) => setMessages(prev => [...prev, offer]));
    socket.on('deal-finalized', () => { setStatus('finalized'); toast.success('Deal finalized!'); });
    socket.on('deal-rejected', () => { toast('Deal withdrawn by buyer.'); router.push('/builder/listings'); });
    return () => { socket.disconnect(); };
  }, [isMounted, user, deal, id, router]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, showOfferInput]);

  if (!isMounted || !user || !deal || !propData) return null;

  const handleReject = async () => { try { await dealApi.rejectDeal(id); setStatus('rejected'); toast("Deal rejected."); router.push('/builder/listings'); } catch { toast.error("Failed."); } };
  const handleFinalize = async () => {
    if (!cbDocs || !cbRemove) { toast.error("Please confirm all checklist items."); return; }
    try { await dealApi.finalizeDeal(id, {}); setStatus('finalized'); setShowFinalizeModal(false); toast.success("Deal finalized!"); router.push('/builder/listings'); } catch { toast.error("Failed."); }
  };
  const handleSendMessage = () => { if (!msgText.trim() || !socketRef.current) return; socketRef.current.emit('send-message', { dealId: id, content: msgText }); setMsgText(''); };
  const handleSubmitOffer = () => {
    const val = parseFloat(offerAmount.replace(/,/g, ''));
    if (isNaN(val) || val <= 0) { toast.error("Enter a valid amount"); return; }
    socketRef.current?.emit('send-offer', { dealId: id, offerAmount: val });
    setOfferAmount(''); setShowOfferInput(false);
  };
  const handleOfferKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter') handleSubmitOffer(); };
  const handleMsgKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter') handleSendMessage(); };
  const formatTime = (s: string) => new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' }).format(new Date(s));
  const formatDateDay = (s: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(s));

  const propTitle = propData?.title || 'Property';
  const propPhoto = propData?.photos?.[0] || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80";
  const buyerName = buyerData?.name || 'Buyer';
  const buyerPhoto = buyerData?.profilePhoto || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80";
  const propPrice = propData?.price || 0;
  const originalPriceStr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(propPrice);
  const offerMessages = messages.filter(m => m.type === 'offer');
  const currentNegotiatedPrice = offerMessages.length > 0
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(offerMessages[offerMessages.length - 1].content))
    : originalPriceStr;

  return (
    <ProtectedRoute allowedRoles={['builder']}>
      <div className="h-screen flex flex-col bg-[#e6e8e6] font-['Plus_Jakarta_Sans'] overflow-hidden">
        <nav className="flex justify-between items-center px-8 shrink-0 h-20 w-full bg-white/70 backdrop-blur-xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] z-50">
          <div className="flex items-center gap-4">
            <Link href="/builder/listings" className="p-2 hover:bg-black/5 rounded-full transition-colors active:scale-95"><ChevronLeft className="w-5 h-5 text-[#111827]" /></Link>
            <div className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2"><span className="text-[#0087EB]">PropNest</span> Builder Console</div>
          </div>
          <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-white shadow-sm font-bold text-gray-600 flex items-center justify-center border border-gray-100">{user.name.substring(0, 2).toUpperCase()}</div></div>
        </nav>

        <main className="flex-1 flex overflow-hidden bg-gradient-to-br from-[#cce6f4] via-[#e2ede0] to-[#f4e2cc]">
          <aside className="w-[420px] h-full bg-white/50 backdrop-blur-3xl border-r border-white/60 flex flex-col overflow-y-auto no-scrollbar shrink-0 z-40 relative">
            <div className="p-6 pb-0">
              <div className="relative w-full h-[180px] rounded-3xl overflow-hidden shadow-sm border border-white/50 group">
                <Image src={propPhoto} alt={propTitle} fill sizes="380px" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="absolute bottom-5 left-5 text-white"><h2 className="font-extrabold text-xl leading-none drop-shadow-md">{propTitle}</h2></div>
              </div>
            </div>
            <div className="px-6 pt-6 flex-1 flex flex-col">
              <div className="bg-white/80 rounded-3xl p-6 mb-6 shadow-sm border border-white">
                <span className={`px-3 py-1 ${status === 'active' ? 'bg-[#0087EB]' : status === 'finalized' ? 'bg-emerald-500' : 'bg-red-500'} text-white text-[10px] font-black tracking-widest rounded-full uppercase`}>{status} DEAL</span>
                <div className="text-[#0087EB] font-black text-3xl tracking-tight mt-2">{currentNegotiatedPrice}</div>
              </div>
              <div className="space-y-3 mt-auto pt-6 border-t border-gray-200/50 pb-6">
                <button onClick={() => setShowFinalizeModal(true)} disabled={status !== 'active'} className={`w-full py-4 bg-emerald-500 text-white font-black rounded-2xl active:scale-95 transition-all shadow-lg shadow-emerald-500/20 ${status !== 'active' && 'opacity-50 pointer-events-none'}`}>Finalize Deal</button>
                <button onClick={handleReject} disabled={status !== 'active'} className={`w-full py-4 border-2 border-red-200 text-red-500 hover:bg-red-50 font-black rounded-2xl active:scale-95 transition-all ${status !== 'active' && 'opacity-50 pointer-events-none'}`}>Reject This Deal</button>
              </div>
            </div>
          </aside>

          <section className="flex-1 flex flex-col bg-transparent relative">
            <header className="h-24 bg-white/40 backdrop-blur-md border-b px-8 flex items-center justify-between z-10 shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center shrink-0"><Building2 className="w-5 h-5 text-[#0087EB]" /></div>
                <div><h2 className="text-xl font-extrabold text-[#111827]">Deal Room</h2><p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Negotiating: {propTitle}</p></div>
              </div>
              <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full border border-white">
                <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Buyer:</span>
                <Image src={buyerPhoto} width={24} height={24} className="rounded-full object-cover" alt="" />
                <span className="text-sm font-bold text-[#111827]">{buyerName}</span>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar scroll-smooth">
              <div className="flex justify-center"><span className="px-5 py-2 bg-white/70 text-[10px] font-black text-gray-500 rounded-full uppercase tracking-widest backdrop-blur-md shadow-sm border border-white">Negotiation Started • {formatDateDay(deal.createdAt)}</span></div>
              {messages.map((msg) => {
                const isBuilder = msg.senderRole === 'builder';
                if (msg.type === 'offer') {
                  return (
                    <div key={msg._id || msg.id} className={`flex items-end gap-3 max-w-[80%] ${isBuilder ? 'ml-auto flex-row-reverse' : ''}`}>
                      <div className="w-full">
                        <div className={`${isBuilder ? 'bg-gradient-to-br from-[#0087EB] to-[#005ea6] text-white' : 'bg-white text-[#111827] border border-white'} p-6 md:p-8 rounded-3xl ${isBuilder ? 'rounded-br-sm' : 'rounded-bl-sm'} shadow-xl`}>
                          <div className="flex items-center gap-3 mb-4 opacity-90"><DollarSign className="w-5 h-5" /><span className="font-extrabold tracking-widest text-sm uppercase">{isBuilder ? 'YOUR COUNTER-OFFER' : 'NEW BUYER OFFER'}</span></div>
                          <div className="text-4xl md:text-5xl font-black tracking-tight">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(msg.content))}</div>
                        </div>
                        <p className={`text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest ${isBuilder ? 'text-right mr-2' : 'ml-2'}`}>{formatTime(msg.timestamp)}</p>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={msg._id || msg.id} className={`flex items-end gap-3 max-w-[70%] ${isBuilder ? 'ml-auto flex-row-reverse' : ''}`}>
                    <div>
                      <div className={`${isBuilder ? 'bg-[#0087EB] text-white rounded-br-sm' : 'bg-white/80 text-[#111827] border border-white/50 rounded-bl-sm'} p-5 rounded-3xl leading-relaxed font-medium text-[15px]`}>{msg.content}</div>
                      <p className={`text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest ${isBuilder ? 'text-right mr-2' : 'ml-2'}`}>{formatTime(msg.timestamp)}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <footer className="p-8 pt-0 shrink-0 relative mt-4">
              {showOfferInput && (
                <div className="absolute bottom-full left-8 right-8 mb-4 bg-white/95 backdrop-blur-xl border border-sky-100 shadow-[0_10px_40px_rgba(0,135,235,0.1)] rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-extrabold text-[#111827] text-lg flex items-center gap-2"><DollarSign className="text-[#0087EB]" /> Counter Offer</h4>
                    <button onClick={() => setShowOfferInput(false)} className="text-gray-400 hover:bg-gray-100 p-2 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1 relative">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-xl">₹</span>
                      <input type="text" value={offerAmount} onChange={(e) => { const v = parseFloat(e.target.value.replace(/,/g, '')); if (!isNaN(v)) setOfferAmount(new Intl.NumberFormat('en-IN').format(v)); else if (e.target.value === '') setOfferAmount(''); }} onKeyDown={handleOfferKey} className="w-full bg-gray-50 border border-gray-200 rounded-2xl h-16 pl-12 pr-6 text-2xl font-black text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none" placeholder="0.00" autoFocus />
                    </div>
                    <button onClick={handleSubmitOffer} className="px-10 bg-gradient-to-r from-[#0087EB] to-[#005ea6] text-white font-extrabold rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all">Send</button>
                  </div>
                </div>
              )}
              <div className={`bg-white/70 backdrop-blur-3xl rounded-full p-2.5 pl-8 flex items-center gap-4 shadow-[0_15px_40px_rgba(0,0,0,0.06)] border border-white ${status !== 'active' ? 'opacity-50 pointer-events-none' : ''}`}>
                <button onClick={() => setShowOfferInput(!showOfferInput)} className="shrink-0 px-6 py-2.5 bg-amber-500 text-white text-sm font-extrabold rounded-full hover:bg-amber-600 transition-all active:scale-95 shadow-lg shadow-amber-500/20">Counter Offer</button>
                <div className="w-px h-8 bg-gray-200"></div>
                <input value={msgText} onChange={(e) => setMsgText(e.target.value)} onKeyDown={handleMsgKey} className="flex-1 bg-transparent border-none text-[#111827] placeholder:text-gray-400/80 font-semibold outline-none text-base" placeholder={`Message ${buyerName.split(' ')[0]}...`} type="text" />
                <button onClick={handleSendMessage} className="w-14 h-14 bg-[#111827] text-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shrink-0"><Send className="w-5 h-5 ml-1" /></button>
              </div>
            </footer>
          </section>
        </main>

        {showFinalizeModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111827]/40 backdrop-blur-md">
            <div className="bg-white rounded-[2rem] p-10 max-w-lg w-full mx-4 shadow-2xl">
              <h3 className="text-3xl font-black text-[#111827] mb-2">Finalize Deal</h3>
              <p className="text-gray-500 mb-8">Review the transaction before closing.</p>
              <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 mb-8 flex justify-between items-center">
                <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Property</p><p className="font-bold text-[#111827] truncate max-w-[200px]">{propTitle}</p></div>
                <div className="text-right"><p className="text-[10px] font-black text-[#0087EB] uppercase tracking-widest mb-1">Closing Price</p><p className="font-black text-2xl text-[#0087EB]">{currentNegotiatedPrice}</p></div>
              </div>
              <div className="space-y-4 mb-8">
                <label className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-100 cursor-pointer">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${cbDocs ? 'bg-[#0087EB] border-[#0087EB]' : 'border-gray-300'}`}>{cbDocs && <Check className="w-3.5 h-3.5 text-white" />}</div>
                  <span className="font-semibold text-gray-700 text-sm">All documents uploaded and verified</span>
                  <input type="checkbox" className="hidden" checked={cbDocs} onChange={(e) => setCbDocs(e.target.checked)} />
                </label>
                <label className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-100 cursor-pointer">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${cbRemove ? 'bg-[#0087EB] border-[#0087EB]' : 'border-gray-300'}`}>{cbRemove && <Check className="w-3.5 h-3.5 text-white" />}</div>
                  <span className="font-semibold text-gray-700 text-sm">Remove listing from marketplace</span>
                  <input type="checkbox" className="hidden" checked={cbRemove} onChange={(e) => setCbRemove(e.target.checked)} />
                </label>
              </div>
              <button onClick={handleFinalize} className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-white text-lg rounded-2xl shadow-xl shadow-emerald-500/20 active:scale-95 mb-4">Confirm and Close Deal</button>
              <button onClick={() => setShowFinalizeModal(false)} className="w-full text-center text-gray-400 text-sm font-bold">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
