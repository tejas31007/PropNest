'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Building2, Search, Bell, Heart,
  Folder, TrendingUp, Sun, ChevronDown, Check, X,
  LayoutGrid, List as ListIcon, PlusCircle, AlertTriangle
} from 'lucide-react';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockProperties } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function SavedPropertiesPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [savedArray, setSavedArray] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState('Date Saved');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Create Collection Modal
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  useEffect(() => {
    setIsMounted(true);
    
    // Auth Check & Data Load
    if (!isAuthenticated || !user || !user.savedProperties || user.savedProperties.length === 0) {
      // Demo Data
      setSavedArray(mockProperties.slice(0, 4));
    } else {
      // Filter mockProperties matching user saved IDs
      const mapped = user.savedProperties.map(id => mockProperties.find(p => p.id === id)).filter(Boolean);
      setSavedArray(mapped);
    }
  }, [user, isAuthenticated]);

  if (!isMounted) return null;

  const handleRemoveSaved = (prop: any) => {
    // Remove from local state
    setSavedArray(prev => prev.filter(p => p.id !== prop.id));
    
    // Show toast with undo
    toast.success('Removed from saved.', {
      action: {
        label: 'Undo',
        onClick: () => {
          setSavedArray(prev => [...prev, prop]);
        }
      },
      duration: 5000,
    });
  };

  const handleCreateCollection = () => {
    if (!newCollectionName.trim()) return;
    toast.success(`Collection "${newCollectionName}" created successfully!`);
    setNewCollectionName('');
    setShowCollectionModal(false);
  };

  const handleCollectionClick = () => {
    toast('Collection sorting and filtering coming soon.');
  };

  // Sorting logic
  const sortedProperties = [...savedArray].sort((a, b) => {
    switch (sortBy) {
      case 'Price: Low-High':
        return a.price - b.price;
      case 'Price: High-Low':
        return b.price - a.price;
      case 'Score':
        return (b.locationScore || 0) - (a.locationScore || 0);
      case 'Date Saved':
      default:
        // Assume default array order represents date saved for mock
        return 0;
    }
  });

  return (
    <ProtectedRoute allowedRoles={['buyer', 'builder', 'admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] flex flex-col text-[#111827]">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-white/70 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-br from-sky-600 to-sky-400 bg-clip-text text-transparent tracking-tight">Luminous Estate</Link>
          <div className="hidden md:flex gap-6 items-center">
            <Link className="text-gray-500 hover:text-sky-500 font-bold transition-colors" href="/buyer/dashboard">Discover</Link>
            <Link className="text-sky-600 font-bold border-b-2 border-sky-600" href="/buyer/saved">Collections</Link>
            <Link className="text-gray-500 hover:text-sky-500 font-bold transition-colors" href="/search">Marketplace</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="text-gray-500 hover:text-sky-600 transition-colors bg-white/50 p-2 rounded-full"><Bell className="w-5 h-5"/></button>
          <button className="text-sky-600 bg-white/50 p-2 rounded-full"><Heart className="w-5 h-5 fill-sky-600 text-sky-600"/></button>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0087EB] to-cyan-400 text-white font-bold flex items-center justify-center shadow-sm ml-2 border-2 border-white">
             {user?.name ? user.name.substring(0,2).toUpperCase() : 'GU'}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mt-24 flex-grow px-8 max-w-[1600px] mx-auto w-full pb-20 pt-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column - Grid */}
        <div className="flex-grow flex flex-col relative z-10">
          
          <header className="flex flex-col md:flex-row justify-between md:items-end mb-12 gap-6">
            <div>
              <h1 className="text-5xl font-black tracking-tight text-[#111827] mb-2 leading-tight">Saved Properties</h1>
              <p className="text-gray-600 font-bold text-lg">Properties you've saved while browsing.</p>
            </div>
            <div className="bg-[#0087EB] px-6 py-2.5 rounded-full shadow-lg shadow-[#0087EB]/30 w-fit">
              <span className="text-white font-bold tracking-tight">{savedArray.length} saved</span>
            </div>
          </header>

          <div className="flex justify-between items-center mb-8">
             <div className="relative">
                <button 
                  onClick={() => setShowSortMenu(!showSortMenu)}
                  className="flex items-center gap-2 text-gray-600 font-bold bg-white/60 px-6 py-2.5 rounded-full backdrop-blur-md shadow-sm border border-white hover:bg-white transition-colors"
                >
                  <span className="opacity-80">Sort by:</span> 
                  <span className="text-[#0087EB]">{sortBy}</span>
                  <ChevronDown className="w-4 h-4 text-[#0087EB]" />
                </button>

                {showSortMenu && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white/95 backdrop-blur-xl border border-sky-100 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                     {['Date Saved', 'Price: Low-High', 'Price: High-Low', 'Score'].map(opt => (
                       <button 
                         key={opt}
                         onClick={() => { setSortBy(opt); setShowSortMenu(false); }}
                         className={`w-full text-left px-5 py-3 text-sm font-bold transition-colors ${sortBy === opt ? 'bg-sky-50 text-[#0087EB]' : 'text-gray-600 hover:bg-gray-50'}`}
                       >
                         {opt}
                       </button>
                     ))}
                  </div>
                )}
             </div>

             <div className="flex gap-2 p-1 bg-white/60 rounded-full backdrop-blur-md shadow-sm border border-white">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded-full transition-colors ${viewMode === 'grid' ? 'bg-white text-[#0087EB] shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-white/50'}`}
                >
                   <LayoutGrid className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded-full transition-colors ${viewMode === 'list' ? 'bg-white text-[#0087EB] shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-white/50'}`}
                >
                   <ListIcon className="w-5 h-5" />
                </button>
             </div>
          </div>

          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' : 'flex flex-col gap-6'}>
             
             {sortedProperties.length === 0 ? (
               <div className="col-span-full border-2 border-dashed border-white/60 bg-white/30 rounded-[2rem] flex flex-col items-center justify-center py-24 text-center">
                  <Heart className="w-16 h-16 text-gray-400 mb-6 opacity-30" />
                  <h3 className="text-2xl font-black tracking-tight mb-2">Keep exploring</h3>
                  <p className="text-gray-500 font-bold mb-8">Add more homes to compare.</p>
                  <Link href="/search" className="bg-[#111827] text-white px-8 py-3.5 rounded-full font-bold shadow-lg shadow-black/10 hover:bg-black transition-colors">Start Browsing</Link>
               </div>
             ) : (
               sortedProperties.map((prop, idx) => {
                 const isListView = viewMode === 'list';
                 const formattedPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(prop.price);
                 
                 return (
                   <div key={prop.id} className={`bg-white/80 backdrop-blur-3xl rounded-[2rem] overflow-hidden group transition-all duration-500 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 border border-white/60 ${isListView ? 'flex md:h-64' : 'flex flex-col'}`}>
                      
                      <div className={`relative ${isListView ? 'w-1/3 shrink-0' : 'h-64 w-full'} overflow-hidden`}>
                         <Image src={prop.photos[0]} alt={prop.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover group-hover:scale-110 transition-transform duration-700" />
                         
                         {/* Remove Heart Button */}
                         <button onClick={() => handleRemoveSaved(prop)} className="absolute top-4 right-4 bg-white/95 p-3 rounded-full text-red-500 shadow-md hover:scale-110 active:scale-95 transition-transform z-10">
                            <Heart className="w-5 h-5 fill-red-500" />
                         </button>

                         {/* Hardcoded Banner on first item purely for visuals per the prompt */}
                         {idx === 0 && (
                           <div className="absolute top-4 left-4 bg-green-100/95 backdrop-blur-md text-green-800 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                              Price Updated ↓
                           </div>
                         )}
                      </div>

                      <div className={`p-6 md:p-8 flex-grow flex flex-col justify-between ${isListView ? 'border-l border-white/60' : ''}`}>
                         <div>
                            <h3 className="text-2xl font-black mb-1 text-[#111827] tracking-tight line-clamp-1">{prop.title}</h3>
                            <p className="text-gray-500 font-bold text-sm mb-6 flex items-center gap-1.5"><Building2 className="w-4 h-4"/> {prop.city}, {prop.state}</p>
                         </div>
                         <div className="flex justify-between items-end">
                            <span className="text-3xl font-black text-[#0087EB] tracking-tight">{formattedPrice}</span>
                            <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest bg-gray-100/50 px-3 py-1.5 rounded-full">Saved Recently</span>
                         </div>
                      </div>

                   </div>
                 );
               })
             )}
          </div>
        </div>

        {/* Right Sidebar - Collections */}
        <aside className="w-full lg:w-[340px] shrink-0 relative z-20">
           <div className="bg-white/80 backdrop-blur-3xl rounded-[2rem] p-8 border border-white/60 shadow-[0_20px_40px_rgba(0,0,0,0.03)] lg:sticky top-32">
              
              <div className="mb-8">
                <h2 className="text-3xl font-black tracking-tight text-[#111827] mb-2">Collections</h2>
                <p className="text-sm font-bold text-gray-500">Organize your saved properties into folders.</p>
              </div>

              <div className="space-y-3 mb-8">
                 <div onClick={handleCollectionClick} className="flex justify-between items-center bg-white shadow-sm p-5 rounded-3xl border border-sky-100 cursor-pointer hover:bg-sky-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Folder className="w-5 h-5 text-[#0087EB]" />
                      <span className="font-extrabold text-sm text-[#111827]">All Saved</span>
                    </div>
                    <span className="bg-sky-100 text-[#0087EB] text-xs font-black px-3 py-1 rounded-full">{savedArray.length}</span>
                 </div>
                 
                 <div onClick={handleCollectionClick} className="flex justify-between items-center bg-white/40 p-5 rounded-3xl border border-transparent hover:border-white hover:bg-white cursor-pointer transition-all">
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-gray-400" />
                      <span className="font-bold text-sm text-gray-700">Mumbai Options</span>
                    </div>
                    <span className="bg-gray-100 text-gray-500 text-xs font-black px-3 py-1 rounded-full">4</span>
                 </div>

                 <div onClick={handleCollectionClick} className="flex justify-between items-center bg-white/40 p-5 rounded-3xl border border-transparent hover:border-white hover:bg-white cursor-pointer transition-all">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-gray-400" />
                      <span className="font-bold text-sm text-gray-700">Under ₹1Cr</span>
                    </div>
                    <span className="bg-gray-100 text-gray-500 text-xs font-black px-3 py-1 rounded-full">6</span>
                 </div>

                 <div onClick={handleCollectionClick} className="flex justify-between items-center bg-white/40 p-5 rounded-3xl border border-transparent hover:border-white hover:bg-white cursor-pointer transition-all">
                    <div className="flex items-center gap-3">
                      <Sun className="w-5 h-5 text-gray-400" />
                      <span className="font-bold text-sm text-gray-700">Farm Lands</span>
                    </div>
                    <span className="bg-gray-100 text-gray-500 text-xs font-black px-3 py-1 rounded-full">2</span>
                 </div>
              </div>

              <button 
                onClick={() => setShowCollectionModal(true)} 
                className="flex items-center gap-2 text-[#0087EB] font-black w-full justify-center py-4 bg-sky-50 rounded-2xl hover:bg-sky-100 transition-colors"
              >
                 <PlusCircle className="w-5 h-5" />
                 <span>New Collection</span>
              </button>

           </div>
        </aside>

      </main>

      {/* New Collection Modal Overlay */}
      {showCollectionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in px-4">
          <div className="bg-white rounded-[2rem] p-10 max-w-md w-full shadow-2xl border border-white animate-in zoom-in-95 relative">
             <button onClick={() => setShowCollectionModal(false)} className="absolute top-6 right-6 text-gray-400 hover:bg-gray-100 p-2 rounded-full transition-colors"><X className="w-5 h-5"/></button>
             
             <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center mb-6 shadow-sm">
               <Folder className="w-8 h-8 text-[#0087EB]" />
             </div>
             <h3 className="text-3xl font-black text-[#111827] mb-2 tracking-tight">New Collection</h3>
             <p className="text-gray-500 font-medium leading-relaxed mb-8">
               Create a new folder to organize specific properties.
             </p>

             <div className="mb-8">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 px-2">Collection Name</label>
               <input 
                 type="text" 
                 value={newCollectionName}
                 onChange={(e) => setNewCollectionName(e.target.value)}
                 autoFocus
                 placeholder="e.g. Dream Homes, Budget Villas..."
                 className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 text-[#111827] font-bold focus:ring-4 focus:ring-[#0087EB]/20 transition-all outline-none"
                 onKeyDown={(e) => {
                   if (e.key === 'Enter') handleCreateCollection();
                 }}
               />
             </div>

             <div className="flex gap-4">
               <button onClick={handleCreateCollection} disabled={!newCollectionName.trim()} className="w-full py-4 bg-[#0087EB] font-extrabold text-white rounded-2xl hover:bg-[#0070c4] transition-colors shadow-xl shadow-[#0087EB]/20 active:scale-95 disabled:opacity-50 disabled:pointer-events-none">
                 Create Collection
               </button>
             </div>
          </div>
        </div>
      )}

    </div>
    </ProtectedRoute>
  );
}
