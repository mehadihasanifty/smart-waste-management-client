import { Clock3, Leaf, ShieldCheck } from "lucide-react";

const benefits = [
  {
    icon: Clock3,
    number: "01",
    title: "Request on your schedule",
    description: "Send a collection request for your home or business in a few clear steps.",
  },
  {
    icon: ShieldCheck,
    number: "02",
    title: "A clear, managed process",
    description: "Your request moves through approval and collection with the right people assigned.",
  },
  {
    icon: Leaf,
    number: "03",
    title: "Materials kept in the loop",
    description: "Collected waste is sorted so recyclable materials can move toward another use.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="home-info-section why-section" id="about" aria-labelledby="why-choose-title">
      <div className="home-section-heading">
        <div>
          <span className="section-kicker">A better way to collect</span>
          <h2 id="why-choose-title">Good service.<br />A lighter footprint.</h2>
        </div>
        <p>Greenloop brings collection requests, local operators, and responsible sorting into one simple service.</p>
      </div>

      <div className="why-card-grid">
        {benefits.map(({ icon: Icon, number, title, description }) => (
          <article className="why-card" key={number}>
            <div className="why-card-top"><span>{number}</span><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></div>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
