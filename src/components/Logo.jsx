import React from 'react';

const Logo = ({ size = 24, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
  >
    {/* Stylized 'H' for HireFlow with a bridge/flow element */}
    <path 
      d="M5 4V20" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round"
    />
    <path 
      d="M19 4V20" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round"
    />
    <path 
      d="M5 12C5 12 8.5 8 12 8C15.5 8 19 12 19 12" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <path 
      d="M5 12C5 12 8.5 16 12 16C15.5 16 19 12 19 12" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      opacity="0.4"
    />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

export default Logo;
