'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { User, Mail, Phone, Lock, Eye, ArrowRight, Check, X, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

const step1Schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\d{10}$/, 'Please enter a valid 10-digit number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type Step1Data = z.infer<typeof step1Schema>;

export default function BuyerRegistrationPage() {
  const router = useRouter();
  
  // States
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [showOTP, setShowOTP] = useState(false);
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [showPassword, setShowPassword] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 2 States
  const [intent, setIntent] = useState<'Buy' | 'Rent' | 'Both'>('Buy');
  const [propertyTypes, setPropertyTypes] = useState<string[]>([]);
  const [budget, setBudget] = useState(12000000);
  const [cities, setCities] = useState<string[]>(['Pune', 'Mumbai']);
  const [cityInput, setCityInput] = useState('');

  const { register, handleSubmit, formState: { errors }, getValues } = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    mode: 'onChange'
  });

  // Timer Effect for OTP
  useEffect(() => {
    let int: NodeJS.Timeout;
    if (showOTP && timer > 0) {
      int = setInterval(() => setTimer(t => t - 1), 1000);
    }
    return () => clearInterval(int);
  }, [showOTP, timer]);

  const onStep1Submit = (data: Step1Data) => {
    setShowOTP(true);
    setTimer(30);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otpValues];
    newOtp[index] = value;
    setOtpValues(newOtp);

    // Auto-focus next
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const verifyOTP = () => {
    const code = otpValues.join('');
    if (code.length === 6) {
      toast.success('OTP Verified successfully!');
      setShowOTP(false);
      setCurrentStep(2);
    } else {
      toast.error('Please enter complete 6-digit OTP');
    }
  };

  const togglePropertyType = (type: string) => {
    setPropertyTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleCityKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const newCity = cityInput.trim();
      if (newCity && !cities.includes(newCity)) {
        setCities([...cities, newCity]);
        setCityInput('');
      }
    }
  };

  const removeCity = (cityToRemove: string) => {
    setCities(cities.filter(c => c !== cityToRemove));
  };

  const formatBudget = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(0)}L`;
    return `₹${val}`;
  };

  const finishRegistration = () => {
    const data = getValues(); // Step 1 data
    const newUser = {
      id: 'buyer_' + Math.random().toString(36).substr(2, 9),
      name: data.name,
      email: data.email,
      role: 'buyer' as const,
      phone: data.phone,
      savedProperties: [],
    };
    
    useAuthStore.setState({ user: newUser, isAuthenticated: true });
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('propnest_user', JSON.stringify(newUser));
    }
    
    // Show step 3 (Success)
    setCurrentStep(3);
    toast.success('Welcome to PropNest! Account setup complete.');
  };

  const renderStepIndicator = () => {
    if (currentStep === 3) return null; // Hide on success
    return (
      <div className="flex items-center justify-center gap-4 mb-10">
        <div className="flex items-center gap-2">
          {currentStep > 1 ? (
            <div className="w-8 h-8 rounded-full bg-[#10B981] flex items-center justify-center text-white shadow-sm">
              <Check className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#0087EB] flex items-center justify-center text-white shadow-sm ring-4 ring-[#0087EB]/20">
              <span className="text-sm font-bold">1</span>
            </div>
          )}
          <span className={`text-xs font-semibold uppercase tracking-wider ${currentStep > 1 ? 'text-gray-500' : 'text-[#0087EB]'}`}>Account</span>
        </div>
        
        <div className="w-12 h-[2px] bg-gray-200"></div>
        
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${currentStep === 2 ? 'bg-[#0087EB] text-white ring-4 ring-[#0087EB]/20' : 'bg-gray-100 text-gray-400'}`}>
            2
          </div>
          <span className={`text-xs font-semibold uppercase tracking-wider ${currentStep === 2 ? 'text-[#0087EB]' : 'text-gray-400'}`}>Preferences</span>
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] pt-24 pb-12 px-4 flex items-center justify-center font-['Plus_Jakarta_Sans']">
      
      {currentStep !== 3 && (
        <div className="bg-white/80 backdrop-blur-2xl w-full max-w-2xl rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.06)] p-8 md:p-12 border border-white/50 animate-in fade-in zoom-in duration-300">
          
          {renderStepIndicator()}
          
          {currentStep === 1 && (
            <>
              <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#111827] mb-3">Create your Buyer Account</h1>
                <p className="text-gray-500 text-lg">Find and negotiate properties directly with verified builders.</p>
              </div>

              <form onSubmit={handleSubmit(onStep1Submit)} className="space-y-6">
                
                {/* Name */}
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all"
                    {...register('name')}
                  />
                  {errors.name && <p className="text-xs text-red-500 font-medium mt-1 ml-1">{errors.name.message}</p>}
                </div>

                {/* Email */}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="email" 
                    placeholder="Email Address" 
                    className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all"
                    {...register('email')}
                  />
                  {errors.email && <p className="text-xs text-red-500 font-medium mt-1 ml-1">{errors.email.message}</p>}
                </div>

                {/* Phone */}
                <div>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="tel" 
                      placeholder="Phone Number (10 digits)" 
                      className={`w-full pl-12 pr-4 py-3.5 bg-white border rounded-2xl focus:ring-2 transition-all ${errors.phone ? 'border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:ring-[#0087EB]/20 focus:border-[#0087EB]'}`}
                      {...register('phone')}
                    />
                  </div>
                  <div className="flex justify-between px-1 mt-1">
                    <p className="text-[11px] text-gray-500">Enter your 10-digit Indian mobile number</p>
                    {errors.phone && <p className="text-[11px] text-red-500 font-medium">Please enter a valid 10-digit number</p>}
                  </div>
                </div>

                {/* Passwords */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="Password" 
                      className="w-full pl-12 pr-12 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all"
                      {...register('password')}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <Eye className="w-5 h-5" />
                    </button>
                    {errors.password && <p className="text-xs text-red-500 font-medium mt-1 ml-1 break-words">{errors.password.message}</p>}
                  </div>
                  <div className="relative">
                    <input 
                      type="password" 
                      placeholder="Confirm Password" 
                      className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] transition-all"
                      {...register('confirmPassword')}
                    />
                    {errors.confirmPassword && <p className="text-xs text-red-500 font-medium mt-1 ml-1">{errors.confirmPassword.message}</p>}
                  </div>
                </div>

                {/* OTP Section (Inline) */}
                {showOTP && (
                  <div className="bg-[#F1F3FF] p-6 rounded-2xl mt-6 animate-in slide-in-from-top-4 duration-300">
                    <p className="text-sm font-semibold text-[#0087EB] text-center mb-4">We've sent a 6-digit OTP to +91 XXXXXX{getValues('phone')?.slice(-4)}</p>
                    <div className="flex justify-center gap-2 mb-6">
                      {otpValues.map((v, i) => (
                        <input
                          key={i}
                          ref={el => { otpRefs.current[i] = el; }}
                          type="text"
                          maxLength={1}
                          value={v}
                          onChange={e => handleOtpChange(i, e.target.value)}
                          onKeyDown={e => handleOtpKeyDown(i, e)}
                          className="w-10 h-12 md:w-12 md:h-14 text-center border border-gray-200 rounded-xl bg-white focus:border-[#0087EB] focus:ring-2 focus:ring-[#0087EB]/20 text-lg sm:text-xl font-bold"
                        />
                      ))}
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      <button 
                        type="button" 
                        onClick={verifyOTP}
                        className="px-8 py-3 bg-[#0087EB] text-white text-sm font-bold rounded-full hover:bg-[#0073C7] shadow-lg shadow-[#0087EB]/20 active:scale-95 transition-all"
                      >
                        Verify OTP
                      </button>
                      <button 
                        type="button" 
                        disabled={timer > 0}
                        className={`text-xs font-bold ${timer > 0 ? 'text-gray-400' : 'text-[#0087EB] hover:underline'}`}
                      >
                        Resend OTP {timer > 0 ? `in ${timer}s` : ''}
                      </button>
                    </div>
                  </div>
                )}

                {/* Submit Action */}
                {!showOTP && (
                  <div className="pt-4">
                    <button 
                      type="submit"
                      className="w-full py-4 rounded-full bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white font-bold text-lg shadow-xl shadow-[#0087EB]/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      Continue <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </form>
            </>
          )}

          {currentStep === 2 && (
            <div className="animate-in slide-in-from-right-8 duration-300">
              <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#111827] mb-3">Tell us what you're looking for</h1>
                <p className="text-gray-500 text-lg">We'll personalize your property search based on these.</p>
              </div>

              <div className="space-y-10">
                {/* Intent Toggle */}
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">I'm looking to:</label>
                  <div className="flex p-1 bg-gray-100 rounded-full w-full sm:w-max">
                    {['Buy', 'Rent', 'Both'].map(val => (
                      <button 
                        key={val}
                        onClick={() => setIntent(val as any)}
                        className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all ${intent === val ? 'bg-[#0087EB] text-white shadow-md' : 'text-gray-500 hover:bg-gray-200/50'}`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Property Types */}
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Property Types:</label>
                  <div className="flex flex-wrap gap-3">
                    {['Flat', 'Villa', 'Bungalow', 'Penthouse', 'Studio', 'Plot'].map(type => (
                      <button 
                        key={type}
                        onClick={() => togglePropertyType(type)}
                        className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all ${propertyTypes.includes(type) ? 'bg-[#0087EB] text-white shadow-md' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget Slider */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">My Budget Up To:</label>
                    <div className="bg-[#0087EB]/10 px-4 py-1.5 rounded-full">
                      <span className="text-sm font-bold text-[#0087EB] tracking-tight">{formatBudget(budget)}</span>
                    </div>
                  </div>
                  <div className="pt-2 pb-2">
                    <input 
                      type="range"
                      min="500000"
                      max="100000000"
                      step="500000"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0087EB]"
                    />
                    <div className="flex justify-between mt-3">
                      <span className="text-xs font-bold text-gray-400">₹0</span>
                      <span className="text-xs font-bold text-gray-400">₹10 Crore</span>
                    </div>
                  </div>
                </div>

                {/* Preferred Cities */}
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Preferred Cities:</label>
                  <div className="flex flex-wrap items-center gap-2 p-3 bg-white border border-gray-200 rounded-2xl min-h-[56px] focus-within:ring-2 focus-within:ring-[#0087EB]/20 focus-within:border-[#0087EB] transition-all cursor-text" onClick={() => document.getElementById('city-input')?.focus()}>
                    {cities.map(city => (
                      <div key={city} className="flex items-center gap-1.5 bg-[#F1F3FF] px-3 py-1.5 rounded-full">
                        <span className="text-sm font-semibold text-[#111827]">{city}</span>
                        <button onClick={(e) => { e.stopPropagation(); removeCity(city); }} className="text-gray-400 hover:text-red-500">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <input 
                      id="city-input"
                      type="text"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      onKeyDown={handleCityKeyDown}
                      placeholder="Add a city + Enter"
                      className="flex-grow bg-transparent border-none focus:ring-0 text-sm font-medium p-1 w-24 outline-none placeholder:text-gray-400"
                    />
                  </div>
                </div>

                {/* Final Actions */}
                <div className="pt-8 flex flex-col items-center gap-4">
                  <button 
                    onClick={finishRegistration}
                    className="w-full py-4 rounded-full bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white font-bold text-lg shadow-xl shadow-[#0087EB]/30 hover:opacity-90 transition-all flex items-center justify-center gap-2 group"
                  >
                    Create My Account <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={finishRegistration}
                    className="text-sm font-bold text-gray-500 hover:text-[#0087EB] transition-colors hover:underline underline-offset-4"
                  >
                    Skip preferences for now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUCCESS SCREEN (Step 3) */}
      {currentStep === 3 && (
        <div className="relative w-full max-w-lg mb-20 animate-in zoom-in-95 duration-500">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#0087EB]/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-amber-200/40 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative bg-white/90 backdrop-blur-2xl rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] p-10 md:p-14 text-center border border-white/50">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-50 mb-8 ring-8 ring-emerald-50/50">
              <CheckCircle className="w-12 h-12 text-emerald-500" />
            </div>
            
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight leading-tight mb-4">
              Welcome to PropNest!
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-10 max-w-sm mx-auto">
              Your account is ready. Start finding your perfect property instantly.
            </p>
            
            <button 
              onClick={() => router.push('/search')}
              className="inline-flex items-center justify-center w-full bg-gradient-to-r from-[#0087EB] to-[#0073C7] text-white font-bold py-4 px-10 rounded-full shadow-xl shadow-[#0087EB]/30 hover:opacity-90 transition-all active:scale-95 mb-6 text-lg"
            >
              Browse Properties
              <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            
            <button 
              onClick={() => router.push('/')}
              className="inline-block text-[#0087EB] font-bold hover:text-[#0073C7] transition-colors"
            >
              Go to Home Page
            </button>
          </div>
          
          {/* Decorative image hook */}
          <div className="mt-8 overflow-hidden rounded-2xl opacity-50 grayscale hover:grayscale-0 transition-all duration-700 h-32 relative border border-white/40 shadow-sm">
            <Image 
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200" 
              alt="Architecture" 
              fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" 
              className="object-cover" 
            />
          </div>
        </div>
      )}
    </main>
  );
}
