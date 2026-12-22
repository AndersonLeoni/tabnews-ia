'use client';

import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';

function Celebration() {
  const [size, setSize] = useState(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function resize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return size && (
    <Confetti
      {...size}
      aria-hidden="true"
      style={{ position: 'fixed' }}
      recycle={false}
      numberOfPieces={180}
      colors={['#477c68', '#ffb523', '#ff7645', '#77bdad', '#8c83de']}
    />
  );
}

export default function Home() {
  return (
    <main>
      <Celebration />
      <div className="brand"><span aria-hidden="true">r</span>ritmo</div>
      <h1>Em construção</h1>
      <p>Estamos trabalhando para trazer uma experiencia reformula incrivel para vocês</p>
      <img
        src="/demolicao.webp"
        width="1774"
        height="887"
        alt="Uma escavadeira amarela demolindo o painel de tarefas da página inicial do Ritmo."
      />
    </main>
  );
}
