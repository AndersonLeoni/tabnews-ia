import './globals.css';

export const metadata = {
  title: 'Ritmo — um passo de cada vez',
  description: 'Um espaço simples para organizar o dia e manter o foco, uma tarefa de cada vez.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
