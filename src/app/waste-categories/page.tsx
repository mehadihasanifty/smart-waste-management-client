import type { Metadata } from "next";
import { Recycle } from "lucide-react";
import Footer from "@/components/footer";
import { WasteCategoryCatalog } from "@/components/waste-categories/waste-category-catalog";

export const metadata: Metadata = {
  title: "Waste Categories | Greenloop",
  description: "Browse active waste collection categories, accepted materials, and available per-kilogram prices.",
};

export default function WasteCategoriesPage() {
  return (
    <>
      <main className="waste-categories-page">
        <section className="waste-categories-hero" aria-labelledby="waste-categories-title">
          <div>
            <span className="section-kicker">MATERIALS WITH A NEXT LIFE</span>
            <h1 id="waste-categories-title">Know what we can collect.</h1>
            <p>Browse active waste categories, see what each one accepts, and check the listed collection price before you request a pickup.</p>
          </div>
          <div className="waste-categories-hero-note">
            <span><Recycle size={22} aria-hidden="true" /></span>
            <p>Categories reflect the latest active options on the platform.</p>
          </div>
        </section>
        <WasteCategoryCatalog />
      </main>
      <Footer />
    </>
  );
}
