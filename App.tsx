import React, { useState } from 'react';
import HyperbolaCanvas from './components/HyperbolaCanvas';
import MathControls from './components/MathControls';

const App: React.FC = () => {
  // Default values based on the image: x^2/9 - y^2/4 = 1 -> a=3, b=2
  const [a, setA] = useState<number>(3);
  const [b, setB] = useState<number>(2);
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [isDistanceAnimating, setIsDistanceAnimating] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const handleReset = () => {
    setIsAnimating(false);
    setTimeout(() => setIsAnimating(true), 10);
    // Optionally reset distance animation too, or keep it running
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 text-slate-900 font-sans">
      <header className="w-full bg-white border-b border-slate-200 p-4 shadow-sm z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-math-red rounded-lg flex items-center justify-center text-white font-bold font-serif italic">
              H
            </div>
            <h1 className="text-xl font-bold tracking-tight">Hyperbola Visualizer</h1>
          </div>
          <a 
            href="https://github.com/google/genai" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            Mathematical Animation
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8 gap-8 flex flex-col lg:flex-row">
        
        {/* Left Side: Canvas */}
        <div className="flex-1 flex flex-col min-h-[400px] lg:min-h-[600px] bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden relative">
          <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-sm border border-slate-200 pointer-events-none">
             <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Equation</h2>
             <div className="text-2xl font-mono font-bold text-slate-800 flex items-center gap-2">
                <div className="flex flex-col items-center">
                  <span>x²</span>
                  <div className="w-full h-px bg-slate-800"></div>
                  <span className="text-math-red">{(a * a).toFixed(0)}</span>
                </div>
                <span>-</span>
                <div className="flex flex-col items-center">
                  <span>y²</span>
                  <div className="w-full h-px bg-slate-800"></div>
                  <span className="text-math-red">{(b * b).toFixed(0)}</span>
                </div>
                <span>=</span>
                <span>1</span>
             </div>
          </div>
          
          <HyperbolaCanvas 
            a={a} 
            b={b} 
            isAnimating={isAnimating} 
            isDistanceAnimating={isDistanceAnimating}
            isPaused={isPaused}
          />
        </div>

        {/* Right Side: Controls */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-math-blue"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="6.34" y1="17.66" x2="4.93" y2="19.07"/><line x1="19.07" y1="4.93" x2="17.66" y2="6.34"/></svg>
              Parameters
            </h3>
            
            <MathControls 
              a={a} 
              b={b} 
              setA={setA} 
              setB={setB} 
              isDistanceAnimating={isDistanceAnimating}
              setIsDistanceAnimating={setIsDistanceAnimating}
              isPaused={isPaused}
              setIsPaused={setIsPaused}
            />

            <div className="mt-8 pt-6 border-t border-slate-100">
               <button
                onClick={handleReset}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-all active:scale-95 flex items-center justify-center gap-2"
               >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                Replay Drawing
               </button>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-sm text-slate-700">
            <h4 className="font-bold text-blue-900 mb-2">Properties</h4>
            <ul className="space-y-2">
              <li className="flex justify-between">
                <span>Semi-major axis (a):</span>
                <span className="font-mono font-bold">{a}</span>
              </li>
              <li className="flex justify-between">
                <span>Semi-minor axis (b):</span>
                <span className="font-mono font-bold">{b}</span>
              </li>
              <li className="flex justify-between">
                <span>Asymptotes:</span>
                <span className="font-mono">y = ±{(b/a).toFixed(2)}x</span>
              </li>
              <li className="flex justify-between">
                <span>Vertices:</span>
                <span className="font-mono">(±{a}, 0)</span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;