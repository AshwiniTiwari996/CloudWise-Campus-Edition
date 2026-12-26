import './globals.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'ABES CloudWise | Campus Cloud Observatory',description:'An explainable cloud planning and elasticity lab for ABES campus workloads.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
