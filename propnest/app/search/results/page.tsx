'use client';

import React, { useState, Suspense, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Map, MapPin, ChevronLeft, ChevronRight, Sparkles, X, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';

import { PropertyCard } from '@/components/shared/PropertyCard';
import { Footer } from '@/components/shared/Footer';
import { mockProperties } from '@/lib/mock-data';
import { useAuthStore } from '@/store/auth-store';

function PersonalizedSearchResultsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, toggleSavedProperty } = useAuthStore();

  const [showBanner, setShowBanner] = useState(true);

  // Initializing state from URL if present
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [priceType, setPriceType] = useState(searchParams.get('priceType') || 'buy');
  const typesParam = searchParams.get('type');
  const [selectedTypes, setSelectedTypes] = useState<string[]>(typesParam ? [typesParam] : []);
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 50000000);
  const [bedrooms, setBedrooms] = useState<number | null>(searchParams.get('bedrooms') ? Number(searchParams.get('bedrooms')) : null);
  
  const [showMap, setShowMap] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const updateParams = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    params.set('priceType', priceType);
    if (selectedTypes.length > 0) params.set('type', selectedTypes.join(','));
    if (maxPrice !== 50000000) params.set('maxPrice', maxPrice.toString());
    if (bedrooms !== null) params.set('bedrooms', bedrooms.toString());
    
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleApplyFilters = () => {
    updateParams();
  };

  const handleResetFilters = () => {
    setCity('');
    setPriceType('buy');
    setSelectedTypes([]);
    setMaxPrice(50000000);
    setBedrooms(null);
    router.replace(pathname);
  };

  const handleTypeToggle = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleSave = (propertyId: string) => {
    if (!user) {
      toast.error('Please login to save properties');
      return;
    }
    const isCurrentlySaved = user.savedProperties?.includes(propertyId);
    toggleSavedProperty(propertyId);
    if (!isCurrentlySaved) {
      toast.success('Saved to wishlist ♥');
    } else {
      toast.info('Removed from wishlist');
    }
  };

  const filteredProperties = useMemo(() => {
    return mockProperties.filter(p => {
      if (city && !p.city.toLowerCase().includes(city.toLowerCase())) return false;
      if (p.priceType !== priceType) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(p.type)) return false;
      if (p.price > maxPrice) return false;
      if (bedrooms !== null) {
        if (bedrooms === 5) {
          if (p.bedrooms! < 5) return false;
        } else {
          if (p.bedrooms !== bedrooms) return false;
        }
      }
      if (p.status !== 'approved') return false;
      return true;
    });
  }, [city, priceType, selectedTypes, maxPrice, bedrooms]);

  const recentlyViewed = mockProperties.slice(0, 3);

  // Mocks for badges
  const getMockMatchScore = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
    // stable pseudorandom between 75 and 99
    return 75 + (Math.abs(hash) % 25);
  };
  const isNewProperty = (id: string) => id === 'prop_1' || id === 'prop_3';
  const isPriceReduced = (id: string) => id === 'prop_2';

  return (
    <main className="min-h-screen pt-28 pb-12 px-4 md:px-8 max-w-7xl mx-auto flex flex-col w-full -mt-16">
      <div className="flex-1 w-full flex flex-col">
        {/* Personalized Banner */}
        {showBanner && user && (
          <section className="mb-8">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 flex items-start justify-between shadow-sm border border-[#0087EB]/10 animate-in fade-in duration-500 relative">
              <div className="flex gap-4 items-start">
                <div className="h-12 w-12 rounded-full bg-[#0087EB]/10 flex items-center justify-center text-[#0087EB] shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#111827] tracking-tight">Welcome back, {user.name.split(' ')[0]}! 👋</h2>
                  <p className="text-[#6B7280] mt-1 text-sm md:text-base">
                    Based on your preferences: <span className="font-semibold text-[#0087EB]">Flats in Pune, Budget ₹40L–₹1.2Cr</span>. Your filters have been pre-applied.
                  </p>
                  <div className="mt-3 flex gap-4 items-center">
                    <button className="text-sm font-bold text-[#0087EB] hover:underline transition-all">Update preferences</button>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setShowBanner(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors bg-white hover:bg-gray-100 rounded-full p-1 border border-gray-100 shadow-sm ml-4 absolute top-6 right-6 lg:relative lg:top-0 lg:right-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* Recently Viewed Strip */}
        <section className="mb-12 w-full">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-lg font-bold tracking-tight text-[#111827]">Recently Viewed</h3>
            <button className="text-[#0087EB] text-sm font-semibold hover:underline">Clear History</button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
            {recentlyViewed.map(property => (
              <div key={property.id} className="min-w-[280px] w-[280px] sm:min-w-[320px] bg-white/80 backdrop-blur-md rounded-2xl overflow-hidden flex items-center gap-3 p-2 hover:scale-[1.02] transition-transform duration-300 shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-white/50 snap-center shrink-0 cursor-pointer">
                <div className="relative h-16 w-24 rounded-xl overflow-hidden flex-shrink-0">
                  <Image src={property.photos[0]} alt={property.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                </div>
                <div className="flex flex-col min-w-0 pr-2">
                  <h4 className="text-sm font-bold truncate text-[#111827]">{property.title}</h4>
                  <p className="text-xs text-[#6B7280]">{formatPrice(property.price)} • {property.city}</p>
                  <Link href={`/property/${property.id}`} className="text-[10px] font-bold text-[#0087EB] mt-1 flex items-center gap-1 hover:underline">
                    View Again <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-8 w-full">
          {/* Left Sidebar Filters */}
          <aside className="w-full lg:w-80 shrink-0">
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl h-fit lg:sticky top-28 p-6 shadow-[0px_20px_40px_rgba(17,24,39,0.06)] flex flex-col gap-6 border border-white/50">
              <div>
                <h3 className="text-xl font-extrabold text-[#111827] dark:text-white tracking-tight leading-tight">Refine Search</h3>
                <p className="text-xs text-[#6B7280] font-medium">Find your ethereal estate</p>
              </div>

              {/* Listing Type Toggle */}
              <div className="bg-gray-100 p-1 rounded-full flex gap-1">
                <button 
                  onClick={() => setPriceType('buy')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${priceType === 'buy' ? 'bg-white text-[#0087EB] shadow-sm' : 'text-[#6B7280] hover:bg-white/50'}`}
                >
                  Buy
                </button>
                <button 
                  onClick={() => setPriceType('rent')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${priceType === 'rent' ? 'bg-white text-[#0087EB] shadow-sm' : 'text-[#6B7280] hover:bg-white/50'}`}
                >
                  Rent
                </button>
              </div>

              {/* City Search */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="Pune, MH" 
                    className="w-full pl-9 pr-4 py-3 border-none bg-gray-50/80 rounded-xl text-sm focus:ring-2 focus:ring-[#0087EB]/20 outline-none transition-all text-[#111827]"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onBlur={handleApplyFilters}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                  />
                </div>
              </div>

              {/* Property Type Grid */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">Home Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Flat', 'Villa', 'Bungalow', 'Plot'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => handleTypeToggle(type)}
                      className={`p-3 text-xs font-medium rounded-xl transition-all border ${selectedTypes.includes(type) ? 'bg-white text-[#0087EB] border-[#0087EB]/20 shadow-sm' : 'bg-gray-50/80 border-transparent text-[#6B7280] hover:bg-white'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">Price Range</label>
                  <span className="text-xs font-bold text-[#0087EB]">{formatPrice(maxPrice)}</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max={priceType === 'buy' ? "150000000" : "500000"} 
                  step={priceType === 'buy' ? "100000" : "5000"}
                  className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0087EB]"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  onMouseUp={handleApplyFilters}
                  onTouchEnd={handleApplyFilters}
                />
              </div>

              {/* Bedrooms */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">Bedrooms</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button 
                      key={num}
                      onClick={() => setBedrooms(bedrooms === num ? null : num)}
                      className={`h-10 flex-1 flex items-center justify-center rounded-lg text-sm transition-all border ${bedrooms === num ? 'bg-white border-[#0087EB] text-[#0087EB] font-bold shadow-sm' : 'bg-gray-50/80 border-transparent text-[#6B7280] hover:bg-white font-medium'}`}
                    >
                      {num === 5 ? '4+' : num}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 mt-auto">
                <button 
                  onClick={handleApplyFilters}
                  className="w-full bg-gradient-to-br from-[#0087EB] to-[#0073C7] text-white font-bold py-4 rounded-full shadow-lg hover:scale-[1.02] active:scale-95 transition-transform duration-300"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </aside>

          {/* Right Grid Area */}
          <section className="flex-1 w-full pb-16">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#111827]">
                {filteredProperties.length} Results in <span className="text-[#0087EB]">{city || 'India'}</span>
              </h2>
              <button 
                onClick={() => setShowMap(!showMap)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-sm shrink-0 border ${showMap ? 'bg-[#0087EB] text-white border-transparent shadow-[#0087EB]/20' : 'bg-white/50 text-[#111827] border-white/50 hover:bg-white'} backdrop-blur-sm`}
              >
                <Map className={`w-4 h-4 ${showMap ? 'text-white' : 'text-[#0087EB]'}`} />
                {showMap ? 'Hide Map' : 'Map View'}
              </button>
            </div>

            {/* Main Display Area */}
            {showMap ? (
              <div className="w-full h-[600px] bg-white/40 backdrop-blur-xl rounded-3xl border border-white flex items-center justify-center flex-col gap-4 animate-in fade-in zoom-in duration-300 shadow-sm">
                <Map className="w-16 h-16 text-gray-400" />
                <div className="text-xl font-bold text-[#111827]">Map view coming soon</div>
                <p className="text-[#6B7280]">Interactive map search will be available in the next release.</p>
              </div>
            ) : (
              <>
                {filteredProperties.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {filteredProperties.map(property => (
                        <PropertyCard 
                          key={property.id} 
                          property={property} 
                          isSaved={user?.savedProperties?.includes(property.id)}
                          onSave={handleSave}
                          matchScore={getMockMatchScore(property.id)}
                          isNew={isNewProperty(property.id)}
                          isPriceReduced={isPriceReduced(property.id)}
                        />
                      ))}
                    </div>

                    {/* Mock Pagination */}
                    <div className="mt-12 flex justify-center gap-2">
                      <button className="h-12 w-12 flex items-center justify-center rounded-full bg-white text-[#111827] hover:bg-[#0087EB] hover:text-white transition-all shadow-sm border border-transparent">
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button className="h-12 w-12 flex items-center justify-center rounded-full bg-[#0087EB] text-white font-bold shadow-lg">1</button>
                      <button className="h-12 w-12 flex items-center justify-center rounded-full bg-white text-[#111827] hover:bg-[#0087EB] hover:text-white font-semibold transition-all shadow-sm">2</button>
                      <button className="h-12 w-12 flex items-center justify-center rounded-full bg-white text-[#111827] hover:bg-[#0087EB] hover:text-white font-semibold transition-all shadow-sm">3</button>
                      <button className="h-12 w-12 flex items-center justify-center rounded-full bg-white text-[#111827] hover:bg-[#0087EB] hover:text-white transition-all shadow-sm">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full py-24 bg-white/40 backdrop-blur-sm rounded-3xl border border-white flex items-center justify-center flex-col gap-4 text-center px-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                      <MapPin className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#111827]">No properties found</h3>
                    <p className="text-[#6B7280] max-w-sm">Try adjusting your filters, location, or price range to see more results.</p>
                    <button 
                      onClick={handleResetFilters}
                      className="mt-4 bg-white border border-gray-200 px-6 py-2.5 rounded-full font-semibold text-[#111827] hover:bg-gray-50 transition-colors shadow-sm"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function PersonalizedSearchResultsPage() {
  return (
    <>
      <Suspense fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <div className="font-bold text-xl text-[#0087EB] animate-pulse">Loading Personalized Results...</div>
        </div>
      }>
        <PersonalizedSearchResultsContent />
      </Suspense>
      <Footer />
    </>
  );
}
