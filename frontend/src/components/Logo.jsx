import React from 'react'

export default function Logo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="white" fillOpacity="0.2"/>
      <polyline
        points="6,30 12,22 18,26 25,13 34,17"
        stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      />
      <polyline
        points="30,10 34,14 30,18"
        stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="6"  cy="30" r="2" fill="white"/>
      <circle cx="18" cy="26" r="2" fill="white"/>
      <circle cx="34" cy="14" r="2.5" fill="white"/>
    </svg>
  )
}
