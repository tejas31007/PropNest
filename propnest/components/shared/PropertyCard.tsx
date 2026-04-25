import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Bed, Bath, Square } from 'lucide-react';
import { Property } from '@/lib/types';
import { ScoreBadge } from './ScoreBadge';

interface PropertyCardProps {
  property: Property;
  showSaveButton?: boolean;
  isSaved?: boolean;
  onSave?: (id: string) => void;
  matchScore?: number;
  isNew?: boolean;
  isPriceReduced?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  showSaveButton = true, 
  isSaved = false, 
  onSave,
  matchScore,
  isNew,
  isPriceReduced
}) => {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });

  return (
    <div className="group bg-white rounded-[20px] shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-[#E5E7EB] overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_8px_32px_rgba(0,0,0,0.1)] flex flex-col relative">
      {/* Image Container */}
      <div className="relative h-48 w-full overflow-hidden">
        <Image 
          src={property.photos[0] || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80'} 
          alt={property.title}
          fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {matchScore && (
            <span className="bg-[#0087EB] px-3 py-1 text-[10px] font-bold text-white uppercase tracking-widest rounded-full shadow-sm">
              {matchScore}% Match
            </span>
          )}
          {isNew && (
            <span className="bg-[#FFE0AE] px-3 py-1 text-[10px] font-bold text-[#786139] uppercase tracking-widest rounded-full shadow-sm">
              New
            </span>
          )}
          {isPriceReduced && (
            <span className="bg-[#10B981] px-3 py-1 text-[10px] font-bold text-white uppercase tracking-widest rounded-full shadow-sm">
              Price Reduced
            </span>
          )}
          {!matchScore && !isNew && !isPriceReduced && (
            <span className="bg-[#0087EB]/90 text-white text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm shadow-sm">
              {property.type}
            </span>
          )}
        </div>
        
        {/* Save Button */}
        {showSaveButton && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              onSave && onSave(property.id);
            }}
            className="absolute top-3 right-3 p-2 bg-white/80 hover:bg-white backdrop-blur-md rounded-full shadow-sm transition-colors border border-white/50"
          >
            <Heart 
              className={`w-5 h-5 ${isSaved ? 'fill-[#EF4444] text-[#EF4444]' : 'text-gray-600'}`} 
            />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-bold text-[#0087EB] mb-1">
              {formatter.format(property.price)}
              {property.priceType === 'rent' && <span className="text-sm font-normal text-[#6B7280]"> /mo</span>}
            </h3>
            <h4 className="text-[#111827] font-semibold line-clamp-1">{property.title}</h4>
            <p className="text-[#6B7280] text-sm line-clamp-1">{property.city}, {property.state}</p>
          </div>
          <ScoreBadge score={property.locationScore} size="md" />
        </div>

        {/* Specs */}
        <div className="flex items-center gap-4 mt-auto py-4 border-t border-gray-100 text-[#6B7280] text-sm">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4" />
            <span>{property.bedrooms} Bed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4" />
            <span>{property.bathrooms} Bath</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Square className="w-4 h-4" />
            <span>{property.area} sqft</span>
          </div>
        </div>

        {/* Action Button */}
        <Link 
          href={`/property/${property.id}`}
          className="w-full mt-2 bg-[#0087EB] hover:bg-[#0073C7] text-white text-center font-medium py-2.5 rounded-full transition-colors"
        >
          View Property
        </Link>
      </div>
    </div>
  );
};
