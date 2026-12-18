import React, { useEffect, useRef } from 'react';

const FACES = ['front', 'back', 'right', 'left', 'top', 'bottom'];

const CUBES = [
  { size: 90, left: '8%',  top: '14%', z: -200, dur: 22, delay: 0 },
  { size: 60, left: '82%', top: '10%', z: -80,  dur: 18, delay: -4 },
  { size: 130, left: '72%', top: '62%', z: -320, dur: 30, delay: -9 },
  { size: 50, left: '30%', top: '78%', z: 40,   dur: 16, delay: -2 },
  { size: 75, left: '92%', top: '85%', z: -140, dur: 24, delay: -12 },
  { size: 40, left: '52%', top: '6%',  z: 120,  dur: 14, delay: -6 },
];

export function Cube({ size, className = '' }) {
  return (
    <div className={`cube ${className}`} style={{ '--s': `${size}px` }}>
      {FACES.map((f) => (
        <span key={f} className={`face ${f}`} />
      ))}
    </div>
  );
}

// Fixed background of floating cubes that parallax with the mouse.
export default function Scene3D() {
  const ref = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      const el = ref.current;
      if (!el) return;
      el.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="scene" ref={ref} aria-hidden="true">
      <div className="scene-inner">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        {CUBES.map((c, i) => (
          <div
            key={i}
            className="floater"
            style={{
              left: c.left,
              top: c.top,
              transform: `translateZ(${c.z}px)`,
              animationDuration: `${c.dur}s`,
              animationDelay: `${c.delay}s`,
            }}
          >
            <Cube size={c.size} />
          </div>
        ))}
      </div>
    </div>
  );
}