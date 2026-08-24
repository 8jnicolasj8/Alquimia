import React, { useEffect, useRef, useState } from 'react';

interface GlitchSectionProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const GlitchSection: React.FC<GlitchSectionProps> = ({ children, className = '', style }) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isGlitched, setIsGlitched] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Trigger 0.15s strobe flash & RGB shift glitch
            setIsGlitched(true);
            const timer = setTimeout(() => {
              setIsGlitched(false);
            }, 150);

            return () => clearTimeout(timer);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      className={`glitch-section-wrapper ${isGlitched ? 'active-glitch-strobe' : ''} ${className}`}
      style={{ position: 'relative', width: '100%', ...style }}
    >
      {isGlitched && (
        <>
          {/* Strobe flash overlay (mix-blend-mode: difference) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#ffffff',
              mixBlendMode: 'difference',
              pointerEvents: 'none',
              zIndex: 999,
              animation: 'strobeFlash 0.15s linear infinite'
            }}
          />
          {/* Horizontal RGB shift layer */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 998,
              boxShadow: 'inset 0 0 100px rgba(230, 0, 0, 0.8)',
              transform: 'translateX(4px)',
              filter: 'hue-rotate(90deg)'
            }}
          />
        </>
      )}
      {children}
    </div>
  );
};

export default GlitchSection;
