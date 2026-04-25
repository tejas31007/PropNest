import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/shared/Navbar';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/components/providers/AuthProvider';

const jakarta = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PropNest | Broker-Free Real Estate India',
  description: 'Connect directly with verified builders and owners for properties across India.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.className} bg-gradient-to-tr from-[#B1E3FF] to-[#FFE0AE] min-h-screen text-[#111827] antialiased`}>
        <AuthProvider>
          <Navbar />
          {children}
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </body>
    </html>
  );
}
