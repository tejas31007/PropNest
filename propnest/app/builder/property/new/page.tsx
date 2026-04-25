'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  LayoutDashboard, List, PlusSquare, Handshake, TrendingUp, User as UserIcon, LogOut, 
  ArrowRight, UploadCloud, X, Camera, Link as LinkIcon, MapPin, 
  Sparkles, CheckCircle, Video
} from 'lucide-react';
import BuilderSidebar from '@/components/builder/BuilderSidebar';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import { useAuthStore } from '@/store/auth-store';

const AMENITIES_LIST = [
  'Infinity Pool', 'Private Gym', 'Sky Garden', 
  'EV Charging', 'Home Automation', '24/7 Concierge', 
  'Sun Deck', 'Smart Security', 'Tennis Court'
];

// -- Zod Schemas --
const step1Schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  type: z.string().min(1, 'Type is required'),
  listingType: z.enum(['buy', 'rent']),
  price: z.number().min(1, 'Price must be greater than 0'),
  area: z.number().min(1, 'Area must be greater than 0'),
  bedrooms: z.number().min(1).max(20),
  bathrooms: z.number().min(1),
  age: z.string().min(1, 'Required'),
  floorNumber: z.number().min(0),
  totalFloors: z.number().min(1),
  furnishing: z.string().min(1, 'Required'),
  parking: z.boolean(),
});
type Step1Data = z.infer<typeof step1Schema>;

const step2Schema = z.object({
  videoUrl: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
});
type Step2Data = z.infer<typeof step2Schema>;

const step3Schema = z.object({
  address: z.string().min(5, 'Street address is required'),
  locality: z.string().min(2, 'Locality is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Must be a 6-digit valid pincode'),
});
type Step3Data = z.infer<typeof step3Schema>;

const step4Schema = z.object({
  description: z.string().min(10, 'Provide a description').max(1000, 'Max 1000 characters'),
});
type Step4Data = z.infer<typeof step4Schema>;


