import './globals.css';

export const metadata = {
  title: 'Ritmo — Em construção',
  description: 'Estamos reformulando a página inicial do Ritmo.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
