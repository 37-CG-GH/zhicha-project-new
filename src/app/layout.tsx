import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import { FontPreload } from '@/components/font-preload';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '知差 - 井冈山大学信息平台',
    template: '%s | 知差',
  },
  description:
    '井冈山大学表白墙，匿名表白，勇敢说爱。支持发布表白、点赞、评论，分类包括暗恋、告白、脱单等。',
  keywords: [
    '井冈山大学',
    '表白墙',
    '校园表白',
    '暗恋',
    '告白',
    '脱单',
    '大学生活',
  ],
  // icons: {
  //   icon: '',
  // },
  openGraph: {
    title: '井冈山大学表白墙',
    description:
      '井冈山大学表白墙，匿名表白，勇敢说爱。',
    url: 'https://jgsu.edu.cn',
    siteName: '井冈山大学表白墙',
    locale: 'zh_CN',
    type: 'website',
  },
  // twitter: {
  //   card: 'summary_large_image',
  //   title: 'Coze Code | Your AI Engineer is Here',
  //   description:
  //     'Build and deploy full-stack applications through AI conversation. No env setup, just flow.',
  //   // images: [''],
  // },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        <FontPreload />
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
