
import React from 'react';

interface ResponseDisplayProps {
  text: string;
}

export const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ text }) => {
  return (
    <div className="animate-fade-in text-lg md:text-xl text-gray-300 leading-relaxed max-h-[200px] overflow-y-auto">
      <p>{text}</p>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
