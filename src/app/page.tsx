import Link from "next/link";
import Footer from "@/components/footer";
import { ArrowRight, ArrowUpRight, Leaf, Recycle } from "lucide-react";
import { HeroSection } from "@/components/home/hero-section";
import { WasteCategorySection } from "@/components/home/waste-category-section";

export default function Home() {
  return (
    <>
    <main id="home">
      <HeroSection />

      <section className="intro-strip" id="about">
        <div className="intro-label"><span>OUR PROMISE</span><i /></div>
        <p>Waste doesn’t have to be the end of the story. We make the next step <em>simple, dependable, and local.</em></p>
        <span className="intro-number">01 <small>/ 03</small></span>
      </section>

      <section className="service-section" id="services">
        <div className="section-heading">
          <div><span className="section-kicker">A better loop, made easy</span><h2>From your doorstep<br />to a fresh start.</h2></div>
          <p>We connect your everyday choices to a collection service that keeps materials in use and neighborhoods looking their best.</p>
        </div>
        <div className="service-cards">
          <article className="service-card service-card-featured"><span className="service-index">01 / REQUEST</span><span className="service-icon"><ArrowUpRight size={21} /></span><h3>Book on your time</h3><p>Choose what needs collecting and tell us when works for you.</p><Link href="/register" aria-label="Start a collection request"><ArrowRight size={18} /></Link></article>
          <article className="service-card"><span className="service-index">02 / COLLECT</span><span className="service-icon"><Recycle size={21} /></span><h3>We handle the heavy lifting</h3><p>Your local operator arrives, weighs each category, and keeps you in the loop.</p><Link href="/#categories" aria-label="Browse accepted categories"><ArrowRight size={18} /></Link></article>
          <article className="service-card"><span className="service-index">03 / RECIRCULATE</span><span className="service-icon"><Leaf size={21} /></span><h3>Good things go around</h3><p>Collected materials are sorted and routed toward their next useful life.</p><Link href="/#categories" aria-label="Learn about recycling categories"><ArrowRight size={18} /></Link></article>
        </div>
      </section>

      <WasteCategorySection />
    </main>

    <Footer />
    </>
  );
}
