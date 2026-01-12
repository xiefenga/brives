import React from 'react'

export interface LogoProps {
  width?: number
  height?: number
  className?: string
}

const AppLogo: React.FC<LogoProps> = ({ width = 200, height = 200, className }) => {
  return (
    <svg className={className} width="160" height="160" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/*
            The shape is composed of 3 squares in a 2x2 grid (missing top-left).
            Grid size approx 50x50 for each square.
          */}
      {/* Top Right Square - Light Teal */}
      <rect x="40" y="10" width="50" height="50" rx="4" fill="#00D2BE" />
      {/* Bottom Left Square - Light Teal */}
      <rect x="10" y="40" width="50" height="50" rx="4" fill="#00D2BE" />
      {/* Center/Bottom-Right Overlap Area - Darker Teal
              This represents the intersection or the third block
          */}
      <rect x="40" y="40" width="50" height="50" rx="4" fill="#00D2BE" />
      {/* The Darker Square Accent (Bottom Right corner) */}
      <rect x="60" y="60" width="30" height="30" rx="8" fill="#008B8B" style={{ mixBlendMode: 'multiply', opacity: 0.6 }} />
      {/* Let's refine the shapes to match the image more precisely.
              The image shows a solid L-shape in light teal, and a dark square in the bottom right.
          */}
      {/* Clear previous and redraw */}
      <rect width="100" height="100" fill="white" fillOpacity="0" /> {/* Reset */}
      {/* Main L-Shape Body (Light Teal) */}
      {/* Vertical part */}
      <rect x="35" y="15" width="50" height="80" rx="2" fill="#00C4B4" />
      {/* Horizontal part extension */}
      <rect x="15" y="45" width="70" height="50" rx="2" fill="#00C4B4" />
      {/* To make it seamless, we can use a path or just overlapping rects of same color.
              The image has a specific dark patch in the bottom right.
          */}
      {/* Redrawing with precise layering */}
      {/* 1. The large L-shape base */}
      <path d="M35 15 H85 V95 H35 V15 Z" fill="#00C4B4" />
      <path d="M15 45 H85 V95 H15 V45 Z" fill="#00C4B4" />
      {/* 2. The Dark Square Overlay (Bottom Right) */}
      <rect x="55" y="60" width="30" height="35" rx="4" fill="#00796B" fillOpacity="0.8" />
    </svg>
  )
}

export default AppLogo
