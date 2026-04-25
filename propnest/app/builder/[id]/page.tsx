'use client';

import { use } from 'react';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ShieldCheck, Star, MapPin, Building, Leaf, Lock, CheckCircle2, Info, MessageSquare } from 'lucide-react';
import { mockProperties, mockBuilders } from '@/lib/mock-data';
import { PropertyCard } from '@/components/shared/PropertyCard';
import { Footer } from '@/components/shared/Footer';

type Props = { params: Promise<{ id: string }> };

export default function BuilderProfilePage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const builder = mockBuilders.find(b => b.id === id);
  const [filter, setFilter] = useState<'All' | 'Active' | 'Booked'>('All');

  if (!builder) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-4xl font-bold text-[#111827] mb-4">Builder Not Found</h1>
        <p className="text-gray-500 mb-8">The builder profile you are looking for does not exist.</p>
        <button onClick={() => router.push('/')} className="bg-[#0087EB] text-white px-6 py-2 rounded-full font-bold">
          Back to Home
        </button>
      </div>
    );
  }

  // Filter properties
  const allBuilderProperties = mockProperties.filter(p => p.builderId === builder.id && p.status === 'approved');

  const displayedProperties = allBuilderProperties.filter(p => {
    if (filter === 'Active') return p.status === 'approved'; // Assumed 'approved' is active
    if (filter === 'Booked') return p.status === 'booked';
    return true;
  });

  return (
    <main className="min-h-screen bg-[#F9F9FF] font-['Plus_Jakarta_Sans'] pb-20 pt-[72px]">

      {/* Hero Banner */}
      <section className="relative h-[300px] overflow-hidden bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE]">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col md:flex-row items-center justify-center md:justify-between relative z-10 gap-6 pt-10 md:pt-0">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-white/20 overflow-hidden shrink-0">
              {builder.companyLogo || builder.profilePhoto ? (
                <Image src={builder.companyLogo || builder.profilePhoto} alt={builder.companyName} width={128} height={128} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[#0087EB] text-3xl md:text-5xl font-extrabold tracking-tighter">
                  {builder.companyName.substring(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-white drop-shadow-lg tracking-tight">{builder.companyName}</h1>
              <p className="text-white/90 text-lg md:text-xl mt-1 md:mt-2 font-medium">{builder.tagline || `Building dreams since ${new Date().getFullYear() - builder.yearsInBusiness}`}</p>
            </div>
          </div>
          {builder.isVerified && (
            <div className="bg-[#10B981]/20 backdrop-blur-md border border-[#10B981]/30 px-6 py-2 rounded-full flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              <span className="text-white font-bold text-sm tracking-wide uppercase">Verified Builder</span>
            </div>
          )}
        </div>
      </section>

      {/* Profile Info Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-10 z-20">
        <div className="bg-white/80 backdrop-blur-2xl rounded-2xl shadow-[0_20px_40px_rgba(17,24,39,0.06)] p-6 md:p-8 grid grid-cols-2 md:grid-cols-5 gap-6 text-center border border-white/50">
          <div className="space-y-1">
            <p className="text-gray-500 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Experience</p>
            <p className="text-[#111827] text-lg sm:text-xl font-bold">{builder.yearsInBusiness} Years</p>
          </div>
          <div className="space-y-1">
            <p className="text-gray-500 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Projects</p>
            <p className="text-[#111827] text-lg sm:text-xl font-bold">{builder.totalListings} Completed</p>
          </div>
          <div className="space-y-1">
            <p className="text-gray-500 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Active</p>
            <p className="text-[#111827] text-lg sm:text-xl font-bold">{builder.activeListings} Listings</p>
          </div>
          <div className="space-y-1">
            <p className="text-gray-500 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Rating</p>
            <div className="flex justify-center items-center gap-1">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 fill-amber-500" />
              <p className="text-[#111827] text-lg sm:text-xl font-bold">{builder.rating.toFixed(1)}</p>
            </div>
          </div>
          <div className="space-y-1 col-span-2 md:col-span-1">
            <p className="text-gray-500 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Presence</p>
            <p className="text-[#111827] text-lg sm:text-xl font-bold">{builder.city}, {builder.state}</p>
          </div>
        </div>
      </section>

      {/* Content Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-[1fr_35%] gap-12">

        {/* LEFT COLUMN */}
        <div className="space-y-12">

          {/* About Card */}
          <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-6 sm:p-10 border border-[#E5E7EB] shadow-sm">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6 text-[#111827]">About {builder.companyName}</h2>
            <p className="text-gray-600 leading-relaxed text-base sm:text-lg mb-8">
              {builder.about || `${builder.companyName} has established itself as a cornerstone of architectural innovation in ${builder.city}. We specialize in luxury residential complexes and high-efficiency commercial spaces that prioritize sustainable building practices without compromising on aesthetic grandeur. Our commitment to timely delivery and transparent communication has earned us the trust of over 2,000 families.`}
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-[#F1F3FF] px-4 py-2 rounded-full border border-gray-100 text-[#111827]">
                <Building className="w-5 h-5 text-[#0087EB]" />
                <span className="text-sm font-semibold">Premium Finishes</span>
              </div>
              <div className="flex items-center gap-2 bg-[#F1F3FF] px-4 py-2 rounded-full border border-gray-100 text-[#111827]">
                <Leaf className="w-5 h-5 text-[#0087EB]" />
                <span className="text-sm font-semibold">Green Certified</span>
              </div>
              <div className="flex items-center gap-2 bg-[#F1F3FF] px-4 py-2 rounded-full border border-gray-100 text-[#111827]">
                <Lock className="w-5 h-5 text-[#0087EB]" />
                <span className="text-sm font-semibold">Secure Gated</span>
              </div>
            </div>
          </div>

          {/* Verified Credentials */}
          <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-6 sm:p-10 border border-[#E5E7EB] shadow-sm">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6 text-[#111827]">Verified Credentials</h2>
            <div className="flex flex-wrap gap-4">
              <div className={`flex items-center gap-3 px-6 py-3 rounded-full font-bold text-sm ${builder.aadhaarVerified ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>
                {builder.aadhaarVerified ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-5 h-5 border-2 border-gray-400 rounded-full"></div>}
                <span>Aadhaar Verified</span>
              </div>
              <div className={`flex items-center gap-3 px-6 py-3 rounded-full font-bold text-sm ${builder.licenseVerified ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>
                {builder.licenseVerified ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-5 h-5 border-2 border-gray-400 rounded-full"></div>}
                <span>Builder License</span>
              </div>
              <div className={`flex items-center gap-3 px-6 py-3 rounded-full font-bold text-sm ${builder.gstVerified ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>
                {builder.gstVerified ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-5 h-5 border-2 border-gray-400 rounded-full"></div>}
                <span>GST Registered</span>
              </div>
            </div>
          </div>

          {/* Properties Grid */}
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">Properties by {builder.companyName}</h2>
              <div className="flex bg-[#E9EDFF] px-1 py-1 rounded-full self-start sm:self-auto">
                <button
                  onClick={() => setFilter('All')}
                  className={`px-6 py-2 rounded-full font-bold text-sm transition-colors ${filter === 'All' ? 'bg-white shadow-sm text-[#111827]' : 'text-gray-500 hover:text-gray-900'}`}
                >All</button>
                <button
                  onClick={() => setFilter('Active')}
                  className={`px-6 py-2 rounded-full font-bold text-sm transition-colors ${filter === 'Active' ? 'bg-white shadow-sm text-[#111827]' : 'text-gray-500 hover:text-gray-900'}`}
                >Active</button>
                <button
                  onClick={() => setFilter('Booked')}
                  className={`px-6 py-2 rounded-full font-bold text-sm transition-colors ${filter === 'Booked' ? 'bg-white shadow-sm text-[#111827]' : 'text-gray-500 hover:text-gray-900'}`}
                >Booked</button>
              </div>
            </div>

            {displayedProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {displayedProperties.map(property => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="bg-white/80 rounded-2xl p-8 border border-gray-100 text-center text-gray-500">
                No properties found matching this filter.
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (Sticky) */}
        <div className="space-y-12">
          <div className="sticky top-28 space-y-12">

            {/* Contact Info Card */}
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#0087EB]/20 shrink-0">
                  <Image src={builder.profilePhoto} alt={builder.name} width={80} height={80} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#111827]">{builder.name}</h3>
                  <p className="text-gray-500 text-xs sm:text-sm font-medium">Managing Director</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#0087EB]" />
                  </span>
                  <div>
                    <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">RERA Registration</p>
                    <p className="text-sm font-bold text-[#111827] break-all">{builder.licenseNumber || 'Not available'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#0087EB]" />
                  </span>
                  <div>
                    <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Head Office</p>
                    <p className="text-sm font-bold text-[#111827] leading-snug">{builder.city}, {builder.state}</p>
                  </div>
                </div>

                {/* Amber Note Container */}
                <div className="bg-amber-100/50 p-5 rounded-2xl border border-amber-200/50">
                  <div className="flex items-center gap-3 mb-2">
                    <Info className="w-5 h-5 text-amber-600" />
                    <p className="text-sm font-bold text-amber-900">Secure Communication</p>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed font-medium">
                    For your safety, we recommend all project discussions and financial transactions happen within PropNest Deal Rooms.
                  </p>
                </div>

                <button className="flex items-center justify-center gap-2 w-full py-4 rounded-full bg-[#0087EB] hover:bg-[#0073C7] text-white font-bold text-base sm:text-lg shadow-lg shadow-[#0087EB]/30 active:scale-95 transition-all">
                  <MessageSquare className="w-5 h-5" /> Message Builder
                </button>
              </div>
            </div>

            {/* Buyer Reviews Card */}
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827]">Buyer Reviews</h3>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="w-6 h-6 fill-amber-500" />
                  <span className="font-extrabold text-xl">{builder.rating.toFixed(1)}</span>
                </div>
              </div>

              <div className="space-y-8">
                {/* Mock Review 1 */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700">PS</div>
                    <div>
                      <p className="text-sm font-bold text-[#111827]">Priya Sharma</p>
                      <div className="flex text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" />
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    "Excellent transparency during the entire booking process. The team was very patient with our site visits and delivered on time."
                  </p>
                </div>

                {/* Mock Review 2 */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700">AK</div>
                    <div>
                      <p className="text-sm font-bold text-[#111827]">Amit Kulkarni</p>
                      <div className="flex text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5 fill-amber-500" /><Star className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    "Build quality is top-notch. Handover was slightly delayed by 2 weeks but the finish was impeccable. Highly recommended."
                  </p>
                </div>
              </div>

              <button className="mt-8 w-full py-3 rounded-xl border border-[#0087EB]/20 text-[#0087EB] font-bold text-sm hover:bg-[#0087EB]/5 transition-colors">
                View All Reviews
              </button>
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
