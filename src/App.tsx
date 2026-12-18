import type { ReactNode } from 'react';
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

function App({ initialRoute }: { initialRoute: ReturnType<typeof readRoute> }) {
  const { currentPath, picker, navigate } = useNavigation(initialRoute);
  const inquiry = useInquiry(navigate.selection);

  let page: ReactNode;
  switch (currentPath) {
    case '/':
      page = <HomePage navigate={navigate} />;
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
    <SiteChrome currentPath={currentPath} navigate={navigate}>
      {page}
    </SiteChrome>
  );
}

export default App;
