import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Leaf, Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="hero-section" aria-labelledby="home-hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-spark"><Sparkles size={14} aria-hidden="true" /></span>
            A smarter way to let go
          </div>
          <h1 id="home-hero-title">
            Make room for<br />a <span>better kind</span><br />of tomorrow.
          </h1>
          <p className="hero-description">
            Reliable waste collection, thoughtful sorting, and a little more care for the place we call home.
          </p>
          <div className="hero-actions">
            <Link className="button-primary hero-primary-action" href="/register">
              Request Waste Pickup <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="button-quiet" href="/#services">
              Explore Services <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="hero-proof">
            <span className="hero-proof-icon"><Leaf size={17} aria-hidden="true" /></span>
            <p>Small steps. A cleaner community.</p>
          </div>
        </div>

        <div className="hero-art hero-photo">
          <Image
            className="hero-banner-image"
            src="/image/Hero_Banner_Image.jpeg"
            alt="A community sorting recyclable waste beside a collection truck in a greener city"
            width={2688}
            height={1512}
            preload
            sizes="(max-width: 600px) calc(100vw - 42px), (max-width: 800px) calc(100vw - 50px), (max-width: 1100px) 52vw, 620px"
          />
        </div>
      </div>
      <a className="scroll-cue" href="#about"><span>Scroll to explore</span><ArrowDown size={15} aria-hidden="true" /></a>
    </section>
  );
}
