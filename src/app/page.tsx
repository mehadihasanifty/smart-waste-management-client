import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Facebook, Instagram, Leaf, Linkedin, Mail, Phone, Recycle, Sparkles } from "lucide-react";

const categories = [
  { name: "Paper & cardboard", detail: "Keep it clean and dry", mark: "01", tone: "paper", slug: "paper-cardboard" },
  { name: "Plastic packaging", detail: "Bottles, tubs and more", mark: "02", tone: "plastic", slug: "plastic-packaging" },
  { name: "Glass & metal", detail: "Ready for a new round", mark: "03", tone: "glass", slug: "glass-metal" },
];

const footerLinks = {
  quick: [
    { label: "Home", href: "/#home" },
    { label: "About us", href: "/#about" },
    { label: "Services", href: "/#services" },
    { label: "Categories", href: "/#categories" },
  ],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/", icon: Instagram },
    { label: "Facebook", href: "https://www.facebook.com/", icon: Facebook },
    { label: "LinkedIn", href: "https://www.linkedin.com/", icon: Linkedin },
  ],
};

export default function Home() {
  return (
    <main id="home">
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-spark"><Sparkles size={13} /></span> A smarter way to let go</div>
            <h1>Make room for<br />a <span>better kind</span><br />of tomorrow.</h1>
            <p className="hero-description">Reliable waste collection, thoughtful sorting, and a little more care for the place we call home.</p>
            <div className="hero-actions">
              <Link className="button-primary" href="/register">Schedule a pickup <ArrowUpRight size={17} /></Link>
              <Link className="button-quiet" href="/#services">See how it works <ArrowRight size={16} /></Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>R</span><span>M</span><span>A</span><span><Leaf size={13} /></span></div>
              <div><div className="proof-stars">★★★★★</div><p>Small steps. A cleaner community.</p></div>
            </div>
          </div>

          <div className="hero-art" aria-label="Illustration of a cleaner neighborhood and a collection route">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-topline"><span className="live-indicator" /> LOCAL COLLECTION <span className="art-topline-right">01 / 03</span></div>
            <div className="sun-disc" />
            <div className="hill hill-back" />
            <div className="hill hill-front" />
            <div className="art-path" />
            <div className="little-house house-one"><span /><i /><b /></div>
            <div className="little-house house-two"><span /><i /><b /></div>
            <div className="art-tree tree-one"><i /><span /></div>
            <div className="art-tree tree-two"><i /><span /></div>
            <div className="recycle-bin"><span className="bin-lid" /><span className="bin-body"><Recycle size={30} /></span><span className="bin-wheels"><i /><i /></span></div>
            <div className="route-card"><span className="route-icon"><Recycle size={17} /></span><span><strong>Picked up with care</strong><small>Sorted for a second life</small></span><Check size={17} className="route-check" /></div>
            <span className="art-stamp">LESS<br />WASTE<br /><b>MORE</b><br />LIFE</span>
          </div>
        </div>
        <a className="scroll-cue" href="#about"><span>Scroll to explore</span><ArrowDown size={14} /></a>
      </section>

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

    <footer className="site-footer">
      <div className="footer-shell">
        <section className="footer-invitation" aria-labelledby="footer-invitation-title">
          <div className="footer-invitation-copy">
            <span className="footer-kicker"><span /> ONE GOOD PICKUP AT A TIME</span>
            <h2 id="footer-invitation-title">Ready to close<br />the loop?</h2>
            <p>Book a collection and give useful materials another chance.</p>
          </div>
          <Link className="footer-cta" href="/register">Schedule a pickup <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <div className="footer-orbit" aria-hidden="true"><Recycle size={112} strokeWidth={0.8} /></div>
        </section>

        <div className="footer-columns">
          <div className="footer-brand-column">
            <Link href="/#home" className="footer-brand-lockup" aria-label="Greenloop home">
              <Image src="/greenloop-mark.svg" alt="" width={43} height={43} />
              <span>Greenloop<span>.</span></span>
            </Link>
            <p className="footer-description">Smart local pickups and careful sorting keep useful materials in circulation and neighborhoods a little cleaner.</p>
            <p className="footer-social-label">Find us around the loop</p>
            <div className="footer-socials">
              {footerLinks.social.map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="footer-column">
            <h3>Explore</h3>
            {footerLinks.quick.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}
          </div>

          <div className="footer-column">
            <h3>Accepted materials</h3>
            {categories.map((category) => <Link href={`/#category-${category.slug}`} key={category.slug}>{category.name}</Link>)}
          </div>

          <div className="footer-column footer-contact">
            <h3>Get in touch</h3>
            <a href="mailto:hello@greenloop.example" className="footer-contact-link"><Mail size={16} aria-hidden="true" /><span>hello@greenloop.example</span></a>
            <span className="footer-contact-link"><Phone size={16} aria-hidden="true" /><span>+880 1XXX-XXXXXX <small>Demo number</small></span></span>
            <Link className="footer-contact-more" href="/#services">How collection works <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Greenloop. All rights reserved.</p>
          <div className="footer-legal-links">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <span aria-hidden="true" />
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
          </div>
          <span className="footer-signoff">A lighter footprint, together <Leaf size={14} aria-hidden="true" /></span>
        </div>
      </div>
    </footer>
  );
}
