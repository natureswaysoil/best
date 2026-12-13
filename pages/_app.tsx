import { AppProps } from 'next/app';
import { Analytics } from '@vercel/analytics/next';
import MetaPixel from '../components/MetaPixel';
import MarketingAnalytics from '../components/MarketingAnalytics';
import { useRouter } from 'next/router';
import '../styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  const { pathname } = useRouter();
  const privatePage = pathname === '/admin' || pathname.startsWith('/admin/');
  return (
    <>
      <Component {...pageProps} />
      {!privatePage && <>
        <Analytics />
        <MetaPixel />
        <MarketingAnalytics />
      </>}
    </>
  );
}
