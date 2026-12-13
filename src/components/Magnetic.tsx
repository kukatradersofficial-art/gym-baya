import React from 'react';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Lightweight hover wrapper (zero per-button mousemove springs or layout reads).
 */
export function Magnetic({children, className = ''}: MagneticProps) {
  return <div className={`inline-flex ${className}`}>{children}</div>;
}
