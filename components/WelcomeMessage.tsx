import React from 'react';

export const WelcomeMessage: React.FC = () => {
    return (
        <div className="text-center animate-fade-in">
            <h1 className="text-5xl font-thin text-gray-400">
                Welcome to <span className="font-normal text-cyan-300 text-glow-title">Aura</span>
            </h1>
            <style>{`
              .text-glow-title {
                text-shadow: 0 0 8px rgba(0, 255, 255, 0.6), 0 0 20px rgba(0, 255, 255, 0.4);
              }
              @keyframes fade-in {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .animate-fade-in {
                animation: fade-in 0.8s ease-out forwards;
              }
            `}</style>
        </div>
    );
}
