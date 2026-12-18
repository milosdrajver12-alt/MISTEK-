import { useEffect, useState, type ReactNode } from 'react';
import { SiteChrome } from './SiteChrome';
import { useInquiry } from './useInquiry';
import { useNavigation } from './useNavigation';
import type { readRoute } from './workflow';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

function App({ initialRoute, initialYear }: { initialRoute: ReturnType<typeof readRoute>; initialYear: number }) {
  const [currentYear, setCurrentYear] = useState(initialYear);
  useEffect(() => setCurrentYear(new Date().getFullYear()), []);
  const { currentPath, picker, navigate } = useNavigation(initialRoute);
  const inquiry = useInquiry();

  let page: ReactNode;
  switch (currentPath) {
    case '/':
      page = <HomePage navigate={navigate} currentYear={currentYear} />;
      break;
    case '/usluge':
      page = <ServicesPage navigate={navigate} />;
      break;
    case '/portfolio':
      page = <PortfolioPage navigate={navigate} />;
      break;
    case '/cenovnik':
      page = <PricingPage navigate={navigate} picker={picker} />;
      break;
    case '/o-nama':
      page = <AboutPage navigate={navigate} />;
      break;
    case '/kontakt':
      page = <ContactPage navigate={navigate} inquiry={inquiry} />;
      break;
    default:
      page = <NotFoundPage navigate={navigate} />;
  }

  return (
    <SiteChrome currentPath={currentPath} navigate={navigate} currentYear={currentYear}>
      {page}
    </SiteChrome>
  );
}

export default App;
