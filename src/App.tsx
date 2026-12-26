import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { lazy, Suspense } from "react";
import Index from "./pages/Index";
const CarWash = lazy(() => import("./pages/CarWash"));
const CarSales = lazy(() => import("./pages/CarSales"));
const CarRentals = lazy(() => import("./pages/CarRentals"));
const RentalDetail = lazy(() => import("./pages/RentalDetail"));
const RentalPay = lazy(() => import("./pages/RentalPay"));
const GiftCards = lazy(() => import("./pages/GiftCards"));
const GiftCardView = lazy(() => import("./pages/GiftCardView"));
const RentalContractSign = lazy(() => import("./pages/RentalContractSign"));
const PartsGate = lazy(() => import("./pages/parts/PartsGate"));
const PartsList = lazy(() => import("./pages/parts/PartsList"));
const PartDetail = lazy(() => import("./pages/parts/PartDetail"));
const PartsOrder = lazy(() => import("./pages/parts/PartsOrder"));
const PartsInvoicePage = lazy(() => import("./pages/parts/PartsInvoicePage"));
const PartsSheet = lazy(() => import("./pages/parts/PartsSheet"));
const CeramicSealantOffer = lazy(() => import("./pages/offers/CeramicSealantOffer"));
const CeramicCoatingOffer = lazy(() => import("./pages/offers/CeramicCoatingOffer"));
const ShowroomPackageOffer = lazy(() => import("./pages/offers/ShowroomPackageOffer"));
const CoatingComboOffer = lazy(() => import("./pages/offers/CoatingComboOffer"));
const DecemberCoatingOffer = lazy(() => import("./pages/offers/DecemberCoatingOffer"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
import NotFound from "./pages/NotFound";
import ScrollToTop from "./components/ScrollToTop";
import PixelPageViews from "./components/PixelPageViews";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <PixelPageViews />
          {/* Every page but the home page loads on demand, so the home page
              doesn't download Stripe, the parts shop or the rental forms. */}
          <Suspense fallback={<div className="min-h-screen bg-rogue-dark" />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/car-wash" element={<CarWash />} />
            <Route path="/car-sales" element={<CarSales />} />
            <Route path="/car-rentals" element={<CarRentals />} />
            <Route path="/car-rentals/pay/:token" element={<RentalPay />} />
            <Route path="/car-rentals/contract/:token" element={<RentalContractSign />} />
            <Route path="/car-rentals/:slug" element={<RentalDetail />} />
            <Route path="/parts" element={<PartsGate />} />
            <Route path="/parts/list" element={<PartsList />} />
            <Route path="/parts/order" element={<PartsOrder />} />
            <Route path="/parts/sheet" element={<PartsSheet />} />
            <Route path="/parts/invoice/:number" element={<PartsInvoicePage />} />
            <Route path="/parts/:slug" element={<PartDetail />} />
            <Route path="/offers/ceramic-sealant" element={<CeramicSealantOffer />} />
            <Route path="/offers/ceramic-coating" element={<CeramicCoatingOffer />} />
            <Route path="/offers/showroom-package" element={<ShowroomPackageOffer />} />
            <Route path="/offers/coating-combo" element={<CoatingComboOffer />} />
            <Route path="/offers/december-coating" element={<DecemberCoatingOffer />} />
            <Route path="/gift-cards" element={<GiftCards />} />
            <Route path="/gift-cards/card/:token" element={<GiftCardView />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
