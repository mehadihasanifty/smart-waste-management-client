import Link from "next/link";
import Footer from "@/components/footer";
import { ArrowRight, ArrowUpRight, Leaf, Recycle } from "lucide-react";
import { HeroSection } from "@/components/home/hero-section";

const categories = [
  { name: "Paper & cardboard", detail: "Keep it clean and dry", mark: "01", tone: "paper", slug: "paper-cardboard" },
  { name: "Plastic packaging", detail: "Bottles, tubs and more", mark: "02", tone: "plastic", slug: "plastic-packaging" },
  { name: "Glass & metal", detail: "Ready for a new round", mark: "03", tone: "glass", slug: "glass-metal" },
];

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

      <section className="category-section" id="categories">
        <div className="category-heading"><div><span className="section-kicker">Know before it goes</span><h2>Give good materials<br />another round.</h2></div><Link className="category-all-link" href="/register">Start a request <ArrowUpRight size={15} /></Link></div>
        <div className="category-list">
          {categories.map((category) => <article className={`category-row ${category.tone}`} id={`category-${category.slug}`} key={category.name}><span className="category-mark">{category.mark}</span><span className="category-symbol"><Recycle size={20} /></span><span className="category-name">{category.name}</span><span className="category-detail">{category.detail}</span><ArrowUpRight size={17} className="category-arrow" /></article>)}
        </div>
      </section>
    </main>

    <Footer />
    </>
  );
}
