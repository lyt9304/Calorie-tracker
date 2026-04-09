import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '热量日记',
  description: '拍照记录每日饮食热量',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="mx-auto min-h-screen max-w-lg">
          {children}
        </div>
      </body>
    </html>
  )
}
