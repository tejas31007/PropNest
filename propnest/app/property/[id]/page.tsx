'use client';

import { use } from 'react';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, PlayCircle, Video, Bed, Bath, Square, Calendar, Heart, Share, Star, MapPin, CheckCircle, ShieldCheck, Map as PropertyMap, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

import { mockProperties, mockBuilders } from '@/lib/mock-data';
import { useAuthStore } from '@/store/auth-store';
import { ScoreBadge } from '@/components/shared/ScoreBadge';
import { PropertyCard } from '@/components/shared/PropertyCard';
import { Footer } from '@/components/shared/Footer';

type Props = { params: Promise<{ id: string }> };

export default function PropertyDetailsPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const { user, toggleSavedProperty } = useAuthStore();

  const property = mockProperties.find(p => p.id === id);
  const builder = property ? mockBuilders.find(b => b.id === property.builderId) : null;

  const [activeTab, setActiveTab] = useState<'Overview' | 'Amenities' | 'Location'>('Overview');
  const [mainImageIndex, setMainImageIndex] = useState(0);

  if (!property) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Property Not Found</h1>
        <p className="text-gray-500 mb-8">The property you are looking for does not exist or has been removed.</p>
        <button onClick={() => router.push('/search')} className="bg-[#0087EB] text-white px-6 py-2 rounded-full font-bold">
          Back to Search
        </button>
      </div>
    );
  }

  const isSaved = user?.savedProperties?.includes(property.id);

  const handleSave = () => {
    if (!user) {
      toast.error('Please login to save properties');
      return;
    }
    toggleSavedProperty(property.id);
    if (!isSaved) {
      toast.success('Saved to wishlist ♥');
    } else {
      toast.info('Removed from wishlist');
    }
  };

  const handleEnterDealRoom = () => {
    if (!user) {
      router.push(`/login?redirect=/property/${property.id}`);
      return;
    }

    // In a real app, we would fetch or create a deal. Here we just redirect to a mock deal using the property id
    if (user.role === 'buyer' || user.role === 'builder') {
      router.push(`/buyer/deal/deal_1`); // Mapped to the first available deal id for preview purposes
    } else {
      toast.error('Only buyers and builders can enter deal rooms');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const mainPhoto = property.photos[mainImageIndex] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80';
  const thumbnails = property.photos.slice(0, 4);

  const moreProperties = mockProperties.filter(p => p.builderId === property.builderId && p.id !== property.id);

  return (
    <main className="pt-24 pb-20 w-full min-h-screen bg-gray-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="flex items-center mb-8 text-sm font-medium text-gray-500 overflow-x-auto whitespace-nowrap pb-2">
          <Link href="/" className="hover:text-[#0087EB] transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 shrink-0" />
          <Link href="/search" className="hover:text-[#0087EB] transition-colors">Search</Link>
          <ChevronRight className="w-4 h-4 mx-2 shrink-0" />
          <span className="text-[#111827] font-semibold">{property.title}</span>
        </nav>

        {/* Gallery Section */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-12">
          <div className="md:col-span-8 rounded-2xl overflow-hidden group relative bg-gray-200">
            <div className="w-full h-[300px] md:h-[500px] relative">
              <Image
                src={mainPhoto}
                alt={property.title}
                fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
              />
            </div>
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="bg-[#0087EB] text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">{property.type}</span>
              {property.status === 'approved' && <span className="bg-[#10B981] text-white px-3 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Verified</span>}
            </div>
          </div>
          <div className="md:col-span-4 flex flex-row md:flex-col gap-4 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
            {thumbnails.map((photo, idx) => (
              <div
                key={idx}
                className={`h-24 md:h-[158px] min-w-[120px] rounded-xl overflow-hidden cursor-pointer relative border-2 transition-all ${idx === mainImageIndex ? 'border-[#0087EB] shadow-md scale-[1.02]' : 'border-transparent hover:border-[#0087EB]/50 opacity-80 hover:opacity-100'}`}
                onClick={() => setMainImageIndex(idx)}
              >
                <Image src={photo} alt={`${property.title} - ${idx}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
              </div>
            ))}
          </div>

          <div className="md:col-span-12 flex flex-wrap gap-4 mt-2">
            <Link href={`/property/${property.id}/tour`} className="bg-[#0087EB] hover:bg-[#0073C7] text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full flex items-center gap-2 font-bold shadow-lg shadow-[#0087EB]/20 active:scale-95 transition-all text-sm sm:text-base">
              <Video className="w-5 h-5" />
              360° Virtual Tour
            </Link>
            <button className="bg-white text-[#111827] border border-gray-200 px-6 sm:px-8 py-3 sm:py-4 rounded-full flex items-center gap-2 font-bold shadow-md hover:bg-gray-50 active:scale-95 transition-all text-sm sm:text-base">
              <PlayCircle className="w-5 h-5 text-[#0087EB]" />
              Play Video
            </button>

            <div className="ml-auto flex gap-3">
              <button onClick={handleSave} className="bg-white text-gray-700 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-md border border-gray-100 hover:bg-gray-50 transition-all">
                <Heart className={`w-5 h-5 sm:w-6 sm:h-6 ${isSaved ? 'fill-[#EF4444] text-[#EF4444]' : ''}`} />
              </button>
              <button className="bg-white text-gray-700 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-md border border-gray-100 hover:bg-gray-50 transition-all">
                <Share className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Left Column */}
          <div className="lg:col-span-8 space-y-12">

            {/* Title & Price */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-6">
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#111827] tracking-tight leading-tight">
                  {property.title}
                </h1>
                <p className="text-gray-500 mt-2 flex items-center gap-1.5 text-sm sm:text-base">
                  <MapPin className="w-4 h-4 text-[#0087EB]" /> {property.city}, {property.state} - {property.pincode}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4 sm:gap-6 text-gray-600 font-medium bg-white p-4 rounded-2xl border border-gray-100 shadow-sm w-fit">
                  <div className="flex items-center gap-2"><Bed className="w-5 h-5 text-[#0087EB]" /> {property.bedrooms} BHK</div>
                  <div className="hidden sm:block w-px h-6 bg-gray-200"></div>
                  <div className="flex items-center gap-2"><Bath className="w-5 h-5 text-[#0087EB]" /> {property.bathrooms} Baths</div>
                  <div className="hidden sm:block w-px h-6 bg-gray-200"></div>
                  <div className="flex items-center gap-2"><Square className="w-5 h-5 text-[#0087EB]" /> {property.area} sqft</div>
                  <div className="hidden sm:block w-px h-6 bg-gray-200"></div>
                  <div className="flex items-center gap-2"><Calendar className="w-5 h-5 text-[#0087EB]" /> Built {Math.max(2010, new Date().getFullYear() - 2)}</div>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <span className="inline-block bg-[#10B981]/10 text-[#10B981] px-4 py-1.5 rounded-full text-xs font-bold tracking-widest mb-3 uppercase">For {property.priceType}</span>
                <div className="text-3xl sm:text-4xl font-black text-[#0087EB]">{formatPrice(property.price)}</div>
                {property.priceType === 'rent' && <div className="text-sm font-semibold text-gray-500 mt-1">per month</div>}
                <div className="text-xs text-gray-400 font-medium mt-1">Negotiable via Deal Room</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-100">
              <div className="flex overflow-x-auto no-scrollbar border-b border-gray-200 mb-8 whitespace-nowrap">
                {['Overview', 'Amenities', 'Location'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-8 py-4 font-bold text-sm sm:text-base border-b-2 transition-colors ${activeTab === tab ? 'border-[#0087EB] text-[#0087EB]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Content: Overview */}
              {activeTab === 'Overview' && (
                <div className="animate-in fade-in duration-300">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Furnishing</span>
                      <span className="text-sm sm:text-base font-bold text-[#111827]">Fully Furnished</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Parking</span>
                      <span className="text-sm sm:text-base font-bold text-[#111827]">2 Covered Slots</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Floor</span>
                      <span className="text-sm sm:text-base font-bold text-[#111827]">4th of 12</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Age</span>
                      <span className="text-sm sm:text-base font-bold text-[#111827]">2 Years</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Facing</span>
                      <span className="text-sm sm:text-base font-bold text-[#111827]">East</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Availability</span>
                      <span className="text-sm sm:text-base font-bold text-[#111827]">Immediate</span>
                    </div>
                  </div>
                  <div className="mt-10 pt-8 border-t border-gray-100">
                    <h3 className="text-xl font-bold text-[#111827] mb-4">Description</h3>
                    <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                      Welcome to your dream {property.type.toLowerCase()} in {property.city}. This exquisite piece of architecture offers unmatched luxury and comfort.
                      Featuring highly spacious {property.bedrooms} bedrooms and premium fittings across an expansive {property.area} sqft carpet area. The property boasts of plenty of natural light and ventilation, ensuring a fresh and vibrant ambiance throughout the day.
                      Direct integration with the PropNest platform guarantees zero brokerage and full transparency in your path to acquiring this magnificent estate.
                    </p>
                  </div>
                </div>
              )}

              {/* Tab Content: Amenities */}
              {activeTab === 'Amenities' && (
                <div className="animate-in fade-in duration-300">
                  <h3 className="text-xl font-bold text-[#111827] mb-6">World-class Amenities</h3>
                  <div className="flex flex-wrap gap-4">
                    {property.amenities.map(amenity => (
                      <div key={amenity} className="bg-gray-50 border border-gray-100 px-5 sm:px-6 py-3 rounded-full flex items-center gap-2 text-[#111827] font-semibold text-sm shadow-sm hover:border-[#0087EB]/30 hover:bg-blue-50/30 transition-colors">
                        <CheckCircle className="w-4 h-4 text-[#10B981]" /> {amenity}
                      </div>
                    ))}
                    {property.amenities.length === 0 && <p className="text-gray-500">No specific amenities listed.</p>}
                  </div>
                </div>
              )}

              {/* Tab Content: Location */}
              {activeTab === 'Location' && (
                <div className="animate-in fade-in duration-300">
                  <h3 className="text-xl font-bold text-[#111827] mb-6">Neighborhood & Connectivity</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="h-[300px] rounded-2xl bg-gray-200 overflow-hidden relative grayscale shadow-inner flex items-center justify-center p-4">
                      <PropertyMap className="w-12 h-12 text-gray-400 absolute opacity-20" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-[#0087EB]/20 rounded-full flex items-center justify-center animate-pulse mb-3">
                          <MapPin className="w-8 h-8 text-[#0087EB]" />
                        </div>
                        <span className="font-bold text-gray-600 bg-white/80 px-4 py-1.5 rounded-full text-xs">Interactive Map Disabled</span>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                        <div className="bg-[#0087EB]/10 p-3 rounded-full shrink-0">
                          <MapPin className="w-5 h-5 text-[#0087EB]" />
                        </div>
                        <div>
                          <div className="font-bold text-[#111827]">Central Metro Station</div>
                          <div className="text-xs sm:text-sm text-gray-500 mt-0.5">800m away • 10 min walk</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                        <div className="bg-amber-100 p-3 rounded-full shrink-0">
                          <MapPin className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <div className="font-bold text-[#111827]">The Heritage Interational School</div>
                          <div className="text-xs sm:text-sm text-gray-500 mt-0.5">1.2km away • 5 min drive</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                        <div className="bg-emerald-100 p-3 rounded-full shrink-0">
                          <MapPin className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <div className="font-bold text-[#111827]">City Care Multispeciality Hospital</div>
                          <div className="text-xs sm:text-sm text-gray-500 mt-0.5">2km away • 8 min drive</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (Sticky) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="sticky top-28 space-y-6">

              {/* Score breakdown */}
              <div className="bg-white rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-[#111827] text-lg">Location Score</h3>
                  <ScoreBadge score={property.locationScore} size="lg" />
                </div>

                {property.scoreBreakdown && Object.entries(property.scoreBreakdown).map(([category, value]) => (
                  <div key={category} className="mb-4 last:mb-0">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-gray-600 capitalize">{category}</span>
                      <span className="font-bold text-[#111827]">{value}/10</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${value >= 8 ? 'bg-[#10B981]' : value >= 5 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'}`}
                        style={{ width: `${(value / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Builder Info */}
              {builder ? (
                <div className="bg-white rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-100">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full overflow-hidden border border-gray-200 shadow-sm shrink-0">
                      <Image src={builder.companyLogo || builder.profilePhoto} alt={builder.companyName} width={64} height={64} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#111827] text-lg leading-tight">{builder.companyName}</h4>
                      {builder.isVerified && (
                        <span className="bg-[#10B981]/10 text-[#10B981] text-[10px] px-2.5 py-1 rounded-full font-bold uppercase flex items-center gap-1 w-fit mt-1.5">
                          <CheckCircle className="w-3 h-3" /> Verified Builder
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="text-center p-3 rounded-2xl bg-gray-50 border border-gray-100">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Legacy</div>
                      <div className="font-bold text-[#111827]">{builder.yearsInBusiness} Years</div>
                    </div>
                    <div className="text-center p-3 rounded-2xl bg-gray-50 border border-gray-100">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Projects</div>
                      <div className="font-bold text-[#111827]">{builder.totalListings} Listed</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-100 flex items-center justify-center">
                  <p className="text-gray-500 text-sm">Builder information not available.</p>
                </div>
              )}

              {/* CTA Box */}
              <div className="bg-gradient-to-br from-white to-[#0087EB]/5 rounded-3xl p-8 shadow-xl border border-[#0087EB]/20 ring-4 ring-[#0087EB]/5">
                <h3 className="text-2xl font-extrabold text-[#111827] mb-2">Interested?</h3>
                <p className="text-gray-600 text-sm mb-8 leading-relaxed">
                  Access exclusive details, documents, negotiate pricing, and book a visit directly through our secure Deal Room.
                </p>
                <div className="space-y-3">
                  <button
                    onClick={handleEnterDealRoom}
                    className="w-full bg-[#0087EB] hover:bg-[#0073C7] text-white py-4 rounded-full font-bold shadow-lg shadow-[#0087EB]/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    Enter Deal Room <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleSave}
                    className="w-full bg-white text-[#111827] py-4 rounded-full font-bold border border-gray-200 hover:bg-gray-50 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Heart className={`w-5 h-5 ${isSaved ? 'fill-[#EF4444] text-[#EF4444]' : 'text-gray-500'}`} />
                    {isSaved ? 'Saved to Wishlist' : 'Save to Wishlist'}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* More by Builder Container */}
      {builder && moreProperties.length > 0 && (
        <section className="mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">More by {builder.companyName}</h2>
              <p className="text-gray-500 mt-2 font-medium">Explore other premium developments from this verified creator.</p>
            </div>
            <div className="flex gap-2">
              <button className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-[#0087EB] hover:text-white hover:border-[#0087EB] transition-all bg-white shadow-sm">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-[#0087EB] hover:text-white hover:border-[#0087EB] transition-all bg-white shadow-sm">
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {moreProperties.slice(0, 3).map(p => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-24">
        <Footer />
      </div>
    </main>
  );
}
