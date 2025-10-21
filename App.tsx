import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuraCircle } from './components/AuraCircle';
import { CommandInput } from './components/CommandInput';
import { ResponseDisplay } from './components/ResponseDisplay';
import { LoadingIndicator } from './components/LoadingIndicator';
import { ErrorMessage } from './components/ErrorMessage';
import { WelcomeMessage } from './components/WelcomeMessage';
import { ImageDisplay } from './components/ImageDisplay'; // Import the new component
import { generateContent } from './services/geminiService';
import type { AuraState, ResponseContent } from './types';

// Add type definitions for the Web Speech API to fix TypeScript errors.
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognition {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  onstart: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
    AudioContext: typeof AudioContext;
    webkitAudioContext: typeof AudioContext;
  }
}

// Audio context for activation sound
let audioContext: AudioContext | null = null;
const playActivationSound = () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    const context = audioContext;
    
    // First tone
    const oscillator1 = context.createOscillator();
    const gainNode1 = context.createGain();
    oscillator1.type = 'sine';
    oscillator1.frequency.setValueAtTime(600, context.currentTime);
    gainNode1.gain.setValueAtTime(0, context.currentTime);
    gainNode1.gain.linearRampToValueAtTime(0.2, context.currentTime + 0.05);
    gainNode1.gain.linearRampToValueAtTime(0, context.currentTime + 0.1);
    oscillator1.connect(gainNode1);
    gainNode1.connect(context.destination);
    
    // Second tone
    const oscillator2 = context.createOscillator();
    const gainNode2 = context.createGain();
    oscillator2.type = 'sine';
    oscillator2.frequency.setValueAtTime(800, context.currentTime + 0.1);
    gainNode2.gain.setValueAtTime(0, context.currentTime + 0.1);
    gainNode2.gain.linearRampToValueAtTime(0.2, context.currentTime + 0.15);
    gainNode2.gain.linearRampToValueAtTime(0, context.currentTime + 0.2);
    oscillator2.connect(gainNode2);
    gainNode2.connect(context.destination);

    oscillator1.start();
    oscillator1.stop(context.currentTime + 0.1);
    oscillator2.start(context.currentTime + 0.1);
    oscillator2.stop(context.currentTime + 0.2);
};


