import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/layout/Header';
import Navigation from '@/components/layout/Navigation';
import ToastContainer from '@/components/common/Toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'IIM Sambalpur | Digital Leave Management Portal',
  description:
    'End-to-End Digital Leave Management System for IIM Sambalpur with Parent Email AI Verification, Multi-Tier Institutional Approvals, and Real-Time Gate Pass Scanning.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-100/70 min-h-screen flex flex-col antialiased text-slate-900`}>
        <AuthProvider>
          <Header />
          <Navigation />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
              <div>
                <p className="font-bold text-white text-sm">Indian Institute of Management Sambalpur</p>
                <p className="text-slate-400 mt-0.5">
                  Permanent Campus, Basantpur, Gosala, Sambalpur, Odisha - 768025, India
                </p>
              </div>
              <div className="text-slate-500 text-[11px]">
                <p>Digital Outpass & Campus Leave Security System</p>
                <p className="mt-0.5">Powered by Next.js 14, Supabase, Google Gemini Flash & Resend</p>
              </div>
            </div>
          </footer>
          <ToastContainer />
        </AuthProvider>
      </body>
    </html>
  );
}
