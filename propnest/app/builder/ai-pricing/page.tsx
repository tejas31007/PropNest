'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Building2, LayoutDashboard, FolderKanban, LogOut, 
  Sparkles, MapPin, Waves as Pool, CheckCircle2, AlertTriangle, ChevronDown, Bookmark
} from 'lucide-react';
import BuilderSidebar from '@/components/builder/BuilderSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

const formSchema = z.object({
  propertyType: z.string().min(1, "Select property type"),
  area: z.number().min(100, "Area must be at least 100 sq.ft."),
  beds: z.number().min(0, "Require bed map"),
  baths: z.number().min(0, "Require bath map"),
  furnishing: z.string().min(1, "Select furnishing"),
  city: z.string().min(1, "City is required"),
  locality: z.string().min(1, "Locality is required"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits")
});

const chartData = [
  { name: 'Aug', price: 82 },
  { name: 'Sep', price: 84 },
  { name: 'Oct', price: 85 },
  { name: 'Nov', price: 83 },
  { name: 'Dec', price: 86 },
  { name: 'Jan', price: 88 },
  { name: 'Feb', price: 90 },
  { name: 'Mar', price: 89 },
  { name: 'Apr', price: 92 },
  { name: 'May', price: 93 },
  { name: 'Jun', price: 94 },
  { name: 'Jul', price: 94.2 }
];

export default function AiPricingToolPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [amenities, setAmenities] = useState<string[]>(['Pool', 'Gym', 'Security']);
  const [openAccordion, setOpenAccordion] = useState(true);

  const { register, handleSubmit, formState: { errors }, trigger } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      propertyType: '3 BHK Flat',
      area: 1850,
      beds: 3,
      baths: 3,
      furnishing: 'Semi-Furnished',
      city: 'Pune',
      locality: 'Koregaon Park',
      pincode: '411001'
    }
  });

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated || !user || user.role !== 'builder') {
      router.push('/login');
    }
  }, [user, isAuthenticated, router]);

  if (!isMounted || !user) return null;

  const toggleAmenity = (item: string) => {
    setAmenities(prev => prev.includes(item) ? prev.filter(a => a !== item) : [...prev, item]);
  };

  const onAnalyze = async (data: any) => {
    const isValid = await trigger();
    if (!isValid) return;

    setIsAnalyzing(true);
    setShowResult(false);

    // Simulate AI loading map
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResult(true);
    }, 1800);
  };

  const handleUseEstimate = () => {
    toast.success("Price optimized! Start listing assembly →", {
      action: {
        label: 'Create Listing',
        onClick: () => router.push('/builder/property/new')
      },
      duration: 5000
    });
    router.push('/builder/property/new'); // Auto push simulating UX mapping
  };

  return (
    <ProtectedRoute allowedRoles={['builder']}>
    <div className="min-h-screen bg-gray-50 flex font-['Plus_Jakarta_Sans'] text-[#111827]">
      <BuilderSidebar />

      <main className="flex-1 md:ml-64 p-12 min-h-screen bg-gradient-to-br from-[#B1E3FF]/30 to-[#FFE0AE]/30">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-[3.5rem] font-black tracking-tight text-[#111827] leading-tight flex items-center gap-4">
               AI Price Estimator
            </h2>
            <p className="text-xl text-gray-600 font-bold mt-2">Get a data-driven price range for your property before listing.</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-white/40 backdrop-blur-md px-4 py-2 rounded-full border border-white shadow-sm">
                <Sparkles className="w-4 h-4 text-[#0087EB]" />
                <span className="font-extrabold text-sm text-[#0087EB]">AI Tokens: 450</span>
             </div>
             <div className="w-12 h-12 rounded-full bg-[#0087EB] text-white flex items-center justify-center font-bold border-2 border-white shadow-md">
                {user.name.substring(0,2).toUpperCase()}
             </div>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-8 items-start">
           
           {/* LEFT COLUMN: Inputs */}
           <div className="col-span-12 xl:col-span-7 space-y-8">
              
              {/* Timeline Header */}
              <div className="bg-sky-50/80 backdrop-blur-md border border-sky-100 rounded-3xl p-6 flex items-center gap-6 shadow-[0_20px_40px_rgba(0,0,0,0.03)]">
                 <div className="w-16 h-16 rounded-2xl bg-sky-100 flex items-center justify-center border border-sky-200">
                    <Sparkles className="text-[#0087EB] w-8 h-8" />
                 </div>
                 <div className="flex-1 flex justify-between items-center px-4">
                    <div className="text-center flex flex-col items-center gap-1.5 opacity-100">
                       <span className="w-8 h-8 rounded-full bg-[#0087EB] text-white text-xs font-black flex items-center justify-center shadow-lg shadow-[#0087EB]/30">1</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-[#0087EB]">Property Map</span>
                    </div>
                    <div className="h-px bg-sky-200 flex-1 mx-4"></div>
                    <div className="text-center flex flex-col items-center gap-1.5 opacity-60">
                       <span className="w-8 h-8 rounded-full bg-white text-gray-500 border border-gray-200 text-xs font-black flex items-center justify-center shadow-sm">2</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Geography</span>
                    </div>
                    <div className="h-px bg-sky-200 flex-1 mx-4"></div>
                    <div className="text-center flex flex-col items-center gap-1.5 opacity-60">
                       <span className="w-8 h-8 rounded-full bg-white text-gray-500 border border-gray-200 text-xs font-black flex items-center justify-center shadow-sm">3</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Estimation</span>
                    </div>
                 </div>
              </div>

              {/* Form Container */}
              <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-10 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white">
                 <form className={`space-y-10 transition-all duration-300 ${isAnalyzing ? 'opacity-50 pointer-events-none grayscale-[20%]' : ''}`} onSubmit={handleSubmit(onAnalyze)}>
                    
                    {/* Structure Section */}
                    <section>
                       <h3 className="text-xl font-black text-[#111827] mb-6 flex items-center gap-3 tracking-tight">
                          <Building2 className="text-[#0087EB]" /> Primary Structure Map
                       </h3>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Asset Classification</label>
                             <select {...register('propertyType')} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner appearance-none cursor-pointer">
                                <option>3 BHK Flat</option>
                                <option>2 BHK Flat</option>
                                <option>Penthouse</option>
                                <option>Villa</option>
                             </select>
                             {errors.propertyType && <span className="text-red-500 text-xs font-bold">{errors.propertyType.message as string}</span>}
                          </div>
                          
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Volume (Sq. Ft.)</label>
                             <input type="number" {...register('area', {valueAsNumber: true})} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner" placeholder="e.g. 1850" />
                             {errors.area && <span className="text-red-500 text-xs font-bold">{errors.area.message as string}</span>}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-6 col-span-2 md:col-span-1">
                             <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Sleep Nodes</label>
                                <input type="number" {...register('beds', {valueAsNumber: true})} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner text-center" />
                             </div>
                             <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Bath Nodes</label>
                                <input type="number" {...register('baths', {valueAsNumber: true})} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner text-center" />
                             </div>
                          </div>

                          <div className="space-y-3 col-span-2 md:col-span-1">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Furnishing State</label>
                             <select {...register('furnishing')} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner appearance-none cursor-pointer">
                                <option>Semi-Furnished</option>
                                <option>Fully-Furnished</option>
                                <option>Unfurnished</option>
                             </select>
                          </div>
                       </div>
                    </section>

                    {/* Geography Section */}
                    <section>
                       <h3 className="text-xl font-black text-[#111827] mb-6 flex items-center gap-3 tracking-tight">
                          <MapPin className="text-[#0087EB]" /> Geographical Placement
                       </h3>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Macro Tier (City)</label>
                             <input type="text" {...register('city')} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner" />
                          </div>
                          
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Micro Tier (Locality)</label>
                             <input type="text" {...register('locality')} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner" />
                          </div>
                          
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Pincode Routing</label>
                             <input type="text" {...register('pincode')} className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 font-bold text-[#111827] focus:ring-4 focus:ring-[#0087EB]/20 outline-none transition-all shadow-inner" />
                             {errors.pincode && <span className="text-red-500 text-xs font-bold">{errors.pincode.message as string}</span>}
                          </div>
                       </div>
                    </section>

                    {/* Amenities Array */}
                    <section>
                       <h3 className="text-xl font-black text-[#111827] mb-6 flex items-center gap-3 tracking-tight">
                          <Pool className="text-[#0087EB]" /> Feature Encodings
                       </h3>
                       <div className="flex flex-wrap gap-3">
                          {['Pool', 'Gym', 'Security', 'Clubhouse', 'Garden'].map(f => {
                             const isActive = amenities.includes(f);
                             return (
                               <button 
                                 type="button" key={f}
                                 onClick={() => toggleAmenity(f)}
                                 className={`px-8 py-3 rounded-full font-black text-sm transition-all border-2 ${isActive ? 'bg-[#0087EB] border-[#0087EB] text-white shadow-xl shadow-[#0087EB]/20' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                               >
                                  {f}
                               </button>
                             )
                          })}
                       </div>
                    </section>

                    {/* Master Submit */}
                    <button 
                      type="submit" 
                      disabled={isAnalyzing}
                      className="w-full py-6 rounded-2xl bg-[#0087EB] text-white font-black text-2xl flex items-center justify-center gap-3 shadow-xl shadow-[#0087EB]/30 hover:bg-[#0070c4] active:scale-95 transition-all outline-none"
                    >
                       {isAnalyzing ? (
                         <>
                           <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                           <span>Processing Network...</span>
                         </>
                       ) : (
                         <>
                           <Sparkles className="w-6 h-6 fill-white" />
                           <span>Analyze My Property</span>
                         </>
                       )}
                    </button>
                 </form>
              </div>
           </div>

           {/* RIGHT COLUMN: Results Dashboard */}
           <div className="col-span-12 xl:col-span-5 space-y-8">
              
              {!showResult ? (
                 <div className="h-[750px] bg-white/30 backdrop-blur-md rounded-[2.5rem] border-[3px] border-dashed border-white flex flex-col items-center justify-center text-center p-10 mt-8 xl:mt-0 opacity-70">
                    <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-lg mb-6">
                       <Sparkles className="w-12 h-12 text-[#0087EB]" />
                    </div>
                    <h3 className="text-3xl font-black text-[#111827] tracking-tight mb-2">Awaiting Parameters</h3>
                    <p className="text-gray-500 font-bold max-w-sm">Provide inputs and execute to project market-optimal pricing brackets.</p>
                 </div>
              ) : (
                 <div className="bg-white/90 backdrop-blur-2xl rounded-[2.5rem] p-10 shadow-[0_30px_60px_rgba(0,0,0,0.08)] border-2 border-[#0087EB]/20 relative overflow-hidden transition-all duration-700 ease-out animate-in slide-in-from-bottom-8 fade-in">
                    
                    <div className="absolute top-0 right-0 px-6 py-2 bg-sky-50 text-[#0087EB] font-black text-[10px] uppercase tracking-widest rounded-bl-3xl flex items-center gap-2 border-b border-l border-sky-100">
                       <Sparkles className="w-3.5 h-3.5" /> Core Powered By PropNest AI
                    </div>

                    <div className="text-center mb-10 pt-6">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Estimated Market Range</p>
                       <h3 className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[#0087EB] to-cyan-500 tracking-tighter">
                          ₹85,00,000<br/><span className="text-3xl text-gray-300 mx-2">—</span>₹1,05,00,000
                       </h3>
                    </div>

                    <div className="space-y-4 mb-10">
                       <div className="p-5 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-200 transition-colors flex justify-between items-center cursor-default">
                          <div>
                             <h4 className="font-black text-[#111827] text-lg">Conservative Baseline</h4>
                             <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Guaranteed High Velocity</p>
                          </div>
                          <span className="text-2xl font-black text-[#111827]">₹85,50,000</span>
                       </div>
                       
                       <div className="p-6 rounded-2xl bg-[#0087EB] border-2 border-cyan-400 flex justify-between items-center shadow-xl shadow-[#0087EB]/30 text-white relative transform hover:scale-105 transition-transform duration-300">
                          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#111827] text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-md flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3 text-cyan-400" /> Optimal Pivot
                          </div>
                          <div>
                             <h4 className="font-black text-xl">Market Equilibrium</h4>
                             <p className="text-[10px] font-bold text-sky-100 uppercase tracking-widest mt-1">Balanced Competitive Action</p>
                          </div>
                          <span className="text-3xl font-black tracking-tight">₹94,20,000</span>
                       </div>

                       <div className="p-5 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-200 transition-colors flex justify-between items-center cursor-default">
                          <div>
                             <h4 className="font-black text-[#111827] text-lg">Premium Cap</h4>
                             <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Best Extracted Valuation</p>
                          </div>
                          <span className="text-2xl font-black text-[#111827]">₹1,02,40,000</span>
                       </div>
                    </div>

                    <div className="mb-10 p-6 rounded-3xl bg-sky-50/50 border border-sky-100">
                       <div className="flex justify-between items-end mb-6">
                          <div>
                             <h4 className="text-sm font-black text-[#111827]">Trailing Velocity Trend</h4>
                             <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">3 BHK Flats in Koregaon Park</p>
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-100 rounded-lg px-2.5 py-1 box-shadow-sm">+12.4% YoY</span>
                       </div>
                       
                       <div className="h-40 w-full relative -ml-4">
                          <ResponsiveContainer width="100%" height="100%">
                             <AreaChart data={chartData}>
                               <defs>
                                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0087EB" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#0087EB" stopOpacity={0}/>
                                  </linearGradient>
                               </defs>
                               <Tooltip 
                                 contentStyle={{backgroundColor:'#111827', borderRadius:'12px', border:'none', color:'white', fontWeight:'bold', fontSize:'12px'}}
                                 itemStyle={{color:'#38bdf8'}}
                                 labelStyle={{display:'none'}}
                                 cursor={{stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4'}}
                               />
                               <Area type="monotone" dataKey="price" stroke="#0087EB" strokeWidth={4} fill="url(#colorPrice)" />
                               <XAxis dataKey="name" hide />
                             </AreaChart>
                          </ResponsiveContainer>
                       </div>
                       <div className="flex justify-between mt-2 text-[10px] font-black uppercase tracking-widest text-gray-400 px-4">
                          <span>AUG 2023</span>
                          <span>CURRENT</span>
                       </div>
                    </div>

                    <div className="border border-gray-200 rounded-2xl overflow-hidden mb-10">
                       <button onClick={() => setOpenAccordion(!openAccordion)} className="w-full flex justify-between items-center bg-gray-50 p-5 text-left hover:bg-gray-100 transition-colors">
                          <span className="font-black text-[#111827]">Calculation Justification Array</span>
                          <ChevronDown className={`w-5 h-5 text-[#0087EB] transition-transform duration-300 ${openAccordion ? 'rotate-180' : ''}`} />
                       </button>
                       <div className={`transition-all duration-300 px-6 overflow-hidden bg-white ${openAccordion ? 'py-5 max-h-96' : 'max-h-0'}`}>
                          <div className="space-y-4">
                             <div className="flex gap-4 items-start">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                                <p className="text-sm font-semibold text-gray-600"><span className="text-[#111827] font-black">Location Mapping (9.4/10):</span> Koregaon Park projects severe supply crunch limiting 3 BHK influxes natively.</p>
                             </div>
                             <div className="flex gap-4 items-start">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                                <p className="text-sm font-semibold text-gray-600"><span className="text-[#111827] font-black">Amenities Premium:</span> On-site Gym and Pool hardware add baseline 6.2% structural boosts.</p>
                             </div>
                             <div className="flex gap-4 items-start">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                                <p className="text-sm font-semibold text-gray-600"><span className="text-[#111827] font-black">Velocity Triggers:</span> Regional assets in this pincode move an absolute 15% faster functionally.</p>
                             </div>
                             <div className="flex gap-4 items-start">
                                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                <p className="text-sm font-semibold text-gray-600"><span className="text-[#111827] font-black">Interest Fluctuation:</span> Short term banking adjustments may impact highest premium extraction cap marginally.</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-4">
                       <button onClick={handleUseEstimate} className="w-full py-5 rounded-2xl bg-[#0087EB] text-white font-black text-lg flex items-center justify-center shadow-xl shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all">
                           Lock ₹94L Valuation Strategy
                       </button>
                       <button className="w-full py-5 rounded-2xl border-[3px] border-gray-100 text-gray-600 font-black text-lg flex items-center justify-center gap-2 hover:bg-gray-50 active:scale-95 transition-all">
                           <Bookmark className="w-5 h-5 text-gray-400" /> Save Matrix Locally
                       </button>
                    </div>

                 </div>
              )}

           </div>
        </div>
      </main>

    </div>
    </ProtectedRoute>
  );
}
