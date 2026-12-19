import styles from "./collection-analytics.module.css";

export type CollectionAnalytics = {
  categoryWeights: Array<{ name: string; weightKg: number; items: number }>;
  monthlyCollection: Array<{ key: string; month: string; requests: number; weightKg: number }>;
  revenueByCurrency: Array<{ currency: string; amount: number }>;
  monthlyRevenueByCurrency: Array<{ month: string; currency: string; amount: number }>;
  areas: Array<{ name: string; requests: number; collected: number; weightKg: number }>;
  centers: Array<{ id: string; name: string; requests: number; recyclableKg: number; nonRecyclableKg: number }>;
};

const number = (value: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

function Report({ title, rows }: { title: string; rows: Array<{ label: string; value: string }> }) {
  return <section className={styles.report}>
    <h2>{title}</h2>
    {rows.length ? <dl>{rows.map((row, index) => <div key={index}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
      : <p>No records available yet.</p>}
  </section>;
}

export function CollectionAnalyticsReports({ data }: { data: CollectionAnalytics }) {
  return <section className={styles.grid} aria-label="Detailed collection analytics">
    <Report title="Collected waste by category" rows={data.categoryWeights.map((row) => ({ label: row.name, value: `${number(row.weightKg)} kg` }))} />
    <Report title="Monthly collection weight" rows={data.monthlyCollection.map((row) => ({ label: row.key, value: `${number(row.weightKg)} kg · ${row.requests} collections` }))} />
    <Report title="Revenue by currency" rows={data.revenueByCurrency.map((row) => ({ label: row.currency, value: number(row.amount) }))} />
    <Report title="Monthly revenue by currency" rows={data.monthlyRevenueByCurrency.map((row) => ({ label: `${row.month} · ${row.currency}`, value: number(row.amount) }))} />
    <Report title="Collection areas" rows={data.areas.map((row) => ({ label: row.name, value: `${number(row.weightKg)} kg · ${row.collected}/${row.requests} collected` }))} />
    <Report title="Recycling center performance" rows={data.centers.map((row) => ({ label: row.name, value: `${number(row.recyclableKg)} kg recyclable · ${number(row.nonRecyclableKg)} kg non-recyclable · ${row.requests} requests` }))} />
  </section>;
}
