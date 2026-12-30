import React from 'react';

interface PtutEmblemProps {
  size?: 'sm' | 'md' | 'lg';
}

export const PtutEmblem: React.FC<PtutEmblemProps> = ({ size = 'md' }) => {
  const dims =
    size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';

  return (
    <img
      src="/ptut-logo.png"
      alt="Punjab Tianjin University of Technology (PTUT) Logo"
      className={`${dims} shrink-0 rounded-full bg-white object-contain p-0.5 shadow-xs ring-1 ring-slate-200`}
    />
  );
};
