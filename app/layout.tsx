import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'TalentBridge — Discover your potential', description: 'Explore your competencies and build your career direction.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body>{children}</body></html>; }
