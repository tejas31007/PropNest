'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Check, ArrowRight, Eye, UploadCloud, FileText, Building, Building2, Camera, Link as LinkIcon, ShieldCheck, FileCheck } from 'lucide-react';

const CITIES = ['Mumbai', 'Bangalore', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai'];
const STATES = ['Maharashtra', 'Karnataka', 'Delhi', 'Telangana', 'Tamil Nadu'];

const step1Schema = z.object({
  name: z.string().min(2, 'Required'),
  companyName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().regex(/^\d{10}$/, 'Exactly 10 digits required'),
  password: z.string().min(8, 'Min 8 chars'),
  confirmPassword: z.string(),
  city: z.string().min(1, 'Select a city'),
  state: z.string().min(1, 'Select a state'),
  gst: z.string().optional(),
  yearsInBusiness: z.string().min(1, 'Required')
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords must match",
  path: ["confirmPassword"],
});

type Step1Data = z.infer<typeof step1Schema>;

// Custom file schema definition avoiding native Filelist complexities in SSR mode
const fileValidation = (maxSizeMB: number, allowedTypes: string[]) => 
  z.any()
   .refine((files) => files && files.length > 0, "File is required")
   .refine((files) => files?.[0]?.size <= maxSizeMB * 1024 * 1024, `Max size ${maxSizeMB}MB`)
   .refine((files) => allowedTypes.includes(files?.[0]?.type), "Invalid file format");

const step2Schema = z.object({
  aadhaar: fileValidation(5, ['image/jpeg', 'image/png', 'application/pdf']),
  license: fileValidation(10, ['image/jpeg', 'image/png', 'application/pdf']),
  incorporation: z.any().optional()
});

type Step2Data = z.infer<typeof step2Schema>;

const step3Schema = z.object({
  about: z.string().max(500, "Max 500 characters").optional(),
  website: z.string().url("Must be a valid URL").optional().or(z.literal(''))
});

type Step3Data = z.infer<typeof step3Schema>;


export default function BuilderRegistrationPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [showPassword, setShowPassword] = useState(false);

  // File Preview States
  const [aadhaarFile, setAadhaarFile] = useState<{name: string, size: number} | null>(null);
  const [licenseFile, setLicenseFile] = useState<{name: string, size: number} | null>(null);
  const [incorpFile, setIncorpFile] = useState<{name: string, size: number} | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [aboutLength, setAboutLength] = useState(0);

  // Forms
  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema), mode: 'onChange' });
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema), mode: 'onChange' });
  const form3 = useForm<Step3Data>({ resolver: zodResolver(step3Schema), mode: 'onChange' });

  const onStep1Submit = (data: Step1Data) => {
    setCurrentStep(2);
  };

  const onStep2Submit = (data: Step2Data) => {
    setCurrentStep(3);
  };

  const onStep3Submit = (data: Step3Data) => {
    // In a real app we'd consolidate data and send. Here we just mock finish.
    setCurrentStep(4);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'aadhaar' | 'license' | 'incorporation') => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const info = { name: file.name, size: file.size };
    if (type === 'aadhaar') setAadhaarFile(info);
    if (type === 'license') setLicenseFile(info);
    if (type === 'incorporation') setIncorpFile(info);
  };

  const handleProfilePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setProfilePhoto(url);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] selection:bg-[#0087EB]/20 pt-[72px] pb-12 font-['Plus_Jakarta_Sans']">
      
      {/* Decorative Blur Orbs */}
      <div className="fixed top-[-10%] right-[-5%] w-[400px] h-[400px] bg-[#0087EB]/20 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="fixed bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-amber-500/20 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <div className="flex flex-col items-center justify-start w-full px-4 pt-12 max-w-[680px] mx-auto">
        
        {/* Progress Navigation (Hide on Success) */}
        {currentStep < 4 && (
          <div className="w-full mb-12 flex items-center justify-between px-2 md:px-8">
            {/* Step 1 */}
            <div className={`flex flex-col items-center gap-2 ${currentStep >= 1 ? '' : 'opacity-40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep > 1 ? 'bg-emerald-500 text-white shadow-lg' : 'bg-[#0087EB] text-white shadow-[0_0_15px_rgba(0,135,235,0.4)]'}`}>
                {currentStep > 1 ? <Check className="w-4 h-4" /> : '1'}
              </div>
              <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-widest ${currentStep >= 1 ? 'text-[#0087EB]' : 'text-gray-500'}`}>Personal Info</span>
            </div>
            
            <div className={`flex-1 h-[2px] mx-2 -mt-5 transition-colors ${currentStep > 1 ? 'bg-[#0087EB]' : 'bg-white/40'}`}></div>
            
            {/* Step 2 */}
            <div className={`flex flex-col items-center gap-2 ${currentStep >= 2 ? '' : 'opacity-40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep > 2 ? 'bg-emerald-500 text-white shadow-lg' : currentStep === 2 ? 'bg-[#0087EB] text-white shadow-[0_0_15px_rgba(0,135,235,0.4)]' : 'bg-white/40 text-gray-500'}`}>
                {currentStep > 2 ? <Check className="w-4 h-4" /> : '2'}
              </div>
              <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-widest ${currentStep >= 2 ? 'text-[#0087EB]' : 'text-gray-500'}`}>Documents</span>
            </div>

            <div className={`flex-1 h-[2px] mx-2 -mt-5 transition-colors ${currentStep > 2 ? 'bg-[#0087EB]' : 'bg-white/40'}`}></div>

            {/* Step 3 */}
            <div className={`flex flex-col items-center gap-2 ${currentStep === 3 ? '' : 'opacity-40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep === 3 ? 'bg-[#0087EB] text-white shadow-[0_0_15px_rgba(0,135,235,0.4)]' : 'bg-white/40 text-gray-500'}`}>
                3
              </div>
              <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-widest ${currentStep === 3 ? 'text-[#0087EB]' : 'text-gray-500'}`}>Profile</span>
            </div>
          </div>
        )}

        {/* STEP 1 */}
        {currentStep === 1 && (
          <div className="w-full bg-white/80 backdrop-blur-2xl rounded-3xl p-8 md:p-12 shadow-[0_20px_40px_rgba(17,24,39,0.06)] border border-white/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] mb-2">Partner with PropNest</h1>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">Join India's most trusted builder network. Let's start with your basic information.</p>
            </div>
            <form onSubmit={form1.handleSubmit(onStep1Submit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Full Name</label>
                  <input type="text" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="John Doe" {...form1.register('name')} />
                  {form1.formState.errors.name && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.name.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Company Name</label>
                  <input type="text" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="Skyline Developers" {...form1.register('companyName')} />
                  {form1.formState.errors.companyName && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.companyName.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Email Address</label>
                  <input type="email" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="hello@company.com" {...form1.register('email')} />
                  {form1.formState.errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Phone Number</label>
                  <input type="tel" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none mb-1" placeholder="9876543210" {...form1.register('phone')} />
                  {form1.formState.errors.phone ? (
                    <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1">{form1.formState.errors.phone.message}</p>
                  ) : (
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider ml-1">Enter 10-digit number</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Password</label>
                  <input type={showPassword ? 'text' : 'password'} className="w-full h-12 pl-4 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="••••••••" {...form1.register('password')} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-9 text-gray-400 hover:text-gray-600">
                    <Eye className="w-4 h-4" />
                  </button>
                  {form1.formState.errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.password.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Confirm Password</label>
                  <input type="password" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="••••••••" {...form1.register('confirmPassword')} />
                  {form1.formState.errors.confirmPassword && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.confirmPassword.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">City</label>
                  <select className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none appearance-none" {...form1.register('city')}>
                    <option value="">Select City</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {form1.formState.errors.city && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.city.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">State</label>
                  <select className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none appearance-none" {...form1.register('state')}>
                    <option value="">Select State</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {form1.formState.errors.state && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.state.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">GST Number (Optional)</label>
                  <input type="text" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="22AAAAA0000A1Z5" {...form1.register('gst')} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Years in Business</label>
                  <input type="number" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none" placeholder="5" {...form1.register('yearsInBusiness')} />
                  {form1.formState.errors.yearsInBusiness && <p className="text-red-500 text-xs mt-1 ml-1">{form1.formState.errors.yearsInBusiness.message}</p>}
                </div>
              </div>

              <div className="pt-8">
                <button type="submit" className="w-full h-14 bg-gradient-to-r from-[#0087EB] to-[#0073C7] rounded-full text-white font-bold text-lg shadow-xl shadow-[#0087EB]/30 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                  Next Step <ArrowRight className="w-5 h-5" />
                </button>
                <p className="text-center text-sm font-medium text-gray-500 mt-6">
                  Already have an account? <button type="button" onClick={() => router.push('/login')} className="text-[#0087EB] font-bold hover:underline">Sign In</button>
                </p>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2 */}
        {currentStep === 2 && (
          <div className="w-full bg-white/80 backdrop-blur-2xl rounded-3xl p-8 md:p-12 shadow-[0_20px_40px_rgba(17,24,39,0.06)] border border-white/50 animate-in fade-in slide-in-from-right-8 duration-500">
            <header className="mb-8 text-center md:text-left">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] mb-2">Verify your identity</h1>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">Upload official government-issued identification and business documents securely.</p>
            </header>
            <form onSubmit={form2.handleSubmit(onStep2Submit)} className="space-y-6">
              
              {/* Aadhaar */}
              <div className="space-y-2 relative">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-widest ml-1">Aadhaar Card <span className="text-red-500">*</span></label>
                <div className="relative border-2 border-dashed border-[#0087EB]/50 rounded-2xl p-6 bg-[#0087EB]/5 hover:bg-[#0087EB]/10 transition-colors group text-center cursor-pointer overflow-hidden">
                  <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" accept="image/jpeg, image/png, application/pdf" {...form2.register('aadhaar')} onChange={(e) => { form2.register('aadhaar').onChange(e); handleFileUpload(e, 'aadhaar'); }} />
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-3 shadow-[0_4px_15px_rgba(0,135,235,0.1)] group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-6 h-6 text-[#0087EB]" />
                    </div>
                    {aadhaarFile ? (
                      <>
                        <p className="text-sm font-bold text-[#0087EB] mb-1 line-clamp-1">{aadhaarFile.name}</p>
                        <p className="text-[11px] font-medium text-gray-500">{formatFileSize(aadhaarFile.size)}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-[#0087EB] mb-1">Click to upload front and back</p>
                        <p className="text-[11px] font-medium text-gray-500">JPG, PNG or PDF (Max 5MB)</p>
                      </>
                    )}
                  </div>
                </div>
                {form2.formState.errors.aadhaar && <p className="text-red-500 text-xs mt-1 ml-1">{form2.formState.errors.aadhaar.message as string}</p>}
              </div>

              {/* License/Property */}
              <div className="space-y-2 relative">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-widest ml-1">Builder License / Property Deed <span className="text-red-500">*</span></label>
                <div className="relative border-2 border-dashed border-[#0087EB]/50 rounded-2xl p-6 bg-[#0087EB]/5 hover:bg-[#0087EB]/10 transition-colors group text-center cursor-pointer overflow-hidden">
                  <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" accept="image/jpeg, image/png, application/pdf" {...form2.register('license')} onChange={(e) => { form2.register('license').onChange(e); handleFileUpload(e, 'license'); }} />
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-3 shadow-[0_4px_15px_rgba(0,135,235,0.1)] group-hover:scale-110 transition-transform">
                      <FileText className="w-5 h-5 text-[#0087EB]" />
                    </div>
                    {licenseFile ? (
                      <>
                        <p className="text-sm font-bold text-[#0087EB] mb-1 line-clamp-1">{licenseFile.name}</p>
                        <p className="text-[11px] font-medium text-gray-500">{formatFileSize(licenseFile.size)}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-[#0087EB] mb-1">Upload verified registration/deeds</p>
                        <p className="text-[11px] font-medium text-gray-500">Max 10MB file size</p>
                      </>
                    )}
                  </div>
                </div>
                {form2.formState.errors.license && <p className="text-red-500 text-xs mt-1 ml-1">{form2.formState.errors.license.message as string}</p>}
              </div>

              {/* Incorporation (Optional) */}
              <div className="space-y-2 relative">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-widest ml-1">Company Registration</label>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Optional</span>
                </div>
                <div className="relative border-2 border-dashed border-gray-300 rounded-2xl p-6 bg-gray-50 hover:bg-gray-100 transition-colors group text-center cursor-pointer overflow-hidden">
                  <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" accept="image/jpeg, image/png, application/pdf" {...form2.register('incorporation')} onChange={(e) => { form2.register('incorporation').onChange(e); handleFileUpload(e, 'incorporation'); }} />
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
                      <Building2 className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    </div>
                    {incorpFile ? (
                      <>
                        <p className="text-sm font-bold text-gray-700 mb-1 line-clamp-1">{incorpFile.name}</p>
                        <p className="text-[11px] font-medium text-gray-500">{formatFileSize(incorpFile.size)}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-gray-600 mb-1">Upload GST or Incorporation certificate</p>
                        <p className="text-[11px] font-medium text-gray-400">PDF, JPG (Max 5MB)</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-8 flex items-center gap-4">
                <button type="button" onClick={() => setCurrentStep(1)} className="px-8 py-3.5 rounded-full bg-white border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-all active:scale-95">
                  Back
                </button>
                <button type="submit" className="flex-1 py-3.5 bg-gradient-to-r from-[#0087EB] to-[#0073C7] rounded-full text-white font-bold text-sm shadow-xl shadow-[#0087EB]/30 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                  Next Step <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3 */}
        {currentStep === 3 && (
          <div className="w-full bg-white/80 backdrop-blur-2xl rounded-3xl p-8 md:p-12 shadow-[0_20px_40px_rgba(17,24,39,0.06)] border border-white/50 animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="text-center mb-10">
              <h1 className="text-4xl font-extrabold text-[#111827] tracking-tight mb-2">Complete your profile</h1>
              <p className="text-gray-600 text-lg">Finalize your builder presence on the platform.</p>
            </div>
            <form onSubmit={form3.handleSubmit(onStep3Submit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
                {/* Profile Photo */}
                <div className="flex flex-col items-center">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Profile Photo</label>
                  <div className="relative group">
                    <div className={`w-32 h-32 rounded-full border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer transition-colors ${profilePhoto ? 'border-[#0087EB]' : 'border-gray-300 hover:border-[#0087EB] bg-gray-50'}`}>
                      {profilePhoto ? (
                        <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-8 h-8 text-gray-400 group-hover:text-[#0087EB] transition-colors" />
                      )}
                    </div>
                    <label className="absolute bottom-1 right-1 bg-[#0087EB] hover:bg-[#0073C7] text-white p-2.5 rounded-full shadow-lg cursor-pointer transform hover:scale-110 transition-transform z-20">
                      <input type="file" className="hidden" accept="image/*" onChange={handleProfilePhoto} />
                      <UploadCloud className="w-4 h-4" />
                    </label>
                  </div>
                </div>

                {/* Company Logo mock */}
                <div className="flex flex-col items-center">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Company Logo</label>
                  <label className="w-32 h-32 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 hover:border-[#0087EB] flex flex-col items-center justify-center cursor-pointer transition-colors group p-4 text-center">
                    <input type="file" className="hidden" accept="image/*" />
                    <Building className="w-8 h-8 text-gray-400 group-hover:text-[#0087EB] mb-2 transition-colors" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Upload PNG/SVG</span>
                  </label>
                </div>
              </div>

              {/* Text Area */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-widest ml-1">About Your Company</label>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${aboutLength > 500 ? 'text-red-500' : 'text-gray-400'}`}>{aboutLength} / 500 Characters</span>
                </div>
                <div className="relative">
                  <textarea 
                    className="w-full h-32 bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none resize-none placeholder:text-gray-400" 
                    placeholder="Tell prospective buyers about your craftsmanship, history, and values..."
                    {...form3.register('about')}
                    onChange={(e) => {
                      form3.register('about').onChange(e);
                      setAboutLength(e.target.value.length);
                    }}
                  />
                </div>
                {form3.formState.errors.about && <p className="text-red-500 text-xs ml-1">{form3.formState.errors.about.message}</p>}
              </div>

              {/* Website */}
              <div className="space-y-2">
                <div className="flex items-end">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-widest ml-1">Website URL</label>
                  <span className="text-[10px] text-gray-400 italic ml-2">Optional</span>
                </div>
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="url" 
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all text-sm outline-none placeholder:text-gray-400" 
                    placeholder="https://yourcompany.com"
                    {...form3.register('website')}
                  />
                  {form3.formState.errors.website && <p className="text-red-500 text-xs mt-1 ml-1">{form3.formState.errors.website.message}</p>}
                </div>
              </div>

              {/* Submit */}
              <div className="pt-6">
                <button type="submit" className="w-full bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white font-bold py-4 rounded-full shadow-xl shadow-[#0087EB]/30 hover:opacity-90 active:scale-[0.98] transition-all text-lg">
                  Submit Application
                </button>
                <p className="text-center text-xs text-gray-500 mt-6 leading-relaxed max-w-sm mx-auto font-medium">
                  By submitting, you agree to our <a href="#" className="text-[#0087EB] font-bold hover:underline">Builder Code of Conduct</a> and understand that our team will verify these details within 48 business hours.
                </p>
              </div>
            </form>
          </div>
        )}

        {/* STEP 4 (Success / Submission) */}
        {currentStep === 4 && (
          <div className="w-full bg-white/90 backdrop-blur-2xl rounded-3xl p-10 md:p-14 shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-white/50 text-center animate-in zoom-in-95 duration-500 relative overflow-hidden mt-10">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-50 mb-8 border-4 border-white shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              <ShieldCheck className="w-12 h-12 text-emerald-500" />
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#111827] tracking-tight leading-tight mb-4">
              Application Submitted!
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-10 max-w-sm mx-auto">
              Our admin team will review your documents within 24 hours. You'll receive an SMS and email notification once approved.
            </p>
            <button 
              onClick={() => router.push('/login')}
              className="inline-flex items-center justify-center bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white font-bold py-4 px-10 rounded-full shadow-xl shadow-[#0087EB]/30 hover:opacity-90 active:scale-95 transition-all text-lg"
            >
              Go to Login <ArrowRight className="ml-2 w-5 h-5" />
            </button>

            <div className="mt-12 pt-8 border-t border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">While you wait, explore our resources</p>
              <div className="flex justify-center gap-6">
                <button className="flex items-center gap-2 text-sm font-bold text-[#0087EB] hover:text-[#0073C7] transition-colors"><FileCheck className="w-4 h-4" /> Builder Guide</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
