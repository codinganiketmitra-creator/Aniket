import React, { forwardRef } from 'react';

interface CommandInputProps {
  inputText: string;
  onInputChange: (value: string) => void;
  isListening: boolean;
  onListenClick: () => void;
  onSubmit: () => void;
  disabled: boolean;
  isWakeWordEnabled: boolean;
}

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(({
  inputText,
  onInputChange,
  isListening,
  onListenClick,
  onSubmit,
  disabled,
  isWakeWordEnabled
}, ref) => {

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      onSubmit();
    }
  };

  const baseClasses = "flex items-center w-full bg-gray-900/50 backdrop-blur-sm border rounded-full p-2 transition-all duration-300";
  const idleClasses = "border-gray-700 focus-within:border-cyan-500 focus-within:shadow-lg focus-within:shadow-cyan-500/20";
  const listeningClasses = "border-cyan-400 animate-glow-border";
  
  return (
    <>
    <style>{`
      @keyframes glow-border {
        0%, 100% { 
          border-color: #22d3ee; /* cyan-400 */
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.4);
        }
        50% { 
          border-color: #67e8f9; /* cyan-300 */
          box-shadow: 0 0 25px rgba(6, 182, 212, 0.8);
        }
      }
      .animate-glow-border {
        animation: glow-border 1.5s infinite ease-in-out;
      }
    `}</style>
    <div className={`${baseClasses} ${isListening ? listeningClasses : idleClasses}`}>
      <input
        ref={ref}
        type="text"
        value={inputText}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isWakeWordEnabled ? "Type a command or say 'Hey Aura'..." : "Click the mic to activate Aura"}
        disabled={disabled}
        className="flex-grow bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none px-4"
      />
      <div className="flex-shrink-0">
        {inputText.trim() ? (
            <button
              onClick={onSubmit}
              disabled={disabled}
              className={`p-3 rounded-full transition-all duration-300 bg-cyan-600 hover:bg-cyan-500 text-gray-100 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-label="Send message"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          ) : (
            <button
              onClick={onListenClick}
              disabled={disabled && !isListening}
              className={`p-3 rounded-full transition-all duration-300 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-gray-100'
              } ${disabled && !isListening ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-label="Activate voice command"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
          )
        }
      </div>
    </div>
    </>
  );
});