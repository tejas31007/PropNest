'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Camera, ChevronRight, CheckCircle2, X, TriangleAlert as AlertTriangle
} from 'lucide-react';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockDeals } from '@/lib/mock-data';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// RHF Zod Schemas
const personalInfoSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email(),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be exactly 10 digits'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
});

const securitySchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters').or(z.literal('')),
  confirmPassword: z.string()
}).refine((data) => {
  if (data.newPassword && data.newPassword !== data.confirmPassword) return false;
  return true;
}, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function BuyerProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [activeTab, setActiveTab] = useState<'personal' | 'preferences' | 'security'>('personal');
  const [localPhoto, setLocalPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Stats
  const [stats, setStats] = useState({ saved: 0, activeDeals: 0, completedDeals: 0 });

  // Preferences States
  const [prefTypes, setPrefTypes] = useState<string[]>([]);
  const [prefCities, setPrefCities] = useState<string[]>([]);
  const [cityInput, setCityInput] = useState('');
  const [budgetVal, setBudgetVal] = useState(80); // mapping 40L to 1.2Cr roughly

  // Delete State
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Forms
  const personalForm = useForm({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      city: '',
      state: ''
    }
  });

  const securityForm = useForm({
    resolver: zodResolver(securitySchema),
    defaultValues: { newPassword: '', confirmPassword: '' }
  });

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'buyer') {
      router.push('/login');
      return;
    }

    // Populate data
    personalForm.reset({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      city: 'Pune', // Mock
      state: 'Maharashtra' // Mock
    });
    setLocalPhoto(user.profilePhoto || null);

    // Mock Preferences Setup
    if (user.preferences) {
       if (user.preferences.propertyTypes && user.preferences.propertyTypes.length > 0) setPrefTypes(user.preferences.propertyTypes);
       if (user.preferences.cities && user.preferences.cities.length > 0) setPrefCities(user.preferences.cities);
    }

    // Calculate stats
    const userDeals = mockDeals.filter(d => d.buyerId === user.id);
    setStats({
      saved: user.savedProperties?.length || 0,
      activeDeals: userDeals.filter(d => d.status === 'active').length,
      completedDeals: userDeals.filter(d => d.status === 'finalized').length
    });

  }, [user, isAuthenticated, personalForm]);

  if (!isMounted || !user) return null;

  // Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setLocalPhoto(url);
      toast.success("Profile photo updated.");
    }
  };

  const onPersonalSubmit = (data: any) => {
    // Mock updating store
    toast.success("Profile updated successfully!");
  };

  const onSecuritySubmit = (data: any) => {
    if (!data.newPassword) {
      toast.error("Please enter a new password.");
      return;
    }
    toast.success("Password updated successfully!");
    securityForm.reset();
  };

  const handleSavePreferences = () => {
    toast.success("Search preferences saved!");
  };

  const handleDeleteAccount = () => {
    toast.success("Account deleted. We're sorry to see you go.");
    logout();
    router.push('/');
  };

  return (
    <ProtectedRoute allowedRoles={['buyer', 'builder', 'admin']}>
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] flex flex-col text-[#111827]">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-white/70 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-black tracking-tight bg-gradient-to-br from-[#0087EB] to-cyan-500 bg-clip-text text-transparent">PropNest</Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold">
            <Link className="text-gray-500 hover:text-[#0087EB] transition-colors" href="/buyer/dashboard">Properties</Link>
            <Link className="text-gray-500 hover:text-[#0087EB] transition-colors" href="/buyer/saved">Collections</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
             <p className="text-sm font-black text-[#111827]">{user.name}</p>
             <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Buyer Member</p>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden shadow-sm shrink-0">
             {localPhoto ? (
                <Image src={localPhoto} alt="" width={40} height={40} className="w-full h-full object-cover" />
             ) : (
                <div className="w-full h-full bg-[#0087EB] flex items-center justify-center text-white font-bold text-sm">
                   {user.name.substring(0,2).toUpperCase()}
                </div>
             )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mt-24 flex-grow px-4 sm:px-8 max-w-7xl mx-auto w-full pb-24 border-t border-transparent">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-4 space-y-6">
             
             {/* Profile Card */}
             <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-10 flex flex-col items-center text-center shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white">
                <div 
                   className="relative group cursor-pointer mb-6"
                   onClick={() => fileInputRef.current?.click()}
                >
                   <div className="w-[120px] h-[120px] rounded-full overflow-hidden border-4 border-white shadow-xl relative bg-[#0087EB] flex items-center justify-center text-white text-4xl font-black">
                      {localPhoto ? (
                        <Image src={localPhoto} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
                      ) : user.name.substring(0,2).toUpperCase()}
                   </div>
                   <div className="absolute bottom-1 right-1 bg-[#0087EB] p-2.5 rounded-full text-white shadow-lg group-hover:scale-110 active:scale-95 transition-transform">
                      <Camera className="w-4 h-4" />
                   </div>
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </div>

                <h1 className="text-3xl font-black tracking-tight mb-2">{user.name}</h1>
                <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-100/50 text-[#0087EB] text-[10px] font-black mb-3 uppercase tracking-widest border border-blue-200/50">
                    Buyer Member
                </div>
                <p className="text-gray-500 font-bold text-sm mb-8">{user.email}</p>
                <div className="w-full h-px bg-gray-200/50 mb-6"></div>
                
                <div className="w-full flex justify-between gap-2 px-2">
                   <div className="flex flex-col">
                      <span className="text-2xl font-black text-[#111827]">{stats.saved}</span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Saved</span>
                   </div>
                   <div className="flex flex-col">
                      <span className="text-2xl font-black text-[#111827]">{stats.activeDeals}</span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Active</span>
                   </div>
                   <div className="flex flex-col">
                      <span className="text-2xl font-black text-[#111827]">{stats.completedDeals}</span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Closed</span>
                   </div>
                </div>
             </div>

             {/* Quick Links */}
             <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-6 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white">
                <nav className="space-y-1">
                   {[
                     {name: 'My Deal Rooms', href: '/buyer/deals'},
                     {name: 'Saved Properties', href: '/buyer/saved'},
                     {name: 'Market Insights', href: '/search'}
                   ].map(link => (
                     <Link key={link.name} href={link.href} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white transition-colors group border border-transparent hover:border-gray-100">
                        <span className="font-bold text-gray-600 group-hover:text-[#0087EB]">{link.name}</span>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0087EB] transition-colors" />
                     </Link>
                   ))}
                </nav>
             </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-8 space-y-8">
             
             {/* Custom Tabs Navigation */}
             <div className="flex gap-8 border-b border-gray-400/20 px-4">
                {[
                  {id: 'personal', label: 'Personal Info'},
                  {id: 'preferences', label: 'Preferences'},
                  {id: 'security', label: 'Security'}
                ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`pb-4 text-sm font-extrabold tracking-tight transition-all duration-300 ${activeTab === tab.id ? 'text-[#0087EB] border-b-2 border-[#0087EB]' : 'text-gray-500 hover:text-[#0087EB] border-b-2 border-transparent'}`}
                  >
                     {tab.label}
                  </button>
                ))}
             </div>

             {/* Dynamic Content Mapping */}
             {activeTab === 'personal' && (
                <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-10 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white animate-in fade-in slide-in-from-bottom-4">
                   <div className="mb-10">
                     <h2 className="text-3xl font-black tracking-tight text-[#111827]">Your Details</h2>
                     <p className="text-gray-500 font-medium mt-2">Manage your personal information and contact details.</p>
                   </div>
                   
                   <form onSubmit={personalForm.handleSubmit(onPersonalSubmit)} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Full Name</label>
                           <input type="text" {...personalForm.register('name')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                           {personalForm.formState.errors.name && <p className="text-red-500 text-xs font-bold px-2">{personalForm.formState.errors.name.message as string}</p>}
                         </div>
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Email Address</label>
                           <div className="relative">
                              <input type="email" {...personalForm.register('email')} readOnly className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-gray-500 pr-28 outline-none mb-1 opacity-70" />
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase bg-emerald-100/50 px-2.5 py-1 rounded-md border border-emerald-200/50">
                                 Verified <CheckCircle2 className="w-3.5 h-3.5" />
                              </div>
                           </div>
                         </div>
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Phone Number</label>
                           <input type="tel" {...personalForm.register('phone')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                           {personalForm.formState.errors.phone && <p className="text-red-500 text-xs font-bold px-2">{personalForm.formState.errors.phone.message as string}</p>}
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-8">
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">City</label>
                           <input type="text" {...personalForm.register('city')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                         </div>
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">State</label>
                           <input type="text" {...personalForm.register('state')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                         </div>
                      </div>

                      <div className="pt-6 border-t border-gray-100">
                         <button type="submit" className="bg-[#0087EB] text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all text-lg mb-2">
                             Save Changes
                         </button>
                      </div>
                   </form>
                </div>
             )}

             {activeTab === 'preferences' && (
                <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-10 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white animate-in fade-in slide-in-from-bottom-4">
                   <div className="mb-10">
                     <h2 className="text-3xl font-black tracking-tight text-[#111827]">Buying Preferences</h2>
                     <p className="text-gray-500 font-medium mt-2">Help us tailor property recommendations specifically to your taste.</p>
                   </div>
                   
                   <div className="space-y-10">
                      <div className="space-y-4">
                         <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Property Types</label>
                         <div className="flex flex-wrap gap-3">
                            {['Flat', 'Villa', 'Penthouse', 'Plot'].map(type => {
                              const isActive = prefTypes.includes(type);
                              return (
                                <button 
                                  key={type}
                                  onClick={() => setPrefTypes(prev => isActive ? prev.filter(t => t !== type) : [...prev, type])}
                                  className={`px-8 py-3 rounded-full font-black text-sm transition-all border-2 ${isActive ? 'bg-sky-50 border-[#0087EB] text-[#0087EB] shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                >
                                  {type}
                                </button>
                              )
                            })}
                         </div>
                      </div>

                      <div className="space-y-4">
                         <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Budget Allocation Base</label>
                         <div className="px-2 pt-2">
                            <input 
                              type="range" 
                              min="0" max="100" 
                              value={budgetVal} 
                              onChange={(e) => setBudgetVal(parseInt(e.target.value))} 
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0087EB]" 
                            />
                            <div className="flex justify-between mt-4 text-sm font-black text-[#111827]">
                               <span>₹40L+</span>
                               <span className="text-[#0087EB]">₹{Math.floor(40 + (80 * (budgetVal/100)))}L Max</span>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-4">
                         <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">City Focus Maps</label>
                         <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-wrap gap-2 items-center min-h-[72px] shadow-sm focus-within:ring-4 focus-within:ring-[#0087EB]/20 transition-all">
                            {prefCities.map(city => (
                              <span key={city} className="bg-gray-100 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border border-gray-200">
                                {city}
                                <button onClick={() => setPrefCities(prev => prev.filter(c => c !== city))} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-3 h-3"/></button>
                              </span>
                            ))}
                            <input 
                              type="text" 
                              value={cityInput}
                              onChange={(e) => setCityInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && cityInput.trim()) {
                                  if (!prefCities.includes(cityInput.trim())) setPrefCities([...prefCities, cityInput.trim()]);
                                  setCityInput('');
                                  e.preventDefault();
                                }
                              }}
                              className="flex-1 min-w-[120px] bg-transparent outline-none font-bold text-[#111827] placeholder:text-gray-300 ml-2 py-1"
                              placeholder="Type city & hit enter..."
                            />
                         </div>
                      </div>

                      <div className="pt-6 border-t border-gray-100">
                         <button onClick={handleSavePreferences} className="bg-[#0087EB] text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all text-lg mb-2">
                             Save Configuration
                         </button>
                      </div>
                   </div>
                </div>
             )}

             {activeTab === 'security' && (
                <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-10 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border-2 border-red-100/50 animate-in fade-in slide-in-from-bottom-4">
                   <div className="mb-10">
                     <h2 className="text-3xl font-black tracking-tight text-[#111827]">Account Security</h2>
                     <p className="text-gray-500 font-medium mt-2">Manage your authentication and destruct configurations locally.</p>
                   </div>
                   
                   <form onSubmit={securityForm.handleSubmit(onSecuritySubmit)} className="space-y-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">New Password String</label>
                           <input type="password" placeholder="••••••••" {...securityForm.register('newPassword')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                           {securityForm.formState.errors.newPassword && <p className="text-red-500 text-xs font-bold px-2">{securityForm.formState.errors.newPassword.message as string}</p>}
                         </div>
                         <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Verify String Input</label>
                           <input type="password" placeholder="••••••••" {...securityForm.register('confirmPassword')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                           {securityForm.formState.errors.confirmPassword && <p className="text-red-500 text-xs font-bold px-2">{securityForm.formState.errors.confirmPassword.message as string}</p>}
                         </div>
                      </div>

                      <div className="pt-2">
                         <button type="submit" className="bg-[#111827] text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-black/10 hover:scale-105 active:scale-95 transition-all mb-8">
                             Update Password
                         </button>
                      </div>
                   </form>

                   <div className="border-t border-gray-200/60 pt-10 mt-6 flex flex-col md:flex-row gap-6 items-center justify-between">
                      <div className="flex flex-wrap gap-4 w-full md:w-auto">
                         <button className="flex-1 md:flex-none bg-white border-2 border-[#0087EB] text-[#0087EB] px-8 py-3.5 rounded-full font-black hover:bg-sky-50 transition-colors shadow-sm">
                             Request Data
                         </button>
                         <button onClick={() => setShowDeleteModal(true)} className="flex-1 md:flex-none bg-white border-2 border-red-500 text-red-500 px-8 py-3.5 rounded-full font-black hover:bg-red-50 transition-colors shadow-sm">
                             Delete Account
                         </button>
                      </div>
                      <p className="text-[10px] font-bold text-gray-400 italic max-w-[240px] text-center md:text-right">
                         Warning: Scrubbing your identity removes all localized mock data configurations and active Deal Rooms permanently.
                      </p>
                   </div>
                </div>
             )}

          </div>
        </div>
      </main>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md animate-in fade-in px-4">
          <div className="bg-white rounded-[2rem] p-10 max-w-sm w-full shadow-2xl border border-white animate-in zoom-in-95">
             <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-6 mx-auto shadow-sm">
               <AlertTriangle className="w-10 h-10 text-red-600" />
             </div>
             <h3 className="text-3xl font-black text-center text-[#111827] mb-2 tracking-tight">Erase Profile?</h3>
             <p className="text-gray-500 text-center font-medium leading-relaxed mb-10">
               This sequence is strictly irreversible. All related properties, saved lists, and negotiation timelines will be dropped immediately.
             </p>
             <div className="flex gap-4">
               <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-4 bg-gray-100 font-extrabold text-gray-600 rounded-2xl hover:bg-gray-200 transition-colors">Abort</button>
               <button onClick={handleDeleteAccount} className="flex-1 py-4 bg-red-600 font-extrabold text-white rounded-2xl hover:bg-red-700 transition-colors shadow-xl shadow-red-500/30 active:scale-95">Purge</button>
             </div>
          </div>
        </div>
      )}

    </div>
    </ProtectedRoute>
  );
}
