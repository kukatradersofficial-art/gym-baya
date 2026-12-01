import React, {useRef, useState} from 'react';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({children, className = '', strength = 0.18}: MagneticProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({x: 0, y: 0});

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-8, Math.min(8, relX * strength)),
      y: Math.max(-6, Math.min(6, relY * strength)),
    });
  };

  const handleMouseLeave = () => {
    setOffset({x: 0, y: 0});
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 80ms ease-out',
      }}
      className={`inline-flex ${className}`}
    >
      {children}
    </div>
  );
}
