import { useCallback, useEffect, useState } from 'react';
import type { InvitationTemplate, SiteSettings } from './types';
import { api } from './utils/api';
import { SiteLayout } from './components/layout/SiteLayout';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { TemplatePreviewPage } from './pages/TemplatePreviewPage';
import { OrderPage } from './pages/OrderPage';
import { PaymentInstructionsPage } from './pages/PaymentInstructionsPage';
import { CustomerEditPage } from './pages/CustomerEditPage';
import { PublicInvitationPage } from './pages/PublicInvitationPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ContactPage } from './pages/ContactPage';
import { CreativeLabPage } from './pages/CreativeLabPage';
import { PremiumCollectionPreviewPage } from './pages/PremiumCollectionPreviewPage';
import { CustomizeTemplatePage } from './pages/CustomizeTemplatePage';

export default function App() {
  const [path, setPath] = useState<string>(
    () => `${window.location.pathname || '/'}${window.location.search || ''}`,
  );
  const [templates, setTemplates] = useState<InvitationTemplate[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Admin session stored strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [isFullScreenPreview, setIsFullScreenPreview] = useState<boolean>(false);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState({}, '', nextPath);
    }
    setIsFullScreenPreview(false);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () =>
      setPath(`${window.location.pathname || '/'}${window.location.search || ''}`);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadTemplates = useCallback(async () => {
    try {
      const res = await api.getTemplates();
      setTemplates(res.templates);
    } catch {
      // keep existing
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const s = await api.getPublicSettings();
      setSettings(s);
    } catch {
      // keep existing
    }
  }, []);

  useEffect(() => {
    Promise.all([loadTemplates(), loadSettings()]).finally(() => {
      setLoadingInitial(false);
    });
  }, [loadTemplates, loadSettings]);

  // Dedicated standalone routes (no storefront header/footer)
  if (path.startsWith('/i/')) {
    const slug = path.slice('/i/'.length).split('/')[0];
    return <PublicInvitationPage slug={slug} onNavigate={navigate} />;
  }

  if (path === '/premium-20') {
    return <PremiumCollectionPreviewPage onNavigate={navigate} />;
  }

  if (path === '/admin' || path === '/admin/') {
    if (!adminToken) {
      return (
        <SiteLayout currentPath="/admin/login" onNavigate={navigate} settings={settings}>
          <AdminLoginPage
            onLoginSuccess={(tok, email) => {
              setAdminToken(tok);
              setAdminEmail(email);
              navigate('/admin');
            }}
            onNavigate={navigate}
          />
        </SiteLayout>
      );
    }
    return (
      <AdminDashboardPage
        token={adminToken}
        adminEmail={adminEmail}
        onLogout={() => {
          setAdminToken(null);
          setAdminEmail('');
          navigate('/admin/login');
        }}
        onTemplatesChanged={() => void loadTemplates()}
        onSettingsChanged={() => void loadSettings()}
      />
    );
  }

  const renderPage = () => {
    const pathname = path.split('?')[0] || '/';
    if (pathname === '/' || pathname === '') {
      return (
        <HomePage
          templates={templates}
          settings={settings}
          loading={loadingInitial}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/invitations') {
      return <CatalogPage key={path} templates={templates} settings={settings} onNavigate={navigate} />;
    }
    if (pathname === '/wedding') {
      return (
        <CatalogPage
          templates={templates}
          settings={settings}
          fixedCategory="Wedding"
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/mehndi') {
      return (
        <CatalogPage
          templates={templates}
          settings={settings}
          fixedCategory="Mehndi"
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/birthday') {
      return (
        <CatalogPage
          templates={templates}
          settings={settings}
          fixedCategory="Birthday"
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/engagement') {
      return (
        <CatalogPage
          templates={templates}
          settings={settings}
          fixedCategory="Engagement"
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/anniversary') {
      return (
        <CatalogPage
          templates={templates}
          settings={settings}
          fixedCategory="Anniversary"
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/preview-lab') {
      return <CreativeLabPage onNavigate={navigate} />;
    }
    if (pathname.startsWith('/template/')) {
      const id = decodeURIComponent(pathname.slice('/template/'.length).split('/')[0]);
      const tpl = templates.find((t) => t.id === id) || null;
      return (
        <TemplatePreviewPage
          template={tpl}
          loading={loadingInitial}
          experience={settings?.experience}
          onFullScreenChange={setIsFullScreenPreview}
          onNavigate={navigate}
        />
      );
    }
    if (pathname.startsWith('/customize/')) {
      const id = decodeURIComponent(pathname.slice('/customize/'.length).split('/')[0]);
      const tpl = templates.find((t) => t.id === id) || null;
      return (
        <CustomizeTemplatePage
          template={tpl}
          loading={loadingInitial}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/order' || pathname.startsWith('/order/')) {
      const templateId = pathname.startsWith('/order/')
        ? decodeURIComponent(pathname.slice('/order/'.length).split('/')[0])
        : undefined;
      return (
        <OrderPage
          templates={templates}
          initialTemplateId={templateId}
          onNavigate={navigate}
        />
      );
    }
    if (pathname.startsWith('/payment/')) {
      const orderId = decodeURIComponent(pathname.slice('/payment/'.length).split('/')[0]);
      return (
        <PaymentInstructionsPage
          orderId={orderId}
          settings={settings}
          onNavigate={navigate}
        />
      );
    }
    if (pathname.startsWith('/edit/')) {
      const token = decodeURIComponent(pathname.slice('/edit/'.length).split('/')[0]);
      return <CustomerEditPage token={token} settings={settings} onNavigate={navigate} />;
    }
    if (pathname === '/contact') {
      return <ContactPage settings={settings} templates={templates} onNavigate={navigate} />;
    }
    if (pathname === '/admin/login') {
      return (
        <AdminLoginPage
          onLoginSuccess={(tok, email) => {
            setAdminToken(tok);
            setAdminEmail(email);
            navigate('/admin');
          }}
          onNavigate={navigate}
        />
      );
    }
    return (
      <HomePage
        templates={templates}
        settings={settings}
        loading={loadingInitial}
        onNavigate={navigate}
      />
    );
  };

  return (
    <SiteLayout
      currentPath={path}
      onNavigate={navigate}
      settings={settings}
      hideFloatingSupport={isFullScreenPreview || path.startsWith('/admin')}
    >
      {renderPage()}
    </SiteLayout>
  );
}
