import React from 'react';

interface MathControlsProps {
  a: number;
  b: number;
  setA: (val: number) => void;
  setB: (val: number) => void;
  isDistanceAnimating: boolean;
  setIsDistanceAnimating: (val: boolean) => void;
  isPaused: boolean;
  setIsPaused: (val: boolean) => void;
}

const MathControls: React.FC<MathControlsProps> = ({ 
  a, b, setA, setB, 
  isDistanceAnimating, setIsDistanceAnimating,
  isPaused, setIsPaused 
}) => {
  return (
    <div className="flex flex-col gap-6">
      
      {/* Simulation Toggle & Pause */}
      <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex flex-col gap-3">
         <div className="flex items-center justify-between">
             <div>
                <div className="font-semibold text-indigo-900">Distance Simulation</div>
                <div className="text-xs text-indigo-600 mt-0.5">Show point & distance</div>
             </div>
             <button 
                onClick={() => {
                    setIsDistanceAnimating(!isDistanceAnimating);
                    if (isDistanceAnimating) setIsPaused(false); // Reset pause when turning off
                }}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${isDistanceAnimating ? 'bg-indigo-600' : 'bg-slate-300'}`}
             >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out ${isDistanceAnimating ? 'translate-x-6' : 'translate-x-1'}`}
                />
             </button>
         </div>

         {isDistanceAnimating && (
            <button
                onClick={() => setIsPaused(!isPaused)}
                className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 border ${
                    isPaused 
                    ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700' 
                    : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50'
                }`}
            >
                {isPaused ? (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        Resume Animation
                    </>
                ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                        Pause Animation
                    </>
                )}
            </button>
         )}
      </div>

      {/* Parameter A Control */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="param-a" className="font-medium text-slate-700">Parameter <span className="text-math-blue font-serif italic font-bold">a</span> (Horizontal)</label>
          <span className="bg-slate-100 text-slate-800 px-2 py-1 rounded text-sm font-mono border border-slate-200">{a}</span>
        </div>
        <input
          id="param-a"
          type="range"
          min="1"
          max="8"
          step="0.1"
          value={a}
          onChange={(e) => setA(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-math-blue focus:outline-none focus:ring-2 focus:ring-math-blue/50"
        />
        <div className="flex justify-between text-xs text-slate-400 font-mono">
           <span>1</span>
           <span>8</span>
        </div>
      </div>

      {/* Parameter B Control */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="param-b" className="font-medium text-slate-700">Parameter <span className="text-math-blue font-serif italic font-bold">b</span> (Vertical)</label>
          <span className="bg-slate-100 text-slate-800 px-2 py-1 rounded text-sm font-mono border border-slate-200">{b}</span>
        </div>
        <input
          id="param-b"
          type="range"
          min="1"
          max="8"
          step="0.1"
          value={b}
          onChange={(e) => setB(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-math-blue focus:outline-none focus:ring-2 focus:ring-math-blue/50"
        />
        <div className="flex justify-between text-xs text-slate-400 font-mono">
           <span>1</span>
           <span>8</span>
        </div>
      </div>

    </div>
  );
};

export default MathControls;