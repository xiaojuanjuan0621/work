import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Wangjuan | Full Stack Developer & Designer Portfolio',
  description: '欢迎来到我的个人作品集网站。这里展示了我的最新项目、技术文章和设计作品。致力于打造高价值与极佳体验的数字产品。',
  keywords: 'Next.js, React, Supabase, Full Stack Developer, portfolio, 个人作品集, 独立开发, 网页设计',
  authors: [{ name: 'Wangjuan' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1.0,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <Header />
        <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingTop: '8rem' }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
