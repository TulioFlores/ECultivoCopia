// app/page.tsx
import { HeroAnimation } from '@/components/HeroAnimation';
import LandingNavbar from '@/components/LandingNavbar';

export default function Home() {
    return (
        <>
            <LandingNavbar />
            <main className="min-h-screen bg-bg-main ">
                <HeroAnimation />
            </main>
        </>

    );
}