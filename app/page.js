import { getImageProps } from 'next/image';
import illustration from '../public/demolicao.webp';
import Celebration from './celebration';

const { props: imageProps } = getImageProps({
  src: illustration,
  alt: 'Uma escavadeira amarela demolindo o painel de tarefas da página inicial do Ritmo.',
  sizes: 'min(calc(100vw - 32px), 980px, 112vh)',
  loading: 'eager',
  fetchPriority: 'high',
});

export default function Home() {
  return (
    <main>
      <Celebration />
      <div className="brand"><span aria-hidden="true">r</span>ritmo</div>
      <h1>Em construção</h1>
      <p>Estamos trabalhando para trazer uma experiencia reformula incrivel para vocês</p>
      <img {...imageProps} />
    </main>
  );
}
