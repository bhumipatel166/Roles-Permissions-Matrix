import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';


export const metadata: Metadata = {
title: 'Permissions Matrix Admin',
description: 'Roles × Permissions Matrix Editor',
}


export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="en">
<body className="min-h-screen bg-white text-gray-900 antialiased">
<Providers>
<main className="p-4 md:p-8 max-w-[120rem] mx-auto">{children}</main>
</Providers>
</body>
</html>
)
}