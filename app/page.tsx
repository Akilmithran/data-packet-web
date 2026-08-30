import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import BreakApartSection from "@/components/BreakApartSection";
import NetworkSection from "@/components/NetworkSection";
import CableSection from "@/components/CableSection";
import WaitSection from "@/components/WaitSection";
import ArrivalSection from "@/components/ArrivalSection";
import { PacketProvider } from "@/components/PacketContext";

export default function Home() {
  return (
    <PacketProvider>
      <Navigation />
      <main className="relative">
        <Hero />
        <BreakApartSection />
        <NetworkSection />
        <CableSection />
        <WaitSection />
        <ArrivalSection />
      </main>
    </PacketProvider>
  );
}
