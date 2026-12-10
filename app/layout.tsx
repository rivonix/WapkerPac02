import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_Thai, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import './workbench.css';
import './workspace-tools.css';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
});

const notoSansThai = Noto_Sans_Thai({
  variable: '--font-noto-thai',
  subsets: ['thai', 'latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://openpack-studio-packaging-cad.mandy-3443.chatgpt.site'),
  title: 'WapkerPac — Parametric Packaging CAD',
  applicationName: 'WapkerPac',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  description: 'Browser-native parametric dielines, panel-aware folding, artwork mapping, and production exports.',
  openGraph: {
    title: 'WapkerPac',
    siteName: 'WapkerPac',
    description: 'Parametric packaging CAD in your browser',
    type: 'website',
    url: '/',
    images: [{ url: '/wapkerpac-social.png', width: 1200, height: 630, alt: 'WapkerPac parametric packaging CAD' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WapkerPac',
    description: 'Parametric packaging CAD in your browser',
    images: ['/wapkerpac-social.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`dark ${plusJakarta.variable} ${notoSansThai.variable} ${jetbrainsMono.variable}`}>
      <body data-workbench="midnight" className="antialiased">
        {children}
      </body>
    </html>
  );
}
