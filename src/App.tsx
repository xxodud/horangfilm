import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { IntroOverlay } from './components/IntroOverlay';
import { FloatingSocialDock } from './components/FloatingSocialDock';
import { QuoteModal } from './components/QuoteModal';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { StoryPage } from './pages/StoryPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { SelfStylingPage } from './pages/SelfStylingPage';
import { ContactPage } from './pages/ContactPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const [introTrigger, setIntroTrigger] = useState<number>(() => {
    // Play intro splash on first entry to Home page
    return window.location.pathname === '/' ? 1 : 0;
  });
  const [heroReady, setHeroReady] = useState<boolean>(() => window.location.pathname !== '/');
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePart, setQuotePart] = useState<string | undefined>(undefined);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (location.pathname === '/' && introTrigger === 0) {
      setHeroReady(true);
    }
  }, [location.pathname, introTrigger]);

  const handleFinishIntro = useCallback(() => {
    window.setTimeout(() => setHeroReady(true), 160);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setHeroReady(false);
    setIntroTrigger((n) => n + 1);
  }, []);

  const handleOpenQuote = useCallback((initialPart?: string) => {
    setQuotePart(initialPart);
    setQuoteOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-cream-paper text-ink-charcoal">
      <ScrollToTop />
      <IntroOverlay playTrigger={introTrigger} onFinish={handleFinishIntro} />

      <Header onReplayIntro={handleReplayIntro} onOpenQuote={() => handleOpenQuote()} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage heroReady={heroReady} onOpenQuote={handleOpenQuote} />} />
          <Route path="/story" element={<StoryPage onOpenQuote={handleOpenQuote} />} />
          <Route path="/portfolio" element={<PortfolioPage onOpenQuote={handleOpenQuote} />} />
          <Route path="/styling" element={<SelfStylingPage onToast={showToast} />} />
          <Route path="/contact" element={<ContactPage onToast={showToast} />} />
          <Route path="*" element={<HomePage heroReady={true} onOpenQuote={handleOpenQuote} />} />
        </Routes>
      </main>

      <Footer onReplayIntro={handleReplayIntro} />
      <FloatingSocialDock />

      <QuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        onToast={showToast}
        initialPart={quotePart}
      />
      <Toast message={toastMsg} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
};

export default App;
