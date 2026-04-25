import React from 'react';
import { cn } from '@/lib/utils';

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score, size = 'md', className }) => {
  const isExcellent = score >= 8;
  const isGood = score >= 6 && score < 8;
  
  const colorClass = isExcellent 
    ? 'text-[#10B981] border-[#10B981]' 
    : isGood 
      ? 'text-[#F59E0B] border-[#F59E0B]' 
      : 'text-[#EF4444] border-[#EF4444]';
  
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base font-bold'
  };

  return (
    <div 
      className={cn(
        'flex items-center justify-center rounded-full border-2 font-semibold bg-white', 
        colorClass, 
        sizeClasses[size], 
        className
      )}
    >
      {score.toFixed(1)}
    </div>
  );
};
