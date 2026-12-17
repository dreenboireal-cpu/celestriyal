import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  color?: string;
}

/**
 * Exact geometric silhouette of the Celestriyal mark (Reference Image 2).
 * Uses the same normalized coordinates (-150..150) as the 3D WebGL top-down projection.
 */
export const CELESTRIYAL_C_PATH = [
  'M -142 0',
  'C -142 -96 -74 -142 26 -142',
  'C 64 -142 82 -141 96 -141',
  'C 124 -141 138 -122 138 -97',
  'C 138 -71 122 -53 94 -53',
  'C 76 -53 56 -54 34 -64',
  'C 12 -74 -4 -78 -30 -78',
  'C -68 -78 -86 -44 -86 0',
  'C -86 44 -68 78 -30 78',
  'C -4 78 12 74 34 64',
  'C 56 54 76 53 94 53',
  'C 122 53 138 71 138 97',
  'C 138 122 124 141 96 141',
  'C 82 141 64 142 26 142',
  'C -74 142 -142 96 -142 0',
  'Z',
].join(' ');

export const CelestriyalLogo: React.FC<LogoProps> = ({
  className = '',
  size = 28,
  color = '#0B0B23',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-156 -156 312 312"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer C-body */}
      <path d={CELESTRIYAL_C_PATH} fill={color} />

      {/* 2x2 Rounded Squares inside cavity */}
      <rect x="-58" y="-41" width="36" height="36" rx="8" fill={color} />
      <rect x="-12" y="-41" width="36" height="36" rx="8" fill={color} />
      <rect x="-58" y="5" width="36" height="36" rx="8" fill={color} />
      <rect x="-12" y="5" width="36" height="36" rx="8" fill={color} />

      {/* Horizontal pill bar in opening */}
      <rect x="42" y="-15" width="94" height="30" rx="15" fill={color} />
    </svg>
  );
};