const App: React.FC = () => {
  const [auraState, setAuraState] = useState<AuraState>('idle');
  const [inputText, setInputText] = useState('');
  const [responseContent, setResponseContent] = useState<ResponseContent>({ type: null, data: null });
  const [error, setError] = useState<string | null>(null);
  const [isWakeWordEngineUnlocked, setWakeWordEngineUnlocked] = useState(false);

  const commandRecognitionRef = useRef<SpeechRecognition | null>(null);
  const wakeWordRecognitionRef = useRef<SpeechRecognition | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const stopWakeWordRecognition = useCallback(() => {
    if (wakeWordRecognitionRef.current) {
      wakeWordRecognitionRef.current.onend = null; // Prevent restart loop
      wakeWordRecognitionRef.current.stop();
      wakeWordRecognitionRef.current = null;
    }
  }, []);

  const handleSubmit = async (prompt: string) => {
    if (!prompt.trim()) return;

    // User interaction has occurred, unlock the wake word engine
    if (!isWakeWordEngineUnlocked) setWakeWordEngineUnlocked(true);

    setAuraState('thinking');
    setError(null);
    setResponseContent({ type: null, data: null });
    
    try {
      const response = await generateContent(prompt);
      setResponseContent(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setAuraState('speaking');
      setTimeout(() => setAuraState('idle'), 300); // Transition from speaking to idle
      setInputText('');
    }
  };

  const handleListen = useCallback(() => {
    // User interaction has occurred, unlock the wake word engine
    if (!isWakeWordEngineUnlocked) setWakeWordEngineUnlocked(true);
    
    playActivationSound(); // Play feedback sound
    
    stopWakeWordRecognition();

    if (auraState === 'listening') {
      commandRecognitionRef.current?.stop();
      setAuraState('idle');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setAuraState('listening');
      setError(null);
      setResponseContent({ type: null, data: null });
      inputRef.current?.focus(); // Focus the input element
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
      handleSubmit(transcript);
    };

    recognition.onerror = (event) => {
      setError(`Speech recognition error: ${event.error}`);
      setAuraState('idle');
    };

    recognition.onend = () => {
      // FIX: Use functional update to avoid stale state and TypeScript narrowing issue.
      // This correctly transitions from 'listening' to 'idle' if recognition
      // stops without a result (e.g., timeout).
      setAuraState(currentState => {
        if (currentState === 'listening') {
          return 'idle';
        }
        return currentState;
      });
    };
    
    recognition.start();
    commandRecognitionRef.current = recognition;
  }, [auraState, stopWakeWordRecognition, isWakeWordEngineUnlocked]);

  const startWakeWordRecognition = useCallback(() => {
    if (wakeWordRecognitionRef.current || (window.SpeechRecognition || window.webkitSpeechRecognition) === undefined) {
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('')
        .toLowerCase();

      if (transcript.includes('hey aura')) {
        console.log("Wake word detected!");
        recognition.onend = null; // Prevent restart
        recognition.stop();
        handleListen();
      }
    };

    recognition.onerror = (event) => {
        console.error('Wake word recognition error:', event.error);
        if (event.error === 'no-speech' || event.error === 'network' || event.error === 'not-allowed') {
            // Ignore common, non-fatal errors or permission errors which are handled by the unlock flow
        }
    };
    
    recognition.onend = () => {
        // The ref will be null if it was stopped manually, so this check prevents an unwanted restart.
        if (wakeWordRecognitionRef.current) {
             console.log('Wake word listener stopped unexpectedly, restarting...');
             wakeWordRecognitionRef.current.start();
        }
    };
    
    try {
      wakeWordRecognitionRef.current = recognition;
      recognition.start();
      console.log('Wake word listener started.');
    } catch(e) {
      console.error("Could not start wake word listener:", e);
      wakeWordRecognitionRef.current = null;
    }

  }, [handleListen]);

  useEffect(() => {
    if (auraState === 'idle' && !responseContent.data && !error && isWakeWordEngineUnlocked) {
        startWakeWordRecognition();
    } else {
        stopWakeWordRecognition();
    }
    
    return () => {
      stopWakeWordRecognition();
      commandRecognitionRef.current?.abort();
    };
  }, [auraState, responseContent, error, startWakeWordRecognition, stopWakeWordRecognition, isWakeWordEngineUnlocked]);

  return (
    <>
    <style>{`
      body {
        background-color: #000;
        background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cGF0dGVybiBpZD0icGF0dCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiPjxwYXRoIGQ9Ik0wLDEwIEgwLDBIMTAgTTUwLDM1IEg0NSBNOTAsMTAwIFY5NSBNMCw2MCBIMTUiIHN0cm9rZT0iIzAzYThhOCIgc3Ryb2tlLXdpZHRoPSIwLjUiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMTAwLDYwIFY1MCBNMCw0MCBWMzAgTTEwLDgwIEg1IE0yMCwzMCBIMzAiIHN0cm9rZT0iIzAzYThhOCIgc3Ryb2tlLXdpZHRoPSIwLjUiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMTAsNzAgVjYwIE01MCw1MCBWNDAgTTMwLDMwIFYyMCBNODAsMTAgVjAiIHN0cm9rZT0iIzAzYThhOCIgc3Ryb2tlLXdpZHRoPSIwLjUiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIyIiBmaWxsPSIjMGFmZmZmIi8+PGNpcmNsZSBjeD0iMjAiIGN5PSI4MCIgcj0iMSIgZmlsbD0iIzBhZmZmZiIvPjxjaXJjbGUgY3g9IjkwIiBjeT0iMzAiIHI9IjEiIGZpbGw9IiMwYWZmZmYiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjcGF0dCkiIG9wYWNpdHk9IjAuNSIvPjwvc3ZnPg==');
        background-size: auto;
        background-position: center;
      }
    `}</style>
    <div className="flex flex-col items-center justify-center min-h-screen bg-black/50 text-white font-sans p-4 overflow-hidden">
        <div className="w-full max-w-4xl flex-grow flex flex-col items-center justify-center relative">
            <AuraCircle state={auraState} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full px-8 text-center">
                {auraState === 'thinking' && <LoadingIndicator />}
                {responseContent.data && auraState !== 'thinking' && (
                  <>
                    {responseContent.type === 'text' && <ResponseDisplay text={responseContent.data} />}
                    {responseContent.type === 'image' && <ImageDisplay src={responseContent.data} />}
                  </>
                )}
                {error && <ErrorMessage message={error} />}
                {auraState === 'idle' && !responseContent.data && !error && <WelcomeMessage />}
            </div>
        </div>
        <div className="w-full max-w-xl p-4 sticky bottom-0">
            <CommandInput
            ref={inputRef}
            inputText={inputText}
            onInputChange={setInputText}
            isListening={auraState === 'listening'}
            onListenClick={handleListen}
            onSubmit={() => handleSubmit(inputText)}
            disabled={auraState === 'thinking'}
            isWakeWordEnabled={isWakeWordEngineUnlocked}
            />
        </div>
    </div>
    </>
  );
};

export default App;