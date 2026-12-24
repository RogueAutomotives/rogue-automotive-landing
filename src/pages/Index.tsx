import { Helmet } from "react-helmet-async";
import Hero from '@/components/Hero';
import About from '@/components/About';
import Services from '@/components/Services';
import AmbientLightSpotlight from '@/components/AmbientLightSpotlight';
import WhyChooseUs from '@/components/WhyChooseUs';
import Testimonials from '@/components/Testimonials';
import Contact from '@/components/Contact';
import GiftCardPromo from '@/components/GiftCardPromo';
import MobileActionBar from '@/components/MobileActionBar';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Rogue Automotive | Car Detailing, Ceramic Coating & Rentals in Kingston</title>
        <meta name="description" content="Premium car detailing and ceramic coating at 17 Westminster Rd, Kingston. Walk-in washes, an AC lounge, car rentals and Rely R8 parts. Book a detail online in a minute." />
                
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.rogueautomotiveja.com/" />
        <meta property="og:title" content="Rogue Automotive | Car Detailing, Ceramic Coating & Rentals in Kingston" />
        <meta property="og:description" content="Premium car detailing and ceramic coating at 17 Westminster Rd, Kingston. Walk-in washes, an AC lounge, car rentals and Rely R8 parts. Book a detail online in a minute." />
        <meta property="og:image" content="https://www.rogueautomotiveja.com/offer-media/coating-hero.jpg" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://www.rogueautomotiveja.com/" />
        <meta property="twitter:title" content="Rogue Automotive | Car Detailing, Ceramic Coating & Rentals in Kingston" />
        <meta property="twitter:description" content="Premium car detailing and ceramic coating at 17 Westminster Rd, Kingston. Walk-in washes, an AC lounge, car rentals and Rely R8 parts. Book a detail online in a minute." />
        <meta property="twitter:image" content="https://www.rogueautomotiveja.com/offer-media/coating-hero.jpg" />

        {/* Additional SEO tags */}
        <meta name="robots" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="7 days" />
        <meta name="author" content="Rogue Automotive" />
        <link rel="canonical" href="https://www.rogueautomotiveja.com/" />
      </Helmet>
      <div className="min-h-screen bg-white font-roboto">
        <Hero />
        <About />
        <Services />
        <GiftCardPromo />
        <AmbientLightSpotlight />
        <WhyChooseUs />
        <Testimonials />
        <Contact />
        <Footer />
        <BackToTop />
        <MobileActionBar />
      </div>
    </>
  );
};

export default Index;
