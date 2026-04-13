import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CartProvider } from "./contexts/CartContext";
import LandingPage from "./pages/LandingPage";
import Home from "./pages/Home";
import SectionPage from "./pages/SectionPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import AdminBlog from "./pages/admin/AdminBlog";
import AdminSectionPages from "./pages/admin/AdminSectionPages";
import Checkout from "./pages/Checkout";
import Admin from "./pages/Admin";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import AdminUsers from "./pages/AdminUsers";
import AdminSearchLogs from "./pages/AdminSearchLogs";
import AdminCategories from "./pages/admin/AdminCategories";
import StaffPage from "./pages/admin/StaffPage";
import AdminTeam from "./pages/admin/AdminTeam";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminPriceRequests from "./pages/admin/AdminPriceRequests";
import AdminShippingSettings from "./pages/admin/AdminShippingSettings";
import AdminContentManager from "./pages/admin/AdminContentManager";
import ProductPage from "./pages/ProductPage";
import CategoryPage from "./pages/CategoryPage";
import MyOrders from "./pages/MyOrders";
import Contact from "./pages/Contact";
import AgriculturalSector from "./pages/sectors/AgriculturalSector";
import FoodSector from "./pages/sectors/FoodSector";
import TextileSector from "./pages/sectors/TextileSector";
import CleaningSector from "./pages/sectors/CleaningSector";
import PharmaceuticalSector from "./pages/sectors/PharmaceuticalSector";
import SkincareSetor from "./pages/sectors/SkincareSetor";
import PackagingSector from "./pages/sectors/PackagingSector";
import PigmentsSector from "./pages/sectors/PigmentsSector";
import VeterinarySector from "./pages/sectors/VeterinarySector";
import SolventsSector from "./pages/sectors/SolventsSector";
import FragrancesSector from "./pages/sectors/FragrancesSector";
import InvoicePage from "./pages/InvoicePage";
import AboutUs from "./pages/AboutUs";
import Navbar from "./components/Navbar";
import LandingNavbar from "./components/LandingNavbar";
import CartDrawer from "./components/CartDrawer";
import Footer from "./components/Footer";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { trpc } from "./lib/trpc";

/* ─── التمرير للأعلى عند كل تغيير مسار ─── */
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location]);
  return null;
}

/* ─── زر واتساب عائم ─── */
function WhatsAppFloat() {
  const [location] = useLocation();
  const isContact = location === "/contact";
  const isAdmin = location.startsWith("/admin");
  const { data: socialContent } = trpc.content.getSection.useQuery({ section: 'social' });
  const waUrl = socialContent?.whatsapp_float_url || 'https://wa.me/963965151032';
  if (isContact || isAdmin) return null;
  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل عبر واتساب"
      className="whatsapp-float-btn"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '24px',
        zIndex: 9999,
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: '#25D366',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(37,211,102,0.5)',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1.1)';
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 6px 28px rgba(37,211,102,0.7)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1)';
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 4px 20px rgba(37,211,102,0.5)';
      }}
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    </a>
  );
}

function StoreLayout({ children }: { children: React.ReactNode }) {
  const [showMyOrders, setShowMyOrders] = useState(false);
  return (
    <>
      <Navbar onMyOrdersClick={() => setShowMyOrders(true)} />
      {children}
      <Footer />
      <CartDrawer />
      {showMyOrders && <MyOrders onClose={() => setShowMyOrders(false)} />}
    </>
  );
}

// Layout للصفحة الرئيسية وصفحات القطاعات — بدون سلة أو طلباتي
// Footer مدمج داخل LandingPage مباشرة لذا لا نضيفه هنا
function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LandingNavbar />
      {children}
    </>
  );
}

function Router() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  return (
    <Switch>
      {/* Landing Page — Navbar مستقل بدون متجر */}
      <Route path="/">
        <LandingLayout><LandingPage /></LandingLayout>
      </Route>
      {/* المتجر */}
      <Route path="/shop">
        <StoreLayout><Home /></StoreLayout>
      </Route>
      {/* صفحات الأقسام */}
      <Route path="/sections/:slug">
        {(params) => <StoreLayout><SectionPage /></StoreLayout>}
      </Route>
      {/* المدونة */}
      <Route path="/blog">
        <StoreLayout><BlogPage /></StoreLayout>
      </Route>
      <Route path="/blog/:slug">
        {(params) => <StoreLayout><BlogPostPage /></StoreLayout>}
      </Route>
      <Route path="/checkout">
        <StoreLayout><Checkout /></StoreLayout>
      </Route>
      <Route path="/admin" component={Admin} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/categories" component={AdminCategories} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/search-logs" component={AdminSearchLogs} />
      <Route path="/admin/staff" component={StaffPage} />
      <Route path="/admin/team" component={AdminTeam} />
      <Route path="/admin/customers" component={AdminCustomers} />
      <Route path="/admin/price-requests" component={AdminPriceRequests} />
      <Route path="/admin/blog" component={AdminBlog} />
      <Route path="/admin/section-pages" component={AdminSectionPages} />
      <Route path="/admin/shipping-settings" component={AdminShippingSettings} />
      <Route path="/admin/content" component={AdminContentManager} />
      <Route path="/product/:id">
        {(params) => <StoreLayout><ProductPage /></StoreLayout>}
      </Route>
      <Route path="/category/:slug">
        {(params) => <StoreLayout><CategoryPage /></StoreLayout>}
      </Route>
      <Route path="/invoice/:orderNumber" component={InvoicePage} />
      {/* صفحات القطاعات الصناعية — LandingNavbar بدون متجر */}
      <Route path="/sectors/fertilizers">
        <LandingLayout><AgriculturalSector /></LandingLayout>
      </Route>
      <Route path="/sectors/food">
        <LandingLayout><FoodSector /></LandingLayout>
      </Route>
      <Route path="/sectors/textile">
        <LandingLayout><TextileSector /></LandingLayout>
      </Route>
      <Route path="/sectors/cleaning">
        <LandingLayout><CleaningSector /></LandingLayout>
      </Route>
      <Route path="/sectors/pharmaceutical">
        <LandingLayout><PharmaceuticalSector /></LandingLayout>
      </Route>
      <Route path="/sectors/skincare">
        <LandingLayout><SkincareSetor /></LandingLayout>
      </Route>
      <Route path="/sectors/packaging">
        <LandingLayout><PackagingSector /></LandingLayout>
      </Route>
      <Route path="/sectors/pigments">
        <LandingLayout><PigmentsSector /></LandingLayout>
      </Route>
      <Route path="/sectors/veterinary">
        <LandingLayout><VeterinarySector /></LandingLayout>
      </Route>
      <Route path="/sectors/solvents">
        <LandingLayout><SolventsSector /></LandingLayout>
      </Route>
      <Route path="/sectors/fragrances">
        <LandingLayout><FragrancesSector /></LandingLayout>
      </Route>
      {/* تواصل معنا */}
      <Route path="/about">
        <LandingLayout><AboutUs /></LandingLayout>
      </Route>
      <Route path="/contact" component={Contact} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <CartProvider>
            <Toaster richColors position="top-center" />
            <ScrollToTop />
            <Router />
            <WhatsAppFloat />
          </CartProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
