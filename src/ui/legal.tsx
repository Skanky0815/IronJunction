import { createRoot } from 'react-dom/client';
import { Footer, Header } from './landing/SiteLayout';

createRoot(document.getElementById('site-header')!).render(
  <Header home="./" />,
);
createRoot(document.getElementById('site-footer')!).render(<Footer />);
