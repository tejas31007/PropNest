'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Camera, Edit2, Verified, Star, CheckCircle2, 
  BadgeCheck, FileText, Building2, LayoutDashboard,
  Settings, FolderKanban, LogOut, X, Plus
} from 'lucide-react';
import BuilderSidebar from '@/components/builder/BuilderSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { mockBuilders } from '@/lib/mock-data';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const builderProfileSchema = z.object({
  companyName: z.string().min(2, "Company Name is required"),
  businessType: z.string(),
  yearsInBusiness: z.number().min(0),
  reraNumber: z.string(),
  gstNumber: z.string(),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be exactly 10 digits'),
  email: z.string().email(),
  website: z.string(),
  officeAddress: z.string(),
  about: z.string().max(500, "Maximum 500 characters allowed"),
  tagline: z.string().max(80, "Maximum 80 characters allowed")
});

export default function BuilderProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States handling Layout
  const [activeTab, setActiveTab] = useState<'company' | 'contact' | 'about'>('company');
  const [showDocModal, setShowDocModal] = useState(false);

  // States handling Image Uploads
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Dynamic Array States
  const [specializations, setSpecializations] = useState<string[]>(['Residential', 'Luxury']);
  const [operatingCities, setOperatingCities] = useState<string[]>(['Pune', 'Mumbai']);
  const [cityInput, setCityInput] = useState('');
  const [achievements, setAchievements] = useState<string[]>(['Awarded Best Emerging Builder 2023', '']);

  // RHF setup
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
    resolver: zodResolver(builderProfileSchema),
    defaultValues: {
      companyName: '', businessType: 'Private Builder', yearsInBusiness: 0,
      reraNumber: '', gstNumber: '',
      phone: '', email: '', website: '', officeAddress: '',
      about: '', tagline: ''
    }
  });

  const aboutText = watch('about') || '';

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'builder') {
      router.push('/login');
      return;
    }

    // Hydrate Mock Builder Data
    const mockBldr = mockBuilders.find(b => b.id === user.id) || mockBuilders[0];
    
    reset({
      companyName: mockBldr.companyName || user.name,
      businessType: 'Private Builder',
      yearsInBusiness: mockBldr.yearsInBusiness || 5,
      reraNumber: mockBldr.licenseNumber || '',
      gstNumber: '27AAACR1234A1Z1',
      phone: mockBldr.phone || user.phone || '',
      email: mockBldr.email || user.email || '',
      website: 'www.rahulconstructions.com',
      officeAddress: '101, Business Center, Main Road, Pune 411001',
      about: mockBldr.about || '',
      tagline: mockBldr.tagline || ''
    });

    setProfilePhoto(mockBldr.profilePhoto || null);
    setCompanyLogo(mockBldr.companyLogo || null);

  }, [user, isAuthenticated, reset]);

  if (!isMounted || !user) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<string | null>>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setter(url);
    }
  };

  const onSubmit = (data: any) => {
    // In a real app we'd dispatch update array payloads here as well
    toast.success('Profile updated successfully ✓', {
      position: 'bottom-center',
      duration: 3000
    });
  };

  // Add Specialization Helper
  const availableSpecs = ['Residential', 'Commercial', 'Luxury', 'Affordable', 'Villas', 'Plots'];
  const toggleSpec = (spec: string) => {
    setSpecializations(prev => prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]);
  };

  return (
    <ProtectedRoute allowedRoles={['builder']}>
    <div className="min-h-screen bg-gray-50 flex font-['Plus_Jakarta_Sans'] text-[#111827]">
      <BuilderSidebar />

      <main className="flex-1 md:ml-64 p-10 min-h-screen bg-gradient-to-br from-[#B1E3FF]/30 to-[#FFE0AE]/30">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-[#111827]">My Profile</h2>
            <div className="h-1.5 w-12 bg-[#0087EB] mt-3 rounded-full"></div>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 border-2 border-[#0087EB] text-[#0087EB] font-black rounded-full hover:bg-[#0087EB] hover:text-white transition-all shadow-sm">
             View Public Profile
          </button>
        </header>

        <div className="grid grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN */}
          <div className="col-span-12 xl:col-span-4 space-y-8">
             
             {/* Preview Card */}
             <section className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-8 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white flex flex-col items-center text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#0087EB] mb-8 block w-full text-left">Public View Pipeline</span>
                
                <div className="relative mb-6">
                   <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-gray-100 flex items-center justify-center">
                      {profilePhoto ? <Image src={profilePhoto} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" /> : <Camera className="text-gray-400"/>}
                   </div>
                   <input type="file" ref={profileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, setProfilePhoto)} />
                   <button onClick={() => profileInputRef.current?.click()} className="absolute bottom-0 right-0 p-2.5 bg-[#0087EB] text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform">
                      <Camera className="w-4 h-4" />
                   </button>
                   
                   {/* Logo Upload Box (Absolute over the photo boundary based on design ref) */}
                   <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-white rounded-2xl shadow-xl border border-gray-100 flex items-center justify-center overflow-hidden">
                      {companyLogo ? <Image src={companyLogo} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-contain p-2" /> : <Building2 className="text-gray-400 w-6 h-6"/>}
                      <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, setCompanyLogo)} />
                      <button onClick={() => logoInputRef.current?.click()} className="absolute -top-1 -right-1 p-1 bg-white border border-gray-200 text-[#0087EB] rounded-full shadow-sm hover:scale-110 transition-transform">
                         <Edit2 className="w-3 h-3" />
                      </button>
                   </div>
                </div>

                <h3 className="text-2xl font-black text-[#111827] mt-8 mb-2">{(watch('companyName') || 'Your Company')}</h3>
                
                <div className="flex items-center gap-3 mb-8">
                   <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black tracking-widest uppercase rounded-full flex items-center gap-1 border border-emerald-200">
                      <Verified className="w-3.5 h-3.5" /> Verified Tier
                   </span>
                   <div className="flex items-center gap-1 text-gray-600 font-black text-sm bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" /> 4.8
                   </div>
                </div>

                <div className="w-full space-y-4 pt-6 border-t border-gray-200/50">
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Experience Scope</span>
                      <span className="font-black text-[#111827]">{watch('yearsInBusiness')} Years</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Operating Sectors</span>
                      <span className="font-black text-[#111827] max-w-[120px] text-right truncate">
                         {operatingCities.length > 0 ? operatingCities.join(', ') : 'None Set'}
                      </span>
                   </div>
                </div>
             </section>

             {/* Document Status */}
             <section className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-8 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white">
                <h4 className="text-xl font-black text-[#111827] mb-6 tracking-tight">Compliance Deck</h4>
                
                <div className="space-y-3 mb-8">
                   <div className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                      <div className="flex items-center gap-3">
                         <BadgeCheck className="w-5 h-5 text-[#0087EB]" />
                         <span className="text-sm font-bold text-gray-700">Aadhaar Map</span>
                      </div>
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-black uppercase tracking-widest rounded-md">Verified</span>
                   </div>
                   <div className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                      <div className="flex items-center gap-3">
                         <FileText className="w-5 h-5 text-[#0087EB]" />
                         <span className="text-sm font-bold text-gray-700">Builder License</span>
                      </div>
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-black uppercase tracking-widest rounded-md">Verified</span>
                   </div>
                   <div className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                      <div className="flex items-center gap-3">
                         <Building2 className="w-5 h-5 text-[#0087EB]" />
                         <span className="text-sm font-bold text-gray-700">Company Reg.</span>
                      </div>
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-black uppercase tracking-widest rounded-md">Verified</span>
                   </div>
                </div>

                <button onClick={() => setShowDocModal(true)} className="w-full py-4 border-2 border-[#0087EB] text-[#0087EB] font-black rounded-2xl text-sm hover:bg-sky-50 transition-colors">
                    Re-upload Documents
                </button>
             </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="col-span-12 xl:col-span-8">
             <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white overflow-hidden">
                
                {/* Tabs */}
                <div className="flex border-b border-gray-200/50 px-4 md:px-8 bg-white/50">
                   {[
                     {id:'company', label:'Company Mapping'},
                     {id:'contact', label:'Support & Reach'},
                     {id:'about', label:'Core Story'}
                   ].map(tab => (
                     <button 
                       key={tab.id}
                       onClick={() => setActiveTab(tab.id as any)}
                       className={`px-6 py-6 font-black text-sm tracking-tight transition-all block ${activeTab === tab.id ? 'text-[#0087EB] border-b-[3px] border-[#0087EB] bg-white' : 'text-gray-400 hover:text-[#111827] border-b-[3px] border-transparent'}`}
                     >
                       {tab.label}
                     </button>
                   ))}
                </div>

                <div className="p-8 md:p-10">
                   <form onSubmit={handleSubmit(onSubmit)}>
                      
                      {/* COMPANY TAB */}
                      <div className={activeTab === 'company' ? 'block' : 'hidden'}>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="col-span-1 md:col-span-2 space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Registered Entity Name</label>
                               <input type="text" {...register('companyName')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                               {errors.companyName && <span className="text-red-500 text-xs font-bold px-2">{errors.companyName.message as string}</span>}
                            </div>
                            
                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Tax Structure</label>
                               <select {...register('businessType')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm appearance-none cursor-pointer">
                                  <option>Private Builder</option>
                                  <option>Proprietorship</option>
                                  <option>Partnership Firm</option>
                               </select>
                            </div>
                            
                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Years Active</label>
                               <input type="number" {...register('yearsInBusiness', {valueAsNumber: true})} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                            </div>

                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">RERA Identity</label>
                               <input type="text" {...register('reraNumber')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm uppercase" />
                            </div>

                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">GST Token</label>
                               <input type="text" {...register('gstNumber')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm uppercase" />
                            </div>

                            <div className="col-span-1 md:col-span-2 space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Sector Specializations</label>
                               <div className="bg-white border border-gray-200 rounded-2xl p-4 min-h-[80px] shadow-sm flex flex-wrap gap-2.5">
                                  {availableSpecs.map(spec => {
                                     const isActive = specializations.includes(spec);
                                     return (
                                       <button 
                                         key={spec} type="button"
                                         onClick={() => toggleSpec(spec)}
                                         className={`px-4 py-2 rounded-xl text-sm font-black transition-all border-2 flex items-center gap-1.5 ${isActive ? 'bg-[#0087EB] border-[#0087EB] text-white shadow-md' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                                       >
                                         {spec}
                                         {isActive && <X className="w-3 h-3" />}
                                       </button>
                                     )
                                  })}
                               </div>
                            </div>
                         </div>
                      </div>

                      {/* CONTACT TAB */}
                      <div className={activeTab === 'contact' ? 'block' : 'hidden'}>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Support Phone</label>
                               <input type="tel" {...register('phone')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                               {errors.phone && <span className="text-red-500 text-xs font-bold px-2">{errors.phone.message as string}</span>}
                            </div>
                            
                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Primary Email Link</label>
                               <div className="relative">
                                 <input type="email" {...register('email')} readOnly className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-gray-500 outline-none shadow-inner" />
                                 <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-widest text-gray-400">Locked</div>
                               </div>
                            </div>
                            
                            <div className="col-span-1 md:col-span-2 space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Website URL</label>
                               <input type="url" {...register('website')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#0087EB] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" />
                            </div>

                            <div className="col-span-1 md:col-span-2 space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Operating Zone Vector</label>
                               <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-wrap gap-2 items-center min-h-[72px] shadow-sm focus-within:ring-4 focus-within:ring-[#0087EB]/20 transition-all">
                                  {operatingCities.map(city => (
                                    <span key={city} className="bg-gray-100 border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                                      {city}
                                      <button type="button" onClick={() => setOperatingCities(prev => prev.filter(c => c !== city))} className="text-gray-400 hover:text-red-500"><X className="w-3 h-3"/></button>
                                    </span>
                                  ))}
                                  <input 
                                    type="text" 
                                    value={cityInput}
                                    onChange={(e) => setCityInput(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' && cityInput.trim()) {
                                        if (!operatingCities.includes(cityInput.trim())) setOperatingCities([...operatingCities, cityInput.trim()]);
                                        setCityInput('');
                                        e.preventDefault();
                                      }
                                    }}
                                    className="flex-1 min-w-[150px] bg-transparent outline-none font-bold text-[#111827] placeholder:text-gray-300 ml-2 py-1"
                                    placeholder="Type city & hit enter..."
                                  />
                               </div>
                            </div>

                            <div className="col-span-1 md:col-span-2 space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Physical HQ Address</label>
                               <textarea {...register('officeAddress')} rows={3} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm resize-none"></textarea>
                            </div>
                         </div>
                      </div>

                      {/* ABOUT TAB */}
                      <div className={activeTab === 'about' ? 'block' : 'hidden'}>
                         <div className="space-y-8">
                            <div className="space-y-2">
                               <div className="flex justify-between items-end px-2 mb-1">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Core Story Document</label>
                                  <span className={`text-[10px] font-black tracking-widest ${aboutText.length > 500 ? 'text-red-500' : 'text-gray-400'}`}>
                                    {aboutText.length} / 500
                                  </span>
                               </div>
                               <textarea {...register('about')} rows={5} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm resize-none"></textarea>
                               {errors.about && <span className="text-red-500 text-xs font-bold px-2">{errors.about.message as string}</span>}
                            </div>

                            <div className="space-y-3">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Marketing Tagline</label>
                               <input type="text" {...register('tagline')} className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm" placeholder="e.g. Building Dreams, Delivering Reality" />
                               {errors.tagline && <span className="text-red-500 text-xs font-bold px-2">{errors.tagline.message as string}</span>}
                            </div>

                            <div className="space-y-4 pt-4 border-t border-gray-100">
                               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">Key Achievements Array</label>
                               
                               {achievements.map((ach, idx) => (
                                 <div key={idx} className="flex items-center gap-3">
                                    <input 
                                      type="text" 
                                      value={ach}
                                      onChange={(e) => {
                                        const newAch = [...achievements];
                                        newAch[idx] = e.target.value;
                                        setAchievements(newAch);
                                      }}
                                      placeholder="List an award or milestone..."
                                      className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-sm"
                                    />
                                    {achievements.length > 1 && (
                                      <button type="button" onClick={() => setAchievements(prev => prev.filter((_, i) => i !== idx))} className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                                        <X className="w-5 h-5" />
                                      </button>
                                    )}
                                 </div>
                               ))}

                               {achievements.length < 5 && (
                                 <button type="button" onClick={() => setAchievements([...achievements, ''])} className="inline-flex items-center gap-2 text-[#0087EB] font-black text-sm px-4 py-2 hover:bg-sky-50 rounded-xl transition-colors mt-2">
                                    <Plus className="w-4 h-4" /> Mount Achievement Payload
                                 </button>
                               )}
                            </div>
                         </div>
                      </div>

                      {/* Footer Action */}
                      <div className="pt-10 mt-10 border-t border-gray-200/50 flex justify-end">
                         <button type="submit" className="px-10 py-4 bg-[#0087EB] text-white font-black text-lg rounded-2xl shadow-xl shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all w-full md:w-auto">
                            Sync Base Configuration
                         </button>
                      </div>

                   </form>
                </div>
             </div>

             {/* Simple Metric Footer Block */}
             <div className="mt-8 flex items-center justify-between bg-white/80 backdrop-blur-2xl p-8 rounded-[2rem] shadow-sm border border-white max-w-sm ml-auto">
                <div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-[#0087EB]">System Ranking Index</p>
                   <p className="text-3xl font-black text-[#111827] tracking-tight">88<span className="text-gray-400 text-xl">/100</span></p>
                </div>
                <div className="w-16 h-16 bg-sky-100 rounded-2xl flex items-center justify-center border border-sky-200">
                   <Star className="w-8 h-8 fill-[#0087EB] text-[#0087EB]" />
                </div>
             </div>

          </div>
        </div>
      </main>

      {/* Docs Modal */}
      {showDocModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111827]/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[2rem] p-10 max-w-lg w-full mx-4 shadow-2xl relative animate-in zoom-in-95">
             <button onClick={() => setShowDocModal(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500">
                <X className="w-5 h-5" />
             </button>
             
             <h3 className="text-2xl font-black text-[#111827] tracking-tight mb-2">Sync Compliance Blocks</h3>
             <p className="text-gray-500 font-bold mb-8">Override existing verified buffers requiring manual auth re-verification cycles.</p>

             <div className="space-y-4 mb-8">
                {['Aadhaar Card Copy', 'State Builder License', 'Company Registration Document'].map((doc, i) => (
                  <div key={i} className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-sky-50 hover:border-[#0087EB] transition-colors cursor-pointer group">
                     <FileText className="w-8 h-8 text-gray-300 group-hover:text-[#0087EB] mb-2 transition-colors" />
                     <span className="text-sm font-black text-gray-600 group-hover:text-[#0087EB] transition-colors">{doc}</span>
                     <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Supports PDF, JPG</span>
                  </div>
                ))}
             </div>

             <button onClick={() => { setShowDocModal(false); toast("Document sync initiated. Pending manual approval."); }} className="w-full py-4 bg-[#111827] text-white font-black rounded-2xl shadow-xl shadow-black/10 hover:bg-black active:scale-95 transition-all">
                 Request Node Verification
             </button>
          </div>
        </div>
      )}

    </div>
    </ProtectedRoute>
  );
}