export default function AddPropertyPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Forms
  const form1 = useForm<Step1Data>({ 
    resolver: zodResolver(step1Schema), 
    defaultValues: { listingType: 'buy', parking: true, price: 0 } 
  });
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema) });
  const form3 = useForm<Step3Data>({ resolver: zodResolver(step3Schema) });
  const form4 = useForm<Step4Data>({ resolver: zodResolver(step4Schema) });

  // Custom multi-file states outside standard hook-form for explicit visual control
  const [photos, setPhotos] = useState<{file: File, url: string}[]>([]);
  const [panorama, setPanorama] = useState<{file: File, url: string} | null>(null);
  const [mediaError, setMediaError] = useState('');

  // Step 4 States
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [descLength, setDescLength] = useState(0);

  // AI Pricing States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAiResult, setShowAiResult] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (user && user.role !== 'builder') {
      router.push('/login');
    }
  }, [user, router]);

  if (!isMounted || !user) return null;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handlePriceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Format visual only, value stays numeric in form
    const val = parseFloat(e.target.value.replace(/,/g, ''));
    if (!isNaN(val)) {
      form1.setValue('price', val);
      e.target.value = new Intl.NumberFormat('en-IN').format(val);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file, url: URL.createObjectURL(file)
      }));
      setPhotos(prev => [...prev, ...newFiles].slice(0, 50)); 
      setMediaError('');
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const submitStep1 = (data: Step1Data) => {
    setStep(2);
  };

  const submitStep2 = (data: Step2Data) => {
    if (photos.length < 3) {
      setMediaError('Minimum 3 photos are required');
      return;
    }
    setStep(3);
  };

  const submitStep3 = (data: Step3Data) => {
    setStep(4);
  };

  const submitStep4 = (data: Step4Data) => {
    // Final combine & submit mock
    setStep(5);
  };

  const handleAnalyzePricing = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowAiResult(true);
    }, 1500);
  };

  const prefillPrice = () => {
    form1.setValue('price', 9400000); // 94L 
    setStep(1); // Optional: hop back to show them, or just alert state updated
  };

  return (
    <ProtectedRoute allowedRoles={['builder']}>
    <div className="min-h-screen bg-gray-50 flex font-['Plus_Jakarta_Sans']">
      <BuilderSidebar />

      {/* Main Container */}
      <main className="flex-1 md:ml-64 bg-gradient-to-br from-[#B1E3FF]/20 to-[#FFE0AE]/20 min-h-screen relative overflow-hidden flex flex-col">
        {/* Dynamic Glow Backgrounds */}
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-white/40 rounded-full blur-[120px] pointer-events-none tracking-tight"></div>
        
        {step < 5 && (
          <header className="pt-12 px-6 md:px-12 flex flex-col xl:flex-row xl:items-end justify-between gap-6 relative z-10 w-full max-w-7xl mx-auto">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] mb-2 tracking-tight">Add New Property</h1>
              <p className="text-gray-500 font-medium text-sm md:text-base">Step {step}: {
                step === 1 ? 'Essential details of your masterpiece.' : 
                step === 2 ? 'Upload high-quality visual media.' :
                step === 3 ? 'Pinpoint the exact location.' :
                'Crafting the perfect appeal with AI insights.'
              }</p>
            </div>
            
            {/* Progress Pills */}
            <div className="flex items-center gap-2 bg-white/60 backdrop-blur-xl p-2.5 rounded-full border border-white/40 shadow-sm shrink-0 overflow-x-auto no-scrollbar max-w-full">
              {[1,2,3,4].map((s) => (
                <React.Fragment key={s}>
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${step === s ? 'bg-white shadow-sm ring-1 ring-gray-100' : 'opacity-60'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${step >= s ? 'bg-[#0087EB] text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}>
                      {step > s ? <CheckCircle className="w-3.5 h-3.5" /> : s}
                    </div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider hidden sm:block ${step >= s ? 'text-[#0087EB]' : 'text-gray-400'}`}>
                      {s === 1 ? 'Basic Info' : s === 2 ? 'Media' : s === 3 ? 'Location' : 'Review'}
                    </span>
                  </div>
                  {s < 4 && <div className="w-4 sm:w-8 h-[2px] bg-gray-200"></div>}
                </React.Fragment>
              ))}
            </div>
          </header>
        )}

        <div className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 py-10 relative z-10 pb-32">
          
          {/* STEP 1 */}
          {step === 1 && (
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-8 border border-white shadow-[0_20px_40px_rgba(0,0,0,0.03)] animate-in fade-in slide-in-from-bottom-8">
              <form onSubmit={form1.handleSubmit(submitStep1)} className="space-y-8">
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Property Title</label>
                  <input {...form1.register('title')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium text-lg outline-none" placeholder="e.g. Skyline Penthouse with Mediterranean Views" />
                  {form1.formState.errors.title && <p className="text-red-500 text-xs ml-1">{form1.formState.errors.title.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Property Type</label>
                    <select {...form1.register('type')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium text-gray-700 appearance-none">
                      <option value="">Select Type</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Villa">Villa</option>
                      <option value="Penthouse">Penthouse</option>
                      <option value="Townhouse">Townhouse</option>
                    </select>
                    {form1.formState.errors.type && <p className="text-red-500 text-xs ml-1">{form1.formState.errors.type.message}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Listing Type</label>
                    <Controller
                      control={form1.control}
                      name="listingType"
                      render={({ field }) => (
                        <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100">
                          <button type="button" onClick={() => field.onChange('buy')} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${field.value === 'buy' ? 'bg-white shadow-sm text-[#0087EB]' : 'text-gray-400 hover:text-gray-600'}`}>BUY</button>
                          <button type="button" onClick={() => field.onChange('rent')} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${field.value === 'rent' ? 'bg-white shadow-sm text-[#0087EB]' : 'text-gray-400 hover:text-gray-600'}`}>RENT</button>
                        </div>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Price (₹)</label>
                    <input 
                      type="text" 
                      defaultValue={form1.getValues('price') || ''}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value.replace(/,/g, ''));
                        if (!isNaN(val)) form1.setValue('price', val, { shouldValidate: true });
                      }}
                      onBlur={handlePriceBlur} 
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-bold outline-none" 
                      placeholder="e.g. 1,00,00,000" 
                    />
                    <p className="text-[10px] text-gray-400 font-medium ml-1">Total inclusive of taxes.</p>
                    {form1.formState.errors.price && <p className="text-red-500 text-xs ml-1">{form1.formState.errors.price.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Area (Sq.Ft.)</label>
                    <input type="number" {...form1.register('area', { valueAsNumber: true })} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="2400" />
                    {form1.formState.errors.area && <p className="text-red-500 text-xs ml-1">{form1.formState.errors.area.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Bedrooms</label>
                    <input type="number" {...form1.register('bedrooms', { valueAsNumber: true })} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="3" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Bathrooms</label>
                    <input type="number" {...form1.register('bathrooms', { valueAsNumber: true })} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="2" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Age of Building</label>
                    <input type="text" {...form1.register('age')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="2 Years" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Floor Number</label>
                    <input type="number" {...form1.register('floorNumber', { valueAsNumber: true })} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="12" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Total Floors</label>
                    <input type="number" {...form1.register('totalFloors', { valueAsNumber: true })} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="45" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Furnishing</label>
                    <select {...form1.register('furnishing')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium appearance-none">
                      <option value="Fully Furnished">Fully Furnished</option>
                      <option value="Semi Furnished">Semi Furnished</option>
                      <option value="Unfurnished">Unfurnished</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Parking</label>
                    <div className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 h-[56px] flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Available</span>
                      <Controller
                        control={form1.control}
                        name="parking"
                        render={({ field }) => (
                          <div className={`w-11 h-6 rounded-full cursor-pointer relative transition-colors ${field.value ? 'bg-[#0087EB]' : 'bg-gray-300'}`} onClick={() => field.onChange(!field.value)}>
                            <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-transform ${field.value ? 'left-[22px]' : 'left-0.5'}`}></div>
                          </div>
                        )}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-gray-100 flex justify-end gap-4">
                  <button type="submit" className="bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white px-10 py-4 rounded-full font-bold shadow-xl shadow-[#0087EB]/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2">
                    Continue to Media <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-8">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Standard Photos Block */}
                <div className="lg:col-span-2 bg-white/80 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-dashed border-[#0087EB]/30 hover:border-[#0087EB]/60 transition-colors shadow-sm flex flex-col items-center justify-center min-h-[350px] relative group overflow-hidden">
                  <input type="file" multiple accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handlePhotoUpload} />
                  <div className="w-20 h-20 bg-[#0087EB]/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-10 h-10 text-[#0087EB]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#111827] mb-2 text-center">Drag and drop high-res photos</h3>
                  <p className="text-gray-500 text-center max-w-sm mb-6 text-sm">Upload up to 50 photos. Min 3 required. Supported: JPG, PNG, WEBP.</p>
                  <button className="bg-white border border-gray-200 text-gray-700 px-8 py-3 rounded-full font-bold shadow-sm pointer-events-none">Browse Files</button>
                  {mediaError && <div className="absolute bottom-4 bg-red-100 text-red-700 px-4 py-2 rounded-full text-xs font-bold animate-in fade-in slide-in-from-bottom-2">{mediaError}</div>}
                </div>

                {/* 360 / Panoramic box */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col relative overflow-hidden">
                  <h3 className="font-bold text-lg text-[#111827] mb-6 flex items-center gap-2"><Camera className="w-5 h-5 text-[#0087EB]"/> Virtual Tour</h3>
                  <div className="flex-1 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative group">
                    <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={(e) => {
                      if (e.target.files?.[0]) setPanorama({file: e.target.files[0], url: URL.createObjectURL(e.target.files[0])});
                    }} />
                    {panorama ? (
                       <Image src={panorama.url} alt="panorama" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover rounded-xl" />
                    ) : (
                      <>
                        <Sparkles className="w-8 h-8 text-gray-400 mb-3 group-hover:text-[#0087EB] transition-colors" />
                        <p className="text-sm font-bold text-gray-600">Panoramic File</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Matterport or 360 JPG</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Uploaded Grid preview */}
              {photos.length > 0 && (
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-sm">
                   <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-6">Recent Uploads ({photos.length})</h4>
                   <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                     {photos.map((photo, i) => (
                       <div key={i} className={`aspect-square rounded-xl overflow-hidden relative group shadow-sm ${i === 0 ? 'border-2 border-[#0087EB] ring-4 ring-[#0087EB]/10' : ''}`}>
                         <Image src={photo.url} alt={`upload-${i}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition-transform group-hover:scale-110" />
                         <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <button onClick={() => handleRemovePhoto(i)} className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"><X className="w-4 h-4" /></button>
                         </div>
                         {i === 0 && <span className="absolute top-2 right-2 bg-[#0087EB] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-full z-10">Cover</span>}
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {/* Video URL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-[0_10px_30px_rgba(0,0,0,0.03)]">
                  <form id="step2Form" onSubmit={form2.handleSubmit(submitStep2)}>
                    <h3 className="font-bold text-lg text-[#111827] mb-6 flex items-center gap-2"><Video className="w-5 h-5 text-[#0087EB]"/> Video Walkthrough</h3>
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">YouTube URL (Optional)</label>
                      <div className="relative">
                        <LinkIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input {...form2.register('videoUrl')} className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl pl-6 pr-12 focus:ring-2 focus:ring-[#0087EB]/20 transition-all outline-none font-medium" placeholder="https://youtube.com/v/..." />
                      </div>
                      {form2.formState.errors.videoUrl && <p className="text-red-500 text-xs ml-1">{form2.formState.errors.videoUrl.message}</p>}
                      <p className="text-xs text-gray-400 font-medium px-1 mt-2 leading-relaxed">Adding a video tour increases engagement by up to 40% based on recent market data.</p>
                    </div>
                  </form>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-100 flex items-center justify-between">
                <button onClick={() => setStep(1)} className="font-bold text-gray-500 hover:text-gray-900 transition-colors px-6 py-3">Back to Details</button>
                <div className="flex gap-4">
                  <button onClick={form2.handleSubmit(submitStep2)} className="bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white px-10 py-4 rounded-full font-bold shadow-xl shadow-[#0087EB]/20 hover:opacity-90 active:scale-95 transition-all">Next Step</button>
                </div>
              </div>

            </div>
          )}

          {/* STEP 3 - LOCATION */}
          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                  
                  {/* Fake Map */}
                  <div className="bg-gray-100 rounded-3xl h-[600px] border border-gray-200 overflow-hidden relative flex flex-col items-center justify-center">
                     <div className="absolute inset-0 bg-[#e0e7eb] opacity-50" style={{backgroundImage: 'radial-gradient(circle, #cbd5e1 2px, transparent 2px)', backgroundSize: '30px 30px'}}></div>
                     <div className="relative z-10 w-24 h-32 flex flex-col items-center animate-bounce duration-1000">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-[#0087EB]">
                           <MapPin className="w-8 h-8 text-[#0087EB]" />
                        </div>
                        <div className="w-3 h-10 bg-gradient-to-t from-transparent to-[#0087EB]/20 mt-1"></div>
                        <div className="w-8 h-2 bg-black/10 rounded-[100%] blur-[2px] mt-1"></div>
                     </div>
                     <p className="relative z-10 mt-6 font-bold text-gray-500 bg-white/80 px-6 py-2 rounded-full shadow-sm backdrop-blur-sm">Click map to adjust pin</p>
                  </div>

                  {/* Form */}
                  <form onSubmit={form3.handleSubmit(submitStep3)} className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white space-y-6">
                    <h3 className="font-bold text-xl text-[#111827] mb-6">Property Address</h3>
                    
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Street Address</label>
                       <input {...form3.register('address')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium text-sm outline-none" placeholder="123 Example Blvd" />
                       {form3.formState.errors.address && <p className="text-red-500 text-xs ml-1">{form3.formState.errors.address.message}</p>}
                    </div>
                    
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Locality / Landmark</label>
                       <input {...form3.register('locality')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium text-sm outline-none" placeholder="Near City Center" />
                       {form3.formState.errors.locality && <p className="text-red-500 text-xs ml-1">{form3.formState.errors.locality.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">City</label>
                         <input {...form3.register('city')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium text-sm outline-none" placeholder="Mumbai" />
                         {form3.formState.errors.city && <p className="text-red-500 text-xs ml-1">{form3.formState.errors.city.message}</p>}
                       </div>
                       <div className="space-y-2">
                         <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">State</label>
                         <input {...form3.register('state')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium text-sm outline-none" placeholder="Maharashtra" />
                         {form3.formState.errors.state && <p className="text-red-500 text-xs ml-1">{form3.formState.errors.state.message}</p>}
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Pincode / Zip</label>
                       <input {...form3.register('pincode')} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium text-sm outline-none" placeholder="400001" />
                       {form3.formState.errors.pincode && <p className="text-red-500 text-xs ml-1">{form3.formState.errors.pincode.message}</p>}
                    </div>

                    <div className="mt-8 bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex gap-4">
                       <div className="w-8 h-8 rounded-full bg-blue-100 text-[#0087EB] flex items-center justify-center shrink-0 mt-1">
                          <Sparkles className="w-4 h-4" />
                       </div>
                       <div>
                          <p className="text-sm font-bold text-blue-900 mb-1">Livability Score Insight</p>
                          <p className="text-xs text-blue-800 leading-relaxed font-medium">PropNest's AI will calculate proximity to transit, parks, and schools combining an exclusive desirability and pricing potential score (0-10) automatically once pinned.</p>
                       </div>
                    </div>

                    <div className="pt-8 flex items-center justify-between">
                      <button type="button" onClick={() => setStep(2)} className="font-bold text-gray-500 hover:text-gray-900 transition-colors px-4 py-3">Back</button>
                      <button type="submit" className="bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white px-10 py-4 rounded-full font-bold shadow-xl shadow-[#0087EB]/20 hover:opacity-90 active:scale-95 transition-all">Next Step</button>
                    </div>

                  </form>
               </div>
            </div>
          )}

          {/* STEP 4 - REVIEW & AI PRICING */}
          {step === 4 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              <div className="xl:col-span-7 space-y-8">
                <form id="step4" onSubmit={form4.handleSubmit(submitStep4)} className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-white">
                  <h2 className="text-2xl font-extrabold tracking-tight mb-8">Property Narrative</h2>
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                       <label className="text-sm font-bold text-[#111827] ml-1">Detailed Description</label>
                       <span className={`text-[10px] font-bold uppercase tracking-wider ${descLength > 1000 ? 'text-red-500' : 'text-gray-400'}`}>{descLength}/1000</span>
                    </div>
                    <textarea 
                       {...form4.register('description')} 
                       onChange={(e) => {
                          form4.register('description').onChange(e);
                          setDescLength(e.target.value.length);
                       }}
                       className="w-full h-48 bg-gray-50 border border-gray-100 rounded-2xl p-6 text-[#111827] placeholder:text-gray-400 focus:ring-2 focus:ring-[#0087EB]/20 transition-all font-medium resize-none outline-none" 
                       placeholder="Describe the architectural soul of this property. Mention the lighting, materials, and the lifestyle it offers..."
                    ></textarea>
                    {form4.formState.errors.description && <p className="text-red-500 text-xs ml-1">{form4.formState.errors.description.message}</p>}
                  </div>

                  <div className="mt-10">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4 ml-1">Select Amenities</h3>
                    <div className="flex flex-wrap gap-2.5">
                       {AMENITIES_LIST.map(amenity => (
                         <button 
                           key={amenity}
                           type="button" 
                           onClick={() => setSelectedAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity])}
                           className={`px-5 py-2.5 rounded-full font-bold text-sm transition-all active:scale-95 ${
                             selectedAmenities.includes(amenity) 
                              ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 ring-1 ring-[#0087EB]' 
                              : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                           }`}
                         >
                           {amenity}
                         </button>
                       ))}
                    </div>
                  </div>
                </form>

                <div className="flex flex-col sm:flex-row gap-4">
                   <button type="button" onClick={() => setStep(3)} className="py-5 px-8 font-bold text-gray-500 hover:text-gray-900 border border-gray-200 bg-white rounded-full transition-colors active:scale-95">Back</button>
                   <button form="step4" type="submit" className="flex-1 py-5 bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white rounded-full font-extrabold shadow-xl shadow-[#0087EB]/30 hover:opacity-90 transition-all active:scale-95 text-lg flex items-center justify-center gap-2">
                      Submit for Approval <ArrowRight className="w-5 h-5"/>
                   </button>
                </div>
              </div>

              {/* AI Pricing Module */}
              <div className="xl:col-span-5 bg-white/90 backdrop-blur-xl p-8 border border-[#0087EB]/20 shadow-[0_20px_40px_rgba(0,135,235,0.06)] rounded-3xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-[#0087EB]/5 rounded-bl-[100px] -z-10"></div>
                 
                 <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-xl bg-[#0087EB]/10 flex items-center justify-center border border-[#0087EB]/20">
                         <Sparkles className="w-6 h-6 text-[#0087EB]" />
                       </div>
                       <div>
                         <h2 className="text-xl font-extrabold tracking-tight text-[#111827]">AI Pricing Engine</h2>
                         <p className="text-[10px] text-[#0087EB] font-bold uppercase tracking-widest mt-0.5">Real-time Market Pulse</p>
                       </div>
                    </div>
                 </div>

                 {showAiResult ? (
                   <div className="animate-in fade-in zoom-in-95 duration-500">
                     <div className="bg-gray-50 rounded-2xl p-6 mb-6 text-center border border-gray-100">
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Suggested Range</p>
                        <h3 className="text-3xl font-extrabold tracking-tight text-[#0087EB]">₹85L – ₹1.05 Cr</h3>
                     </div>

                     <div className="space-y-3">
                        <div className="p-4 rounded-2xl border border-gray-200 flex items-center justify-between bg-white shadow-sm">
                           <div className="flex items-center gap-3">
                             <div className="w-2.5 h-2.5 rounded-full bg-gray-400 shadow-sm"></div>
                             <div>
                               <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Conservative</p>
                               <p className="font-extrabold text-lg tracking-tight">₹85L</p>
                             </div>
                           </div>
                           <span className="text-[10px] bg-gray-100 text-gray-500 px-3 py-1 rounded-md font-bold uppercase tracking-wider">Fair Deal</span>
                        </div>

                        <div className="p-5 rounded-2xl border-2 border-[#0087EB]/40 flex items-center justify-between bg-[#0087EB]/5 relative shadow-sm">
                           <div className="absolute -top-2 left-6 bg-[#0087EB] text-white text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-widest shadow-sm">Recommended</div>
                           <div className="flexItems-center gap-3 flex">
                             <div className="w-2.5 h-2.5 rounded-full bg-[#0087EB] shadow-[0_0_8px_rgba(0,135,235,0.6)] mt-2"></div>
                             <div>
                               <p className="text-[10px] font-bold text-[#0087EB] uppercase tracking-widest">Market Rate</p>
                               <p className="font-extrabold text-2xl tracking-tight">₹94L</p>
                             </div>
                           </div>
                           <button onClick={prefillPrice} className="bg-[#0087EB] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-lg shadow-[#0087EB]/20 hover:scale-105 transition-transform active:scale-95">Use Rate</button>
                        </div>

                        <div className="p-4 rounded-2xl border border-gray-200 flex items-center justify-between bg-white shadow-sm">
                           <div className="flex items-center gap-3">
                             <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm"></div>
                             <div>
                               <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Premium</p>
                               <p className="font-extrabold text-lg tracking-tight">₹1.05 Cr</p>
                             </div>
                           </div>
                           <span className="text-[10px] bg-amber-50 border border-amber-100 text-amber-600 px-3 py-1 rounded-md font-bold uppercase tracking-wider">Long-Term</span>
                        </div>
                     </div>
                   </div>
                 ) : (
                   <div className="bg-gray-50 rounded-2xl p-8 text-center border border-gray-100 flex flex-col items-center justify-center min-h-[300px]">
                      {isAnalyzing ? (
                        <>
                          <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-[#0087EB] animate-spin mb-4"></div>
                          <p className="text-[#0087EB] font-bold">Scanning local markets...</p>
                          <p className="text-xs text-gray-400 mt-1">Cross-referencing 500+ recent sales</p>
                        </>
                      ) : (
                        <>
                          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                            <TrendingUp className="w-8 h-8 text-gray-400" />
                          </div>
                          <h3 className="font-bold text-lg text-[#111827] mb-2">Unsure how to price?</h3>
                          <p className="text-sm text-gray-500 mb-6 px-4">Our AI analyzes regional metrics and your filled dimensions instantly pinpointing the exact optimal listing spectrum.</p>
                          <button type="button" onClick={handleAnalyzePricing} className="bg-[#111827] text-white px-8 py-3 rounded-full font-bold shadow-md hover:bg-gray-800 transition-colors active:scale-95">Generate Analysis</button>
                        </>
                      )}
                   </div>
                 )}
              </div>

            </div>
          )}

          {/* STEP 5 - SUCCESS */}
          {step === 5 && (
            <div className="w-full bg-white/90 backdrop-blur-2xl rounded-3xl p-10 md:p-16 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-white text-center animate-in zoom-in-95 duration-500 relative overflow-hidden mt-6 max-w-4xl mx-auto">
              <div className="absolute -top-20 -left-20 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-emerald-50 mb-10 border-[6px] border-white shadow-[0_0_40px_rgba(16,185,129,0.2)]">
                <CheckCircle className="w-14 h-14 text-emerald-500" />
              </div>
              
              <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827] tracking-tight leading-tight mb-4">
                Listing Submitted for Review!
              </h1>
              <p className="text-lg md:text-xl text-gray-500 leading-relaxed mb-12 max-w-xl mx-auto font-medium">
                Our admin team will approve the property details within 24 hours. You'll receive an SMS/email notification once it's live on PropNest.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
                <Link 
                  href="/builder/listings"
                  className="flex-1 inline-flex items-center justify-center bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white font-bold py-4 px-8 rounded-full shadow-xl shadow-[#0087EB]/30 hover:scale-105 active:scale-95 transition-all text-lg"
                >
                  Go to My Listings
                </Link>
                <Link 
                  href="/builder/dashboard"
                  className="flex-1 inline-flex items-center justify-center bg-white border border-gray-200 text-gray-700 font-bold py-4 px-8 rounded-full hover:bg-gray-50 active:scale-95 transition-all text-lg"
                >
                  Dashboard
                </Link>
              </div>

              <div className="mt-16 pt-8 border-t border-gray-100 flex justify-center gap-8 md:gap-12 opacity-60">
                <div className="flex flex-col items-center gap-2">
                   <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-gray-600"/></div>
                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Secure Submission</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                   <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><Sparkles className="w-4 h-4 text-gray-600"/></div>
                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">AI Pricing Applied</span>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>
    </div>
    </ProtectedRoute>
  );
}
