import './globals.css';
import {AuthProvider} from '../components/auth';
export const metadata={title:'BookSpace | Publishing catalog',description:'A modern publishing catalog workspace'};
export default function RootLayout({children}){return <html lang="en"><body><AuthProvider>{children}</AuthProvider></body></html>;}
