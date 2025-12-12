import React, { useEffect, useRef, useState } from 'react';

interface HyperbolaCanvasProps {
  a: number;
  b: number;
  isAnimating: boolean;
  isDistanceAnimating: boolean;
  isPaused: boolean;
}

const HyperbolaCanvas: React.FC<HyperbolaCanvasProps> = ({ a, b, isAnimating, isDistanceAnimating, isPaused }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 });
  const [progress, setProgress] = useState(0);
  
  // State for the moving point animation (t parameter value)
  const [pointT, setPointT] = useState(0);

  // Initial Draw Animation loop
  useEffect(() => {
    if (!isAnimating) {
      setProgress(0);
      return;
    }

    let start: number | null = null;
    const duration = 2000; // 2 seconds

    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const newProgress = Math.min(elapsed / duration, 1);
      
      setProgress(newProgress); // Ease out cubic

      if (newProgress < 1) {
        requestAnimationFrame(step);
      }
    };

    const handle = requestAnimationFrame(step);
    return () => cancelAnimationFrame(handle);
  }, [isAnimating, a, b]);


  // Distance Animation Loop
  useEffect(() => {
    if (!isDistanceAnimating) {
        setPointT(0);
        return;
    }

    // If paused, just stop the loop. The state `pointT` remains as is.
    if (isPaused) {
        return;
    }

    let animationFrameId: number;
    let lastTime: number | null = null;
    const speed = 0.8; // Speed of t parameter increase
    const maxT = 2.5; // Max parameter value before reset

    const animatePoint = (timestamp: number) => {
        if (!lastTime) lastTime = timestamp;
        const deltaTime = (timestamp - lastTime) / 1000; // seconds
        lastTime = timestamp;

        setPointT(prevT => {
            let nextT = prevT + speed * deltaTime;
            if (nextT > maxT) {
                return 0; // Loop back
            }
            return nextT;
        });

        animationFrameId = requestAnimationFrame(animatePoint);
    };

    animationFrameId = requestAnimationFrame(animatePoint);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isDistanceAnimating, isPaused]);


  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Coordinate System
  const scale = 40; // Pixels per unit
  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;

  const toScreen = (x: number, y: number) => ({
    x: centerX + x * scale,
    y: centerY - y * scale, // SVG y is down
  });

  // Generate Path Data for Hyperbola
  const generateBranch = (isRight: boolean) => {
    const points: string[] = [];
    const tMax = 2.5; // Parameter range for cosh/sinh
    const steps = 100;
    
    // Determine how much of the curve to show based on progress
    const currentTMax = tMax * progress; 

    for (let i = -steps; i <= steps; i++) {
        const t = (i / steps) * currentTMax;
        
        // Parametric form: x = a*cosh(t), y = b*sinh(t)
        const mathX = (isRight ? 1 : -1) * a * Math.cosh(t);
        const mathY = b * Math.sinh(t);
        
        const screen = toScreen(mathX, mathY);
        points.push(`${i === -steps ? 'M' : 'L'} ${screen.x.toFixed(2)} ${screen.y.toFixed(2)}`);
    }
    return points.join(' ');
  };

  const rightBranchPath = generateBranch(true);
  const leftBranchPath = generateBranch(false);

  // Asymptote calculation
  // y = (b/a)x  =>  bx - ay = 0
  const asymp1s = toScreen(-10, -(b/a)*10);
  const asymp1e = toScreen(10, (b/a)*10);
  const asymp2s = toScreen(-10, (b/a)*10);
  const asymp2e = toScreen(10, -(b/a)*10);

  // Box coordinates
  const boxTopRight = toScreen(a, b);
  const boxBottomRight = toScreen(a, -b);
  const boxBottomLeft = toScreen(-a, -b);
  const boxTopLeft = toScreen(-a, b);

  // --- Dynamic Point Calculations ---
  // We use pointT to determine the position of the moving point P
  const px = a * Math.cosh(pointT);
  const py = b * Math.sinh(pointT);
  const P = toScreen(px, py);

  // Calculate Projection Q onto Asymptote y = (b/a)x
  // Line direction vector v = (a, b). 
  // Q is projection of vector P onto v: Q = (P . v / |v|^2) * v
  // Note: P and Q are relative to origin (0,0) in math coordinates
  const dotProduct = px * a + py * b;
  const magSq = a*a + b*b;
  const k = dotProduct / magSq;
  const qx = k * a;
  const qy = k * b;
  const Q = toScreen(qx, qy);

  // Distance value
  // Distance from point (px, py) to line bx - ay = 0 is |b*px - a*py| / sqrt(a^2 + b^2)
  const mathDist = Math.abs(b * px - a * py) / Math.sqrt(a*a + b*b);


  // Grid Lines
  const renderGrid = () => {
    const lines = [];
    const limitX = Math.ceil(centerX / scale);
    const limitY = Math.ceil(centerY / scale);

    for (let i = -limitX; i <= limitX; i++) {
        const p1 = toScreen(i, -limitY);
        const p2 = toScreen(i, limitY);
        const isAxis = i === 0;
        lines.push(
            <line 
                key={`v${i}`} 
                x1={p1.x} y1={0} 
                x2={p2.x} y2={dimensions.height} 
                stroke={isAxis ? "#1e293b" : "#e5e7eb"} 
                strokeWidth={isAxis ? 2 : 1}
            />
        );
        if (i !== 0 && i % 2 === 0) {
           const labelPos = toScreen(i, 0);
           lines.push(
               <text 
                key={`tx${i}`} 
                x={labelPos.x} 
                y={centerY + 20} 
                textAnchor="middle" 
                className="text-xs fill-slate-400 font-mono select-none"
               >{i}</text>
           )
        }
    }
    for (let i = -limitY; i <= limitY; i++) {
        const p1 = toScreen(-limitX, i);
        const p2 = toScreen(limitX, i);
        const isAxis = i === 0;
        lines.push(
            <line 
                key={`h${i}`} 
                x1={0} y1={p1.y} 
                x2={dimensions.width} y2={p2.y} 
                stroke={isAxis ? "#1e293b" : "#e5e7eb"} 
                strokeWidth={isAxis ? 2 : 1}
            />
        );
         if (i !== 0 && i % 2 === 0) {
            const labelPos = toScreen(0, i);
            lines.push(
                <text 
                 key={`ty${i}`} 
                 x={centerX - 15} 
                 y={labelPos.y + 4} 
                 textAnchor="end" 
                 className="text-xs fill-slate-400 font-mono select-none"
                >{i}</text>
            )
         }
    }
    return lines;
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-slate-50 relative overflow-hidden">
        {/* Background Grid CSS Pattern */}
        <div className="absolute inset-0 bg-grid-pattern opacity-50 pointer-events-none" />
        
        {/* Info Box for Dynamic Values */}
        {isDistanceAnimating && (
           <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg border border-indigo-100 w-48 transition-all duration-300">
               <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-2 border-b border-indigo-100 pb-1">Real-time Data</h3>
               <div className="space-y-2 font-mono text-sm">
                   <div className="flex justify-between items-center">
                       <span className="text-slate-500">x:</span>
                       <span className="font-bold text-slate-800">{px.toFixed(2)}</span>
                   </div>
                   <div className="flex justify-between items-center">
                       <span className="text-slate-500">Distance:</span>
                       <span className="font-bold text-green-600 bg-green-50 px-1 rounded">{mathDist.toFixed(4)}</span>
                   </div>
               </div>
           </div>
        )}

        <svg width="100%" height="100%" className="relative z-10">
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#1e293b" />
                </marker>
            </defs>

            {/* Coordinate Grid */}
            <g>{renderGrid()}</g>

            {/* Axes Labels */}
            <text x={dimensions.width - 20} y={centerY - 10} className="font-bold fill-slate-700">x</text>
            <text x={centerX + 10} y={20} className="font-bold fill-slate-700">y</text>

            <g transform={`translate(0,0)`} style={{ opacity: Math.min(progress * 2, 1) }}>
                {/* Asymptotes (Dashed Lines) */}
                <line x1={asymp1s.x} y1={asymp1s.y} x2={asymp1e.x} y2={asymp1e.y} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />
                <line x1={asymp2s.x} y1={asymp2s.y} x2={asymp2e.x} y2={asymp2e.y} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />

                {/* Construction Rectangle */}
                <path 
                    d={`M ${boxTopRight.x} ${boxTopRight.y} L ${boxBottomRight.x} ${boxBottomRight.y} L ${boxBottomLeft.x} ${boxBottomLeft.y} L ${boxTopLeft.x} ${boxTopLeft.y} Z`}
                    fill="rgba(59, 130, 246, 0.05)"
                    stroke="#3b82f6"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="transition-all duration-300"
                />
                
                {/* Vertex Points */}
                <circle cx={toScreen(a, 0).x} cy={toScreen(a, 0).y} r="4" fill="#ef4444" />
                <circle cx={toScreen(-a, 0).x} cy={toScreen(-a, 0).y} r="4" fill="#ef4444" />
                
                {/* Parameter Labels */}
                <text x={toScreen(a/2, -0.5).x} y={toScreen(a/2, -0.5).y} className="text-xs fill-blue-600 font-bold">a={a}</text>
                <text x={toScreen(a + 0.2, b/2).x} y={toScreen(a + 0.2, b/2).y} className="text-xs fill-blue-600 font-bold">b={b}</text>
            </g>

            {/* The Hyperbola Curves */}
            <path d={rightBranchPath} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
            <path d={leftBranchPath} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />

            {/* Animation Elements (Point and Distance Line) */}
            {isDistanceAnimating && (
                <g>
                    {/* The Distance Line Segment */}
                    <line 
                        x1={P.x} y1={P.y} 
                        x2={Q.x} y2={Q.y} 
                        stroke="#16a34a" 
                        strokeWidth="2" 
                        strokeDasharray="4 2" 
                    />
                    
                    {/* The Moving Point on Hyperbola */}
                    <circle cx={P.x} cy={P.y} r="6" fill="#ef4444" stroke="white" strokeWidth="2" />
                    
                    {/* The Projection Point on Asymptote */}
                    <circle cx={Q.x} cy={Q.y} r="4" fill="#16a34a" />

                    {/* Small distance text near the midpoint of the green line */}
                    <text 
                        x={(P.x + Q.x) / 2 + 10} 
                        y={(P.y + Q.y) / 2} 
                        className="text-xs font-bold fill-green-700 bg-white"
                        style={{ textShadow: "0px 0px 4px white" }}
                    >
                        d ≈ {mathDist.toFixed(3)}
                    </text>
                </g>
            )}

        </svg>
    </div>
  );
};

export default HyperbolaCanvas;