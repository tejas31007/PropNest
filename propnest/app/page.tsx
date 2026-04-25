'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, Star, Bed, Square, Upload, ShieldCheck, MessageSquare, UserX, MapPin, View, Lock, Search } from 'lucide-react';
import { PropertyCard } from '@/components/shared/PropertyCard';
import { Footer } from '@/components/shared/Footer';
import { mockProperties } from '@/lib/mock-data';

export default function HomePage() {
  const router = useRouter();
  const [searchParams, setSearchParams] = useState({
    type: '',
    city: '',
    priceType: 'buy'
  });

  const featuredProperties = mockProperties.slice(0, 4);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (searchParams.type) query.append('type', searchParams.type);
    if (searchParams.city) query.append('city', searchParams.city);
    query.append('priceType', searchParams.priceType);
    
    router.push(`/search?${query.toString()}`);
  };

  return (
    <div suppressHydrationWarning>
      <main className="min-h-screen">
        {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0087EB]/10 text-[#0087EB] font-semibold text-xs tracking-wider uppercase">
            India's First Broker-Free Platform
          </span>
          <h1 className="text-5xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight text-[#111827]">
            Find Your Perfect Property — <span className="text-[#0087EB]">Zero Brokers.</span>
          </h1>
          <p className="text-lg lg:text-xl text-[#6B7280] max-w-lg leading-relaxed">
            Connect directly with verified builders and owners. No middlemen, no commission, no hassle.
          </p>

          {/* Search Box Form */}
          <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-white/50 max-w-xl">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              {/* Buy / Rent Toggle */}
              <div className="flex border border-[#E5E7EB] rounded-xl overflow-hidden shrink-0">
                <button 
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setSearchParams({ ...searchParams, priceType: 'buy' })}
                  className={`px-4 py-2 text-sm font-semibold transition-colors ${searchParams.priceType === 'buy' ? 'bg-[#0087EB] text-white' : 'bg-white text-[#6B7280] hover:bg-gray-50'}`}
                >
                  Buy
                </button>
                <button 
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setSearchParams({ ...searchParams, priceType: 'rent' })}
                  className={`px-4 py-2 text-sm font-semibold transition-colors ${searchParams.priceType === 'rent' ? 'bg-[#0087EB] text-white' : 'bg-white text-[#6B7280] hover:bg-gray-50'}`}
                >
                  Rent
                </button>
              </div>

              {/* City Input */}
              <div className="relative flex-grow">
                <input 
                  type="text" 
                  suppressHydrationWarning
                  placeholder="Enter City..." 
                  className="w-full h-full min-h-[42px] px-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] outline-none text-sm text-[#111827] placeholder-[#6B7280]"
                  value={searchParams.city}
                  onChange={(e) => setSearchParams({ ...searchParams, city: e.target.value })}
                />
              </div>

              {/* Property Type */}
              <select 
                suppressHydrationWarning
                className="h-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] outline-none text-sm text-[#111827] bg-white shrink-0 cursor-pointer"
                value={searchParams.type}
                onChange={(e) => setSearchParams({ ...searchParams, type: e.target.value })}
              >
                <option value="">All Types</option>
                <option value="Flat">Flat</option>
                <option value="Villa">Villa</option>
                <option value="Bungalow">Bungalow</option>
                <option value="Plot">Plot</option>
                <option value="Agricultural Land">Agricultural Land</option>
              </select>

              <button type="submit" suppressHydrationWarning className="bg-[#0087EB] hover:bg-[#0073C7] text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-md flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 mx-auto" />
              </button>
            </form>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/search" className="bg-[#0087EB] hover:bg-[#0073C7] text-white px-8 py-3.5 rounded-full font-bold text-base transition-all shadow-lg flex items-center gap-2">
              Browse Properties <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/builder/registration" className="bg-white/80 backdrop-blur-md text-[#111827] px-8 py-3.5 rounded-full font-bold text-base hover:bg-white transition-all shadow-md border border-white/50">
              List Your Property
            </Link>
          </div>
          
          <div className="flex flex-wrap gap-6 pt-2 text-[#6B7280] font-medium text-sm">
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#0087EB]"></span> 1,200+ Properties</div>
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#0087EB]"></span> 340+ Verified Builders</div>
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#0087EB]"></span> ₹0 Broker Fee</div>
          </div>
        </div>

        {/* Hero Floating Card Side */}
        <div className="relative group hidden lg:block">
          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-2xl">
            <Image 
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80"
              alt="Luxury modern minimalist villa"
              fill sizes="100vw"
              className="object-cover"
              priority
            />
            {/* Floating Glass Card */}
            <div className="absolute bottom-6 left-6 right-6 bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-2xl border border-white/50">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-[#111827]">Sunrise Villa, Pune</h3>
                  <p className="text-[#0087EB] font-bold text-lg">₹1.2 Cr</p>
                </div>
                <div className="bg-[#10B981]/10 text-[#10B981] px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#10B981]" />
                  9.2/10 Score
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#111827]/10 pt-4">
                <span className="bg-[#0087EB]/10 text-[#0087EB] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tight">Verified Builder</span>
                <div className="flex gap-4 text-xs text-[#6B7280] font-medium">
                  <span className="flex items-center gap-1"><Bed className="w-4 h-4" /> 3 BHK</span>
                  <span className="flex items-center gap-1"><Square className="w-4 h-4" /> 2,400 sqft</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-white/60 backdrop-blur-lg py-12 shadow-sm border-y border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-[#111827]">1,240+</p>
              <p className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider">Properties</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-[#111827]">340+</p>
              <p className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider">Verified Builders</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-[#111827]">₹0</p>
              <p className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider">Broker Commission</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-[#111827] flex justify-center items-center gap-1">4.8 <Star className="w-6 h-6 fill-[#F59E0B] text-[#F59E0B] -mt-1"/></p>
              <p className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider">Average Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties using Mock Data */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="text-[#0087EB] font-bold uppercase tracking-widest text-xs">Curated Selection</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2 text-[#111827]">Featured Properties</h2>
          </div>
          <Link href="/search" className="text-[#0087EB] font-semibold flex items-center gap-1.5 hover:underline">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="bg-white/40 py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#111827]">How PropNest Works</h2>
            <p className="text-[#6B7280] mt-4 font-medium">Simple. Direct. Transparent.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="bg-white/80 backdrop-blur-sm p-10 rounded-2xl space-y-6 relative border border-white max-w-sm mx-auto shadow-sm">
              <div className="text-6xl font-black text-[#0087EB]/10 absolute -top-3 left-6">01</div>
              <div className="w-14 h-14 bg-[#0087EB] text-white rounded-full flex items-center justify-center shadow-lg relative z-10">
                <Upload className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-[#111827]">Builder Lists</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Builders and owners list their properties directly on our platform with full details and verified documents.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm p-10 rounded-2xl space-y-6 relative border border-white max-w-sm mx-auto shadow-sm">
              <div className="text-6xl font-black text-[#0087EB]/10 absolute -top-3 left-6">02</div>
              <div className="w-14 h-14 bg-[#0087EB] text-white rounded-full flex items-center justify-center shadow-lg relative z-10">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-[#111827]">Admin Approves</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Our specialized team verifies every listing, document, and builder profile to ensure 100% safety and trust.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm p-10 rounded-2xl space-y-6 relative border border-white max-w-sm mx-auto shadow-sm">
              <div className="text-6xl font-black text-[#0087EB]/10 absolute -top-3 left-6">03</div>
              <div className="w-14 h-14 bg-[#0087EB] text-white rounded-full flex items-center justify-center shadow-lg relative z-10">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-[#111827]">You Connect</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Directly contact the seller via our secure deal rooms. Negotiate and close the deal with no broker involved.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-[#111827]">Why Indian Home Buyers Trust PropNest</h2>
            <p className="text-[#6B7280] text-lg mb-10 leading-relaxed">
              We've built the world's most advanced property search engine, powered by AI and human verification.
            </p>
            <Link href="#how-it-works" className="bg-[#0087EB] text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-[#0087EB]/20 inline-flex items-center gap-2 hover:bg-[#0073C7] transition-all">
              Learn More About Us <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-[#E5E7EB]">
              <div className="w-12 h-12 bg-blue-50 text-[#0087EB] rounded-full flex items-center justify-center mb-5">
                <UserX className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold mb-2 text-[#111827]">No Broker</h4>
              <p className="text-sm text-[#6B7280] leading-relaxed">Save lakhs on commission fees with our strictly zero-middleman policy.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-[#E5E7EB]">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-5">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold mb-2 text-[#111827]">AI Location Score</h4>
              <p className="text-sm text-[#6B7280] leading-relaxed">Proprietary scoring based on commute, safety, and future value appreciation.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-[#E5E7EB]">
              <div className="w-12 h-12 bg-fuchsia-50 text-fuchsia-600 rounded-full flex items-center justify-center mb-5">
                <View className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold mb-2 text-[#111827]">360° Virtual Tour</h4>
              <p className="text-sm text-[#6B7280] leading-relaxed">Walk through your future home from your couch with immersive 4K virtual tours.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-[#E5E7EB]">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-5">
                <Lock className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold mb-2 text-[#111827]">Private Deal Rooms</h4>
              <p className="text-sm text-[#6B7280] leading-relaxed">Secure, encrypted spaces for negotiation and document exchange.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      </main>
    </div>
  );
}
