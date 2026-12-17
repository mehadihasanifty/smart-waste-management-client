import Link from "next/link";
import { ArrowUpRight, Building2, Home } from "lucide-react";

const audiences = [
  {
    icon: Home,
    tag: "FOR HOUSEHOLDS",
    title: "Make home pickups simple.",
    description: "Request collection for sorted household waste and know what to prepare before pickup.",
  },
  {
    icon: Building2,
    tag: "FOR BUSINESSES",
    title: "Keep daily waste moving.",
    description: "Arrange collection for your workplace and help reusable materials stay in circulation.",
  },
];

export function CollectionAudienceSection() {
  return (
    <section className="audience-section" aria-labelledby="audience-title">
      <div className="home-section-heading audience-heading">
        <div>
          <span className="section-kicker">One local service</span>
          <h2 id="audience-title">Made for the places<br />we share.</h2>
        </div>
        <p>Whether you are managing a home or a business, Greenloop helps you arrange a more thoughtful collection.</p>
      </div>

      <div className="audience-grid">
        {audiences.map(({ icon: Icon, tag, title, description }) => (
          <article className="audience-card" key={tag}>
            <div className="audience-card-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></div>
            <span className="audience-card-tag">{tag}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            <Link href="/register" className="audience-card-link">Request collection <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </article>
        ))}
      </div>
    </section>
  );
}
