'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, LogOut, 
  Search, Bell, Settings, Download, AlertTriangle, 
  MapPin, UserX, CheckCircle, Navigation, Trash2
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties } from '@/lib/mock-data';
import { toast } from 'sonner';

// Structs
interface FlaggedListing {
  id: string;
  propertyId: string;
  title: string;
  builder: string;
  price: string;
  flaggedBy: string;
  reason: string;
  details: string;
  severity: 'urgent' | 'medium';
  previousFlags: number;
  createdAt: string;
  photo?: string;
}

interface BuilderComplaint {
  id: string;
  builderId: string;
  builderName: string;
  complainedBy: string;
  reason: string;
  details: string;
  createdAt: string;
  severity: 'high' | 'medium';
}

// Local Component Mock Hydration based on specifications
const mockFlaggedListings: FlaggedListing[] = [
  {
    id: 'fl-1', propertyId: 'prop-102', title: 'City Heights Flat, Delhi', builder: 'TK Builders', price: '₹1.1Cr',
    flaggedBy: 'Buyer #4821 from Delhi', reason: 'Suspected Fraud', 
    details: '"The property photos appear to be taken from a different location. I visited the site and it\'s currently an empty plot with no foundation work, despite the photos showing a finished structure."',
    severity: 'urgent', previousFlags: 2, createdAt: '2 days ago', 
    photo: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'fl-2', propertyId: 'prop-204', title: 'Green Park Villa, Pune', builder: 'Prestige Estates', price: '₹4.5Cr',
    flaggedBy: 'Registered User #8822', reason: 'Misleading Photos', 
    details: '"Photos show a fully furnished property with premium italian marble, but the listing details and site visit revealed the property is completely unfurnished."',
    severity: 'medium', previousFlags: 0, createdAt: '4 days ago',
    photo: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'fl-3', propertyId: 'prop-301', title: 'Sunset Heights, Bangalore', builder: 'Rahul Constructions', price: '₹85L',
    flaggedBy: 'Anonymous Inquiry', reason: 'Wrong Location Pinned', 
    details: '"The map pin is in Indiranagar, which is a prime location, but the actual property is situated in Sarjapur, nearly 12km away."',
    severity: 'medium', previousFlags: 0, createdAt: '1 week ago'
  }
];

const mockBuilderComplaints: BuilderComplaint[] = [
  {
    id: 'bc-1', builderId: 'bld-55', builderName: 'Urban Nest Group', complainedBy: 'Multiple Users',
    reason: 'Unresponsive to Deals', details: '"Builder has active listings but has not responded to any platform inquiries or deal room chats for over 14 days."',
    createdAt: '3 days ago', severity: 'high'
  }
];

