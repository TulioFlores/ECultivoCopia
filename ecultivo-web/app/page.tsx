// app/page.tsx
import { HeroAnimation } from '@/components/Landing/HeroAnimation';
import LandingNavbar from '@/components/Landing/LandingNavbar';
import Footer from '@/components/Landing/Footer';
import ProductDesigns from '@/components/Landing/ProductDesigns';
import HowItWorks from '@/components/Landing/HowItWorks';
import CallToAction from '@/components/Landing/CallToAction';
import { ChatbotLauncher } from '@/components/Home/ChatbotLauncher';
export default function Home() {
    return (
        <>
            <LandingNavbar />
            <main className="min-h-screen bg-bg-main ">
                <HeroAnimation />
            </main>
            <HowItWorks />
            <ProductDesigns />
            <CallToAction />
            <Footer />
            <ChatbotLauncher />
        </>

    );
}