'use client';

import { lazy, Suspense, useEffect, useState } from 'react';

const Confetti = lazy(() => import('react-confetti'));

export default function Celebration() {
  const [size, setSize] = useState(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function resize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [finished]);

  if (finished || !size) return null;

  return (
    <Suspense fallback={null}>
      <Confetti
        {...size}
        aria-hidden="true"
        style={{ position: 'fixed' }}
        onConfettiComplete={() => setFinished(true)}
        recycle={false}
        numberOfPieces={180}
        colors={['#477c68', '#ffb523', '#ff7645', '#77bdad', '#8c83de']}
      />
    </Suspense>
  );
}
