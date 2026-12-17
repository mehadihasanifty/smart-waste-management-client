import { Droplets, Layers3, Leaf, Recycle } from "lucide-react";

const recyclingHabits = [
  { icon: Droplets, title: "Empty and rinse", detail: "Remove leftover contents from recyclable containers." },
  { icon: Layers3, title: "Keep materials separate", detail: "Sort items by category so they are easier to handle." },
  { icon: Leaf, title: "Keep paper dry", detail: "Dry paper and cardboard are easier to prepare for recycling." },
];

export function RecyclingAwarenessSection() {
  return (
    <section className="awareness-section" id="recycling-awareness" aria-labelledby="awareness-title">
      <div className="awareness-copy">
        <span className="section-kicker">Small actions matter</span>
        <h2 id="awareness-title">Give useful materials a chance to begin again.</h2>
        <p>When waste is separated and prepared with care, recyclable materials are easier to identify and direct toward reuse or recycling. A few small habits can make the collection process smoother.</p>
        <div className="awareness-signoff"><span><Recycle size={18} aria-hidden="true" /></span> Reduce · Reuse · Recycle</div>
      </div>

      <div className="recycling-habits" aria-label="Simple recycling habits">
        {recyclingHabits.map(({ icon: Icon, title, detail }, index) => (
          <article className="recycling-habit" key={title}>
            <span className="recycling-habit-index">0{index + 1}</span>
            <span className="recycling-habit-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{detail}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}
