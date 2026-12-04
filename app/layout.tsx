import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'رد ذكي | RaddAI',
    template: '%s | رد ذكي',
  },
  description:
    'اجاوب على عملائك على فيسبوك وإنستجرام بالعامية المصرية — موظف خدمة عملاء ذكي بيرد فوراً، بيعرف عن بيزنسك بالظبط، ومبيألفش أي معلومة.',
};

/**
 * Applies the saved (or system-preferred) theme before first paint
 * so there is no flash of the wrong color scheme.
 */
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('raddai-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var dark = stored ? stored === 'dark' : prefersDark;
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}