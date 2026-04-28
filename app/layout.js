import './globals.css';

export const metadata = {
  title: 'GC Manager — Game Center',
  description: 'Logiciel de gestion de salle de jeux vidéo',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
