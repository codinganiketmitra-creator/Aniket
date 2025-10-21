import React from 'react';
import type { AuraState } from '../types';

interface AuraCircleProps {
  state: AuraState;
}

export const AuraCircle: React.FC<AuraCircleProps> = ({ state }) => {
  const getStateClasses = () => {
    switch (state) {
      case 'listening':
        return {
          svg: 'scale-110',
          group1: 'animate-rotate-fast',
          ring1: 'text-cyan-300',
          group2: 'animate-rotate-reverse-fast',
          ring2: 'text-teal-200',
          dot: 'text-teal-100',
          group3: 'animate-pulse-slow',
          ring3: 'text-sky-300',
          group4: 'animate-rotate-medium-2',
          ring4: 'text-cyan-400',
          group5: 'animate-rotate-reverse-slow-3',
          ring5: 'text-teal-300',
          markers: 'text-sky-500 opacity-100',
          filter: 'url(#glow-strong)',
        };
      case 'thinking':
        return {
          svg: 'scale-105',
          group1: 'animate-rotate-very-fast',
          ring1: 'text-cyan-400',
          group2: 'animate-rotate-reverse-very-fast',
          ring2: 'text-teal-300',
          dot: 'text-teal-200',
          group3: 'animate-pulse',
          ring3: 'text-sky-400',
          group4: 'animate-rotate-fast',
          ring4: 'text-cyan-500',
          group5: 'animate-rotate-reverse-medium',
          ring5: 'text-teal-400',
          markers: 'text-sky-400 opacity-100',
          filter: 'url(#glow-intense)',
        };
      case 'speaking':
         return {
          svg: 'scale-105',
          group1: 'animate-rotate-slow-1',
          ring1: 'text-teal-300',
          group2: 'animate-rotate-reverse-medium',
          ring2: 'text-cyan-400',
          dot: 'text-cyan-200',
          group3: 'animate-pulse-slower',
          ring3: 'text-sky-400',
          group4: 'animate-rotate-medium-1',
          ring4: 'text-cyan-500',
          group5: 'animate-rotate-reverse-slow-2',
          ring5: 'text-teal-400',
          markers: 'text-sky-600 opacity-80',
          filter: 'url(#glow-medium)',
        };
      case 'idle':
      default:
        return {
          svg: 'scale-100',
          group1: 'animate-rotate-slow-1',
          ring1: 'text-cyan-700',
          group2: 'animate-rotate-reverse-medium',
          ring2: 'text-teal-600',
          dot: 'text-teal-400',
          group3: 'animate-rotate-slow-2',
          ring3: 'text-sky-800',
          group4: 'animate-rotate-medium-1',
          ring4: 'text-cyan-800',
          group5: 'animate-rotate-reverse-slow-3',
          ring5: 'text-teal-900',
          markers: 'text-sky-900 opacity-60',
          filter: 'url(#glow-subtle)',
        };
    }
  };

  const classes = getStateClasses();

  return (
    <div className="relative w-[300px] h-[300px] md:w-[450px] md:h-[450px] flex items-center justify-center">
      <svg
        viewBox="0 0 200 200"
        className={`absolute w-full h-full transition-all duration-500 ease-in-out ${classes.svg}`}
        style={{ filter: classes.filter }}
      >
        <defs>
          <filter id="glow-subtle">
            <feGaussianBlur stdDeviation="1" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-medium">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
           <filter id="glow-strong">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
           <filter id="glow-intense">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Static HUD markers */}
        <g className={`transition-colors duration-500 ${classes.markers}`}>
            <path d="M 100 0 L 100 10 M 100 190 L 100 200 M 0 100 L 10 100 M 190 100 L 200 100" strokeWidth="0.75" stroke="currentColor" />
            <path d="M 30 30 L 20 20 M 170 30 L 180 20 M 30 170 L 20 180 M 170 170 L 180 180" strokeWidth="0.5" stroke="currentColor" />
        </g>
        
        {/* Group 1: Outer solid ring */}
        <g className={classes.group1} style={{ transformOrigin: 'center' }}>
          <circle cx="100" cy="100" r="95" strokeWidth="0.5" fill="none" className={`stroke-current transition-colors duration-500 ${classes.ring1}`} />
        </g>
        
        {/* New Group 4: Outer dashed ring */}
        <g className={classes.group4} style={{ transformOrigin: 'center' }}>
            <circle cx="100" cy="100" r="85" strokeWidth="0.5" strokeDasharray="1, 4" strokeLinecap="round" fill="none" className={`stroke-current transition-colors duration-500 ${classes.ring4}`} />
        </g>

        {/* Group 2: Inner dashed ring + dot */}
        <g className={classes.group2} style={{ transformOrigin: 'center' }}>
          <circle cx="100" cy="100" r="75" strokeWidth="0.75" strokeDasharray="2, 8" strokeLinecap="round" fill="none" className={`stroke-current transition-colors duration-500 ${classes.ring2}`} />
          <circle cx="100" cy="25" r="1.5" className={`fill-current transition-colors duration-500 ${classes.dot}`} />
        </g>
        
        {/* New Group 5: Innermost solid ring */}
        <g className={classes.group5} style={{ transformOrigin: 'center' }}>
            <circle cx="100" cy="100" r="65" strokeWidth="0.5" fill="none" className={`stroke-current transition-colors duration-500 ${classes.ring5}`} />
        </g>

        {/* Group 3: Outermost segmented ring (repositioned) */}
        <g className={classes.group3} style={{ transformOrigin: 'center' }}>
          <path d="M 100 2.5 a 97.5 97.5 0 0 1 0 195 a 97.5 97.5 0 0 1 0 -195" strokeWidth="0.75" strokeDasharray="80, 78" fill="none" className={`stroke-current transition-colors duration-500 ${classes.ring3}`} />
        </g>
      </svg>
      
      <style>{`
        @keyframes rotate-slow-1 { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes rotate-slow-2 { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
        @keyframes rotate-reverse-slow-3 { from { transform: rotate(-360deg); } to { transform: rotate(0deg); } }
        @keyframes rotate-medium-1 { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes rotate-medium-2 { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
        @keyframes rotate-reverse-medium { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes rotate-fast { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes rotate-reverse-fast { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes rotate-very-fast { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes rotate-reverse-very-fast { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes pulse-slow { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }
        @keyframes pulse-slower { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }

        .animate-rotate-slow-1 { animation: rotate-slow-1 60s linear infinite; }
        .animate-rotate-slow-2 { animation: rotate-slow-2 90s linear infinite; }
        .animate-rotate-reverse-slow-3 { animation: rotate-reverse-slow-3 75s linear infinite; }
        .animate-rotate-medium-1 { animation: rotate-medium-1 30s linear infinite; }
        .animate-rotate-medium-2 { animation: rotate-medium-2 45s linear infinite; }
        .animate-rotate-reverse-medium { animation: rotate-reverse-medium 25s linear infinite; }
        .animate-rotate-fast { animation: rotate-fast 8s linear infinite; }
        .animate-rotate-reverse-fast { animation: rotate-reverse-fast 8s linear infinite; }
        .animate-rotate-very-fast { animation: rotate-very-fast 4s linear infinite; }
        .animate-rotate-reverse-very-fast { animation: rotate-reverse-very-fast 4s linear infinite; }
        .animate-pulse-slow { animation: pulse-slow 2s infinite ease-in-out; }
        .animate-pulse-slower { animation: pulse-slower 3s infinite ease-in-out; }
      `}</style>
    </div>
  );
};