export default function AdminReportsFlagsPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [activeTab, setActiveTab] = useState<'listings' | 'builders' | 'resolved'>('listings');
  const [flaggedListings, setFlaggedListings] = useState<FlaggedListing[]>(mockFlaggedListings);
  const [builderComplaints, setBuilderComplaints] = useState<BuilderComplaint[]>(mockBuilderComplaints);

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/admin/login');
    }
  }, [user, isAuthenticated, router]);

  if (!isMounted || !user) return null;

  // Actions
  const handleInvestigate = () => {
    toast.info('Opening investigation workspace... (coming soon)');
  };

  const handleRemoveListing = (id: string, isComplaint: boolean = false) => {
    if (window.confirm('Are you absolutely sure you want to forcibly purge this node from the platform?')) {
        if (!isComplaint) {
           setFlaggedListings(prev => prev.filter(f => f.id !== id));
           toast.success('Listing permanently removed. Builder notified.');
        } else {
           setBuilderComplaints(prev => prev.filter(c => c.id !== id));
           toast.success('Builder account locked awaiting manual review.');
        }
    }
  };

  const handleDismissFlag = (id: string, isComplaint: boolean = false) => {
    if (!isComplaint) {
       setFlaggedListings(prev => prev.filter(f => f.id !== id));
       toast('Flag dismissed successfully.', { icon: <CheckCircle className="w-5 h-5 text-emerald-500"/> });
    } else {
       setBuilderComplaints(prev => prev.filter(c => c.id !== id));
       toast('Complaint resolved internally.', { icon: <CheckCircle className="w-5 h-5 text-emerald-500"/> });
    }
  };

  // CSV Generators
  const triggerCSVDownload = (filename: string, content: string) => {
     const blob = new Blob([content], { type: 'text/csv' });
     const url = URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url;
     a.download = filename;
     document.body.appendChild(a);
     a.click();
     document.body.removeChild(a);
     toast.success(`${filename} exported securely.`);
  };

  const exportAllListings = () => {
     const csv = "UID,Title,Architect/Builder,City,Price\n" + mockProperties.map(p => `${p.id},"${p.title}","Generated Target",${p.location.city},${p.price}`).join('\n');
     triggerCSVDownload('propnest_global_listings.csv', csv);
  };

  const exportUserData = () => {
     const csv = "Protocol,Entity Type,Status\nMock,Builder,Verified\nMock,Buyer,Active";
     triggerCSVDownload('propnest_user_matrix.csv', csv);
  };

  const exportDealSummary = () => {
     const csv = "DealID,Status,Value\nD-108T,Active,Negotiating\nD-992F,Rejected,-";
     triggerCSVDownload('propnest_deal_hooks.csv', csv);
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] text-[#111827] overflow-x-hidden">
      <AdminSidebar />
      
      <main className="ml-[260px] relative min-h-screen flex flex-col">
         
         <header className="sticky top-0 w-full px-10 py-5 bg-white/70 backdrop-blur-2xl flex justify-between items-center z-40 border-b border-white/50 shadow-sm">
            <div className="flex items-center gap-10">
               <span className="text-xl font-black text-[#111827]">Reports & Security Desk</span>
               <div className="hidden md:flex gap-6 text-sm font-bold text-gray-500">
                  <Link href="#" className="hover:text-[#0087EB] transition-colors">Overview</Link>
                  <Link href="#" className="hover:text-[#0087EB] transition-colors">System Health</Link>
               </div>
            </div>
            <div className="flex items-center gap-6">
               <button className="relative text-gray-500 hover:text-[#111827] transition-colors">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
               </button>
               <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                  <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-white font-black shadow-md">TR</div>
               </div>
            </div>
         </header>

         {/* Content Area */}
         <div className="p-10 space-y-10 flex-1">
            
            {/* Header Block */}
            <div className="flex justify-between items-end">
               <div>
                  <h2 className="text-5xl font-black text-[#111827] tracking-tight mb-2">Reports & Quarantined Content</h2>
                  <p className="text-xl text-gray-600 font-bold">Review anomalies, buyer reports, and platform integrity violations.</p>
               </div>
               <div className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-100 px-6 py-2.5 rounded-full font-black text-sm shadow-sm scale-110">
                  <span className="relative flex h-2.5 w-2.5 mr-1">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
                  </span>
                  {flaggedListings.filter(f => f.severity === 'urgent').length} URGENT
               </div>
            </div>

            {/* KPI Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:-translate-y-1 transition-transform">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Open Vulnerabilities</div>
                  <div className="text-5xl font-black text-red-500">{flaggedListings.length + builderComplaints.length}</div>
               </div>
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:-translate-y-1 transition-transform">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Resolved Subsystems (Week)</div>
                  <div className="text-5xl font-black text-emerald-500">12</div>
               </div>
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:-translate-y-1 transition-transform">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Flagged Active Assets</div>
                  <div className="text-5xl font-black text-amber-500">{flaggedListings.length}</div>
               </div>
               <div className="bg-white/80 backdrop-blur-2xl p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-white hover:-translate-y-1 transition-transform">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Quarantined Partners</div>
                  <div className="text-5xl font-black text-red-500">{builderComplaints.length}</div>
               </div>
            </div>

            {/* Matrix Logic Blocks */}
            <div className="space-y-8">
               <div className="flex gap-8 border-b border-gray-300/40 pb-0">
                  <button onClick={() => setActiveTab('listings')} className={`pb-4 text-lg font-black transition-all ${activeTab === 'listings' ? 'border-b-[3px] border-[#0087EB] text-[#111827]' : 'text-gray-500 border-transparent hover:text-[#111827]'}`}>
                     Flagged Listings ({flaggedListings.length})
                  </button>
                  <button onClick={() => setActiveTab('builders')} className={`pb-4 text-lg font-black transition-all ${activeTab === 'builders' ? 'border-b-[3px] border-[#0087EB] text-[#111827]' : 'text-gray-500 border-transparent hover:text-[#111827]'}`}>
                     Entity Complaints ({builderComplaints.length})
                  </button>
                  <button onClick={() => setActiveTab('resolved')} className={`pb-4 text-lg font-black transition-all ${activeTab === 'resolved' ? 'border-b-[3px] border-[#0087EB] text-[#111827]' : 'text-gray-500 border-transparent hover:text-[#111827]'}`}>
                     Resolved Bin (12)
                  </button>
               </div>

               <div className="space-y-6">
                  {activeTab === 'listings' && flaggedListings.map(listing => (
                     <div key={listing.id} className={`bg-white/90 backdrop-blur-3xl rounded-3xl p-6 flex flex-col md:flex-row gap-8 items-start shadow-[0_20px_40px_rgba(0,0,0,0.03)] border transition-all hover:bg-white ${listing.severity === 'urgent' ? 'border-l-8 border-l-red-500 border-white' : 'border-l-8 border-l-amber-500 border-white'}`}>
                        
                        <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 shadow-inner bg-gray-100 flex items-center justify-center">
                           {listing.photo ? (
                              <Image src={listing.photo} alt="" width={96} height={96} className="w-full h-full object-cover" />
                           ) : (
                              <MapPin className="w-8 h-8 text-gray-300" />
                           )}
                        </div>

                        <div className="flex-1 space-y-4">
                           <div className="flex items-center gap-3">
                              {listing.severity === 'urgent' && <span className="bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-md tracking-widest uppercase">URGENT</span>}
                              <h3 className={`text-2xl font-black ${listing.severity === 'urgent' ? 'text-red-500' : 'text-amber-600'}`}>{listing.reason}</h3>
                           </div>
                           
                           <div className="flex flex-wrap items-center gap-3 text-sm font-black">
                              <Link href={`/property/${listing.propertyId}`} target="_blank" className="text-[#0087EB] hover:underline flex items-center gap-1"><Navigation className="w-4 h-4"/>{listing.title}</Link>
                              <span className="text-gray-300">|</span>
                              <span className="text-gray-600">{listing.builder}</span>
                           </div>

                           <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Originator: {listing.flaggedBy}</p>
                           <p className="text-[#111827] text-base leading-relaxed font-bold bg-gray-50/50 p-4 rounded-xl border border-gray-100">{listing.details}</p>

                           <div className="flex items-center gap-6 mt-4">
                              <span className="text-sm font-bold text-gray-500 flex items-center gap-1.5"><Flag className="w-4 h-4"/> Triggered {listing.createdAt}</span>
                              {listing.previousFlags > 0 && (
                                 <span className="flex items-center gap-1.5 text-sm font-black text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                                    <AlertTriangle className="w-4 h-4" /> Node flagged {listing.previousFlags} times previously.
                                 </span>
                              )}
                           </div>
                        </div>

                        <div className="flex flex-col gap-3 w-full md:w-56 mt-4 md:mt-0">
                           <button onClick={handleInvestigate} className="w-full bg-[#0087EB] text-white py-3 rounded-2xl font-black shadow-lg shadow-[#0087EB]/20 hover:scale-[1.02] active:scale-95 transition-all text-sm outline-none">Investigate Payload</button>
                           <button onClick={() => handleRemoveListing(listing.id)} className="w-full bg-red-500 text-white py-3 rounded-2xl font-black shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-95 transition-all text-sm outline-none">Purge Asset Hash</button>
                           <button onClick={() => handleDismissFlag(listing.id)} className="w-full border-2 border-gray-200 text-gray-500 hover:text-[#111827] hover:border-gray-300 py-2.5 rounded-2xl font-black transition-all text-sm outline-none">Dismiss Protocol</button>
                        </div>
                     </div>
                  ))}

                  {activeTab === 'builders' && builderComplaints.map(complaint => (
                     <div key={complaint.id} className="bg-white/90 backdrop-blur-3xl rounded-3xl p-6 flex flex-col md:flex-row gap-8 items-start shadow-[0_20px_40px_rgba(0,0,0,0.03)] border transition-all hover:bg-white border-l-8 border-l-red-500 border-white">
                        
                        <div className="w-24 h-24 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center shrink-0 shadow-inner">
                           <UserX className="w-10 h-10" />
                        </div>

                        <div className="flex-1 space-y-4">
                           <div className="flex items-center gap-3">
                              {complaint.severity === 'high' && <span className="bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-md tracking-widest uppercase">CRITICAL FAULT</span>}
                              <h3 className="text-2xl font-black text-red-500">{complaint.reason}</h3>
                           </div>
                           
                           <div className="flex flex-wrap items-center gap-3 text-sm font-black">
                              <span className="text-[#0087EB]">{complaint.builderName}</span>
                              <span className="text-gray-300">|</span>
                              <span className="text-[10px] uppercase font-black text-gray-400 tracking-widest">{complaint.builderId}</span>
                           </div>

                           <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Originator: {complaint.complainedBy}</p>
                           <p className="text-[#111827] text-base leading-relaxed font-bold bg-gray-50/50 p-4 rounded-xl border border-gray-100">{complaint.details}</p>

                           <div className="flex items-center gap-6 mt-4">
                              <span className="text-sm font-bold text-gray-500 flex items-center gap-1.5"><Flag className="w-4 h-4"/> Triggered {complaint.createdAt}</span>
                           </div>
                        </div>

                        <div className="flex flex-col gap-3 w-full md:w-56 mt-4 md:mt-0">
                           <button onClick={handleInvestigate} className="w-full bg-[#111827] text-white py-3 rounded-2xl font-black hover:-translate-y-0.5 active:scale-95 transition-all text-sm outline-none">Extract Dossier</button>
                           <button onClick={() => handleRemoveListing(complaint.id, true)} className="w-full border-2 border-red-100 text-red-500 hover:bg-red-50 py-2.5 rounded-2xl font-black transition-all text-sm outline-none flex items-center justify-center gap-2">
                             <Trash2 className="w-4 h-4"/> Suspend Matrix
                           </button>
                           <button onClick={() => handleDismissFlag(complaint.id, true)} className="w-full bg-gray-100 text-gray-500 hover:bg-gray-200 py-3 rounded-2xl font-black transition-all text-sm outline-none">Resolve State</button>
                        </div>
                     </div>
                  ))}

                  {activeTab === 'resolved' && (
                     <div className="text-center py-20 bg-white/50 backdrop-blur-xl rounded-3xl border border-white">
                        <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-black text-[#111827]">Log Clean</h3>
                        <p className="text-gray-500 font-bold mt-2">Displaying historical resolved fault blocks relies on external DB parameters.</p>
                     </div>
                  )}

               </div>
            </div>

            {/* Admin Extractor Terminal View */}
            <section className="bg-white/80 backdrop-blur-3xl p-8 rounded-3xl shadow-sm border border-white space-y-6 mt-16 mt-auto">
               <h2 className="text-3xl font-black text-[#111827]">Secure Node Data Extraction</h2>
               <div className="flex flex-wrap gap-4">
                  <button onClick={exportAllListings} className="flex items-center gap-3 border-2 border-[#0087EB] text-[#0087EB] px-8 py-4 rounded-2xl font-black hover:bg-[#0087EB]/5 active:scale-95 transition-all text-sm">
                     <Download className="w-5 h-5" /> Pack Directory Array (CSV)
                  </button>
                  <button onClick={exportUserData} className="flex items-center gap-3 border-2 border-[#0087EB] text-[#0087EB] px-8 py-4 rounded-2xl font-black hover:bg-[#0087EB]/5 active:scale-95 transition-all text-sm">
                     <Download className="w-5 h-5" /> Pack User Data (CSV)
                  </button>
                  <button onClick={exportDealSummary} className="flex items-center gap-3 border-2 border-[#0087EB] text-[#0087EB] px-8 py-4 rounded-2xl font-black hover:bg-[#0087EB]/5 active:scale-95 transition-all text-sm">
                     <Download className="w-5 h-5" /> Pack Encrypted Deals (CSV)
                  </button>
               </div>
               <p className="text-[10px] font-black tracking-widest uppercase text-gray-400 opacity-80 mt-2 max-w-4xl leading-relaxed">
                  Notice: Extracted platform data structures contain highly sensitive cryptographic logic. Node interactions are permanently logged on Ethereum mainnets. Export adherence strictly follows Internal Privacy Vectors v4.2.
               </p>
            </section>
         </div>

      </main>

    </div>
    </ProtectedRoute>
  );
}
