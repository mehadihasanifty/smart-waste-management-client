import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf, Mail, Phone, Recycle } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";

const quickLinks = [
  { label: "Home", href: "/#home" },
  { label: "About us", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Categories", href: "/#categories" },
];

const wasteCategories = [
  { name: "Paper & cardboard", slug: "paper-cardboard" },
  { name: "Plastic packaging", slug: "plastic-packaging" },
  { name: "Glass & metal", slug: "glass-metal" },
];

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/", icon: FaInstagram },
  { label: "Facebook", href: "https://www.facebook.com/", icon: FaFacebookF },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: FaLinkedinIn },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-shell">
        <section className="footer-invitation" aria-labelledby="footer-invitation-title">
          <div className="footer-invitation-copy">
            <span className="footer-kicker"><span /> ONE GOOD PICKUP AT A TIME</span>
            <h2 id="footer-invitation-title">Ready to close<br />the loop?</h2>
            <p>Book a collection and give useful materials another chance.</p>
          </div>
          <Link className="footer-cta" href="/register">
            Schedule a pickup <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
          <div className="footer-orbit" aria-hidden="true"><Recycle size={112} strokeWidth={0.8} /></div>
        </section>

        <div className="footer-columns">
          <div className="footer-brand-column">
            <Link href="/#home" className="footer-brand-lockup" aria-label="Greenloop home">
              <Image src="/greenloop-mark.svg" alt="" width={43} height={43} />
              <span>Greenloop<span>.</span></span>
            </Link>
            <p className="footer-description">
              Smart local pickups and careful sorting keep useful materials in circulation and neighborhoods a little cleaner.
            </p>
            <p className="footer-social-label">Find us around the loop</p>
            <div className="footer-socials">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="footer-column">
            <h3>Explore</h3>
            {quickLinks.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}
          </div>

          <div className="footer-column">
            <h3>Accepted materials</h3>
            {wasteCategories.map((category) => (
              <Link href={`/#category-${category.slug}`} key={category.slug}>{category.name}</Link>
            ))}
          </div>

          <div className="footer-column footer-contact">
            <h3>Get in touch</h3>
            <a href="mailto:mh3915287@gmail.com" className="footer-contact-link">
              <Mail size={20} aria-hidden="true" /><span>mh3915287@gmail.com</span>
            </a>
            <span className="footer-contact-link">
              <Phone size={20} aria-hidden="true" />
              <span>+880 1812-684611 <small>Demo number</small></span>
            </span>
            <Link className="footer-contact-more" href="/#services">
              How collection works <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Greenloop. All rights reserved.</p>
          <div className="footer-legal-links">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <span aria-hidden="true" />
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
          </div>
          <span className="footer-signoff">A lighter footprint, together <Leaf size={20} aria-hidden="true" /></span>
        </div>
      </div>
    </footer>
  );
}
