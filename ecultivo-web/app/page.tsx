// app/page.tsx
import { HeroAnimation } from '@/components/HeroAnimation';
import LandingNavbar from '@/components/LandingNavbar';
import Footer from '@/components/Footer';
import ProductDesigns from '@/components/Landing/ProductDesigns';
import HowItWorks from '@/components/Landing/HowItWorks';
import CallToAction from '@/components/Landing/CallToAction';
export default function Home() {
    return (
        <>
            <LandingNavbar />
            <main className="min-h-screen bg-bg-main ">
                <HeroAnimation />
            </main>
            <ProductDesigns />
            <HowItWorks />
            <CallToAction />
            <Footer />
        </>

    );
}