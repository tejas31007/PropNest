'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  LayoutDashboard, List, PlusSquare, Handshake, TrendingUp, User as UserIcon, LogOut, 
  Search, MapPin, Eye, MessageCircle, AlertTriangle, Lock, ShieldAlert, Edit2, Trash2, X
} from 'lucide-react';
import BuilderSidebar from '@/components/builder/BuilderSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function BuilderListings() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'approved' | 'pending' | 'booked' | 'rejected'>('all');
  
  // Local state for properties to allow removal
  const [properties, setProperties] = useState(mockProperties);
  const [showRemoveModal, setShowRemoveModal] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
    if (user && user.role === 'builder') {
      setProperties(mockProperties.filter(p => p.builderId === user.id));
    }
  }, [user]);

  useEffect(() => {
    if (isMounted) {
      if (!isAuthenticated || !user || user.role !== 'builder') {
        router.push('/login');
      }
    }
  }, [isMounted, isAuthenticated, user, router]);

  if (!isMounted || !user) return null;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleRemove = () => {
    if (showRemoveModal) {
      setProperties(prev => prev.filter(p => p.id !== showRemoveModal));
      setShowRemoveModal(null);
      toast.success("Property removed successfully");
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || p.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const getStatusCounts = () => {
    return {
      all: properties.length,
      approved: properties.filter(p => p.status === 'approved').length,
      pending: properties.filter(p => p.status === 'pending').length,
      booked: properties.filter(p => p.status === 'booked').length,
      rejected: properties.filter(p => p.status === 'rejected').length,
    };
  };

  const counts = getStatusCounts();

  return (
    <ProtectedRoute allowedRoles={['builder']}>
    <div className="min-h-screen bg-gray-50 flex font-['Plus_Jakarta_Sans']">
      <BuilderSidebar />

      {/* Main Column */}
      <main className="flex-1 md:ml-64 bg-gradient-to-br from-[#B1E3FF]/20 to-[#FFE0AE]/20 min-h-screen pb-20 pt-8">
        
        {/* Simple Header */}
        <div className="px-6 md:px-12 max-w-6xl flex flex-col md:flex-row gap-6 justify-between items-start md:items-end mb-12">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#111827] mb-2 cursor-pointer hover:opacity-80 transition-opacity">My Properties</h1>
            <p className="text-gray-500 font-medium text-sm md:text-base">Manage all your listed properties and track their performance.</p>
          </div>
          <Link href="/builder/property/new" className="bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-[#0087EB]/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shrink-0">
            Add New Property <PlusSquare className="w-5 h-5" />
          </Link>
        </div>

        <div className="max-w-6xl px-6 md:px-12">
          
          {/* Controls: Search and Tabs */}
          <div className="w-full mb-10 space-y-6">
            <div className="relative max-w-md w-full shrink-0">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search your properties..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-full text-sm font-medium focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none shadow-sm"
              />
            </div>
            
            <div className="flex overflow-x-auto no-scrollbar border-b border-gray-200 gap-6 md:gap-8 drop-shadow-sm">
              <button onClick={() => setActiveTab('all')} className={`pb-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === 'all' ? 'text-[#0087EB] border-[#0087EB]' : 'text-gray-500 border-transparent hover:text-gray-800'}`}>
                All ({counts.all})
              </button>
              <button onClick={() => setActiveTab('approved')} className={`pb-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === 'approved' ? 'text-[#0087EB] border-[#0087EB]' : 'text-gray-500 border-transparent hover:text-gray-800'}`}>
                Active ({counts.approved})
              </button>
              <button onClick={() => setActiveTab('pending')} className={`pb-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === 'pending' ? 'text-[#0087EB] border-[#0087EB]' : 'text-gray-500 border-transparent hover:text-gray-800'}`}>
                Pending Approval ({counts.pending})
              </button>
              <button onClick={() => setActiveTab('booked')} className={`pb-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === 'booked' ? 'text-[#0087EB] border-[#0087EB]' : 'text-gray-500 border-transparent hover:text-gray-800'}`}>
                Booked ({counts.booked})
              </button>
              <button onClick={() => setActiveTab('rejected')} className={`pb-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === 'rejected' ? 'text-[#0087EB] border-[#0087EB]' : 'text-gray-500 border-transparent hover:text-gray-800'}`}>
                Rejected ({counts.rejected})
              </button>
            </div>
          </div>

          {/* Listings List */}
          <div className="space-y-6">
            {filteredProperties.length === 0 ? (
              <div className="text-center py-20 bg-white/50 rounded-2xl border border-gray-100 backdrop-blur-xl">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">No properties found matching your criteria.</p>
              </div>
            ) : (
              filteredProperties.map(property => {
                // Determine row appearance based on status
                const isRejected = property.status === 'rejected';
                const isPending = property.status === 'pending';
                const isBooked = property.status === 'booked';
                const isActive = property.status === 'approved';

                // Fixed mock views/inquiries based on ID to remain consistent
                const views = Math.floor(property.id.charCodeAt(0) * 12.5);
                const inquiries = Math.floor(views / 15);

                return (
                  <div key={property.id} className={`bg-white/80 backdrop-blur-2xl rounded-2xl p-4 md:p-6 flex flex-col lg:flex-row gap-6 items-start lg:items-center shadow-[0_10px_30px_rgba(0,0,0,0.03)] border transition-all ${
                    isRejected ? 'border-red-200 bg-red-50/30' :
                    isPending ? 'border-amber-200 bg-amber-50/10 border-l-4 border-l-amber-400' :
                    isBooked ? 'border-blue-100 bg-blue-50/30' :
                    'border-white hover:shadow-lg'
                  }`}>
                    
                    {/* Thumbnail */}
                    <div className={`w-full lg:w-48 h-48 lg:h-32 shrink-0 rounded-xl overflow-hidden bg-gray-100 relative ${isRejected ? 'grayscale opacity-70' : ''}`}>
                      {property.photos?.[0] ? (
                        <Image src={property.photos[0]} alt={property.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400"><LayoutDashboard className="w-8 h-8 opacity-50" /></div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 space-y-2 md:space-y-3 w-full">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg md:text-xl font-bold text-[#111827] pr-2 truncate">{property.title}</h3>
                        {!isPending && !isRejected && <span className="bg-[#0087EB]/10 text-[#0087EB] text-[10px] font-bold uppercase px-2.5 py-1 rounded tracking-widest">{property.type}</span>}
                      </div>

                      {/* Varying middle row content based on status */}
                      {isPending ? (
                        <div className="text-sm text-gray-500 font-medium">
                          Submitted recently &bull; Verification in progress
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
                          <div className="flex items-center gap-1.5 text-gray-500 font-medium">
                            <MapPin className="w-4 h-4" /> {property.city}, {property.state}
                          </div>
                          <div className="font-extrabold text-[#0087EB] text-base md:text-lg">{formatPrice(property.price)}</div>
                        </div>
                      )}

                      {/* Performance or Context */}
                      {isActive && (
                        <div className="flex items-center gap-6 pt-1">
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Eye className="w-4 h-4" />
                            <span className="text-sm font-bold">{views}</span> <span className="text-xs text-gray-400">views</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-sm font-bold">{inquiries}</span> <span className="text-xs text-gray-400">inquiries</span>
                          </div>
                        </div>
                      )}
                      {isBooked && (
                        <div className="flex items-center gap-2 text-blue-700 bg-blue-100/50 py-1.5 px-3 rounded-lg w-max mt-1">
                          <Handshake className="w-4 h-4" />
                          <p className="text-xs font-bold italic">Active deal in progress at {formatPrice(property.price)}</p>
                        </div>
                      )}
                      {isPending && (
                        <div className="flex gap-3 pt-1">
                          <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-wider">
                            <ShieldAlert className="w-3.5 h-3.5" /> AI ANALYSIS: 89% PASS
                          </span>
                        </div>
                      )}
                      {isRejected && (
                        <div className="bg-red-100/60 p-3 rounded-xl flex items-start gap-2.5 text-red-800 mt-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <p className="text-xs font-medium leading-relaxed">
                            Rejection Reason: Property documentation lacks verification watermark. Please resubmit valid deed records for {property.city}.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Actions Panel */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto gap-4 mt-4 lg:mt-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                      
                      {/* Status Badge Top-Right */}
                      {isActive && (
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] sm:text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-wider w-max lg:ml-auto">
                          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Active
                        </span>
                      )}
                      {isPending && (
                        <span className="bg-amber-100 text-amber-700 text-[10px] sm:text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider w-max lg:ml-auto">Pending Approval</span>
                      )}
                      {isRejected && (
                        <span className="bg-red-100 text-red-700 text-[10px] sm:text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider w-max lg:ml-auto">Rejected</span>
                      )}
                      {isBooked && (
                        <span className="bg-[#0087EB] text-white text-[10px] sm:text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-wider w-max lg:ml-auto shadow-sm">
                          <Lock className="w-3 h-3" /> Booked
                        </span>
                      )}

                      {/* Interaction Buttons Bottom-Right */}
                      <div className="flex gap-2.5">
                        {isActive && (
                          <>
                            <Link href={`/builder/property/${property.id}/edit-active`} className="p-2.5 rounded-full bg-slate-100 text-gray-600 hover:bg-[#0087EB]/10 hover:text-[#0087EB] transition-colors"><Edit2 className="w-4 h-4" /></Link>
                            <button onClick={() => setShowRemoveModal(property.id)} className="p-2.5 rounded-full bg-slate-100 text-gray-600 hover:bg-red-50 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                            <Link href={`/property/${property.id}`} target="_blank" className="px-5 sm:px-6 py-2.5 rounded-full bg-[#111827] text-white text-sm font-bold hover:bg-gray-800 shadow-md transition-colors active:scale-95">View</Link>
                          </>
                        )}
                        {isPending && (
                          <>
                            <Link href={`/builder/property/${property.id}/edit`} className="px-4 py-2.5 rounded-full bg-slate-100 text-gray-900 text-sm font-bold hover:bg-slate-200 transition-colors active:scale-95">Edit</Link>
                            <button className="px-4 py-2.5 rounded-full bg-[#0087EB]/10 text-[#0087EB] text-sm font-bold hover:bg-[#0087EB]/20 transition-colors active:scale-95">View Submission</button>
                          </>
                        )}
                        {isRejected && (
                          <>
                            <button onClick={() => setShowRemoveModal(property.id)} className="p-2.5 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shadow-sm"><Trash2 className="w-4 h-4" /></button>
                            <Link href={`/builder/property/${property.id}/edit`} className="px-5 py-2.5 rounded-full bg-red-600 text-white text-sm font-bold hover:bg-red-700 shadow-md transition-colors active:scale-95">Edit & Resubmit</Link>
                          </>
                        )}
                        {isBooked && (
                          <>
                            {/* Edit state disabled conceptually for booked properties in this platform flow */}
                            <Link href={`/builder/deal/${property.id}-deal`} className="px-5 py-2.5 rounded-full bg-[#0087EB] text-white text-sm font-bold hover:bg-[#0073C7] shadow-md transition-colors active:scale-95">View Deal Room</Link>
                          </>
                        )}
                      </div>

                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </main>

      {/* Remove Modal */}
      {showRemoveModal && (
        <div className="fixed inset-0 z-[100] bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="animate-in zoom-in-95 duration-200 bg-white rounded-3xl w-full max-w-md p-8 shadow-[0_20px_60px_rgba(0,0,0,0.15)] relative">
            <button onClick={() => setShowRemoveModal(null)} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"><X className="w-5 h-5"/></button>
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-6 mx-auto">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-2xl font-bold text-[#111827] text-center mb-2">Remove this listing?</h2>
            <p className="text-gray-500 text-center mb-8 text-sm md:text-base leading-relaxed">
              This action cannot be undone. All property data, inquiry history, and analytics will be permanently deleted from PropNest.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => setShowRemoveModal(null)} 
                className="flex-1 py-3.5 rounded-full font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors active:scale-95"
              >
                Cancel
              </button>
              <button 
                onClick={handleRemove} 
                className="flex-1 py-3.5 rounded-full font-bold bg-red-500 text-white shadow-lg shadow-red-500/20 hover:bg-red-600 transition-colors active:scale-95"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </ProtectedRoute>
  );
}
