import { ArrowDown, ArrowUpRight, Leaf, Recycle, Truck } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import Footer from "@/components/footer";
import { WasteCategorySection } from "@/components/home/waste-category-section";

export const metadata: Metadata = {
  title: "Our Services | Greenloop",
  description: "Explore Greenloop's active waste collection categories and request a pickup.",
};

export default function ServicesPage() {
  return (
    <>
      <main className="services-page">
        <section className="services-hero" aria-labelledby="services-title">
          <div className="services-hero-copy">
            <span className="section-kicker"><Leaf size={15} aria-hidden="true" /> OUR SERVICES</span>
            <h1 id="services-title">Collection that gives waste a better next step.</h1>
            <p>
              Explore the materials currently accepted for collection. Every option below comes from an active waste category on the platform.
            </p>
            <div className="services-hero-actions">
              <Link className="button-primary services-request-button" href="/login">
                Request Pickup <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link className="services-process-link" href="/#services">
                See how collection works <ArrowDown size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="services-hero-visual" role="img" aria-label="Collection and recycling service illustration">
            <div className="services-visual-orbit services-visual-orbit-one" />
            <div className="services-visual-orbit services-visual-orbit-two" />
            <div className="services-visual-main-icon"><Recycle size={58} strokeWidth={1.25} aria-hidden="true" /></div>
            <div className="services-visual-chip services-visual-chip-top"><Truck size={17} aria-hidden="true" /><span>Planned pickup</span></div>
            <div className="services-visual-chip services-visual-chip-bottom"><Leaf size={17} aria-hidden="true" /><span>Sorted with care</span></div>
          </div>
        </section>

        <WasteCategorySection variant="services" />
      </main>
      <Footer />
    </>
  );
}
