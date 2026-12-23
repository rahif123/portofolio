import type { Lang } from "../content/portfolio";
const n = (v: number, l: Lang, d = 0) =>
  v.toLocaleString(l === "en" ? "en-US" : "id-ID", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
const rp = (v: number, l: Lang) => "Rp" + n(v, l);
// Test period 2023-2026: [market days ahead, error of "price stays the same", model error, reduction %]
const results = [
  [1, 1435, 1435, 0],
  [3, 3321, 3197, 3.8],
  [7, 5924, 5592, 5.6],
  [14, 9095, 8325, 8.5],
  [20, 11469, 10161, 11.4],
];
function Pattern({ l, title, ends, note, v }: { l: Lang; title: string; ends: [string, string]; note: string; v: number[] }) {
  const max = Math.max(...v), min = Math.min(...v), span = max - min;
  return (
    <figure className="pattern">
      <figcaption>{title}</figcaption>
      <div className="columns" role="img" aria-label={ends[0] + ": " + n(v[0], l, 1) + "%. " + ends[1] + ": " + n(v[4], l, 1) + "%."}>
        {v.map((x, i) => (
          <div key={i}>
            <i style={{ top: ((max - Math.max(x, 0)) / span) * 100 + "%", height: (Math.abs(x) / span) * 100 + "%" }} />
            <b style={x < 0 ? { top: ((max - x) / span) * 100 + "%" } : { bottom: ((x - min) / span) * 100 + "%" }}>
              {(x > 0 ? "+" : "−") + n(Math.abs(x), l, 1)}%
            </b>
          </div>
        ))}
        <hr style={{ top: (max / span) * 100 + "%" }} />
      </div>
      <div className="ends">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
      <p>{note}</p>
    </figure>
  );
}
export function Patterns({ lang: l }: { lang: Lang }) {
  const en = l === "en";
  return (
    <div className="patterns">
      <Pattern
        l={l}
        title={en ? "Prices drift back to their usual level" : "Harga kembali ke level biasanya"}
        ends={en ? ["Riau far below usual", "Far above usual"] : ["Riau jauh di bawah biasanya", "Jauh di atas biasanya"]}
        note={en ? "Average price change over the next 20 market days, data up to 2022." : "Rata-rata perubahan harga 20 hari pasar berikutnya, data sampai 2022."}
        v={[13.6, 18.1, 4.8, -2.3, -8.0]}
      />
      <Pattern
        l={l}
        title={en ? "Riau follows its neighbors" : "Riau mengikuti tetangganya"}
        ends={en ? ["Neighbors relatively cheap", "Relatively expensive"] : ["Tetangga relatif murah", "Relatif mahal"]}
        note={en ? "Average price change over the next 7 market days, data up to 2022." : "Rata-rata perubahan harga 7 hari pasar berikutnya, data sampai 2022."}
        v={[-8.0, 2.3, 2.3, 4.7, 7.8]}
      />
    </div>
  );
}
export function ChiliResults({ lang: l }: { lang: Lang }) {
  const en = l === "en";
  return (
    <div className="table-scroll">
      <table>
        <caption>{en ? "Average error per kilogram, 2023–2026" : "Rata-rata kesalahan per kilogram, 2023–2026"}</caption>
        <thead>
          <tr>
            <th scope="col">{en ? "Market days ahead" : "Hari pasar ke depan"}</th>
            <th scope="col">{en ? "Price stays the same" : "Harga tetap"}</th>
            <th scope="col">{en ? "My model" : "Model saya"}</th>
            <th scope="col">{en ? "Reduction" : "Penurunan"}</th>
          </tr>
        </thead>
        <tbody>
          {results.map(([h, a, b, g]) => (
            <tr key={h}>
              <th scope="row">{h}</th>
              <td>{rp(a, l)}</td>
              <td>{rp(b, l)}</td>
              <td className="key">{n(g, l, g ? 1 : 0)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const forecast = [
  ["2026-12-25", 72020, 59700, 75913],
  ["2027-01-05", 70225, 50395, 74000],
  ["2027-01-13", 68520, 46166, 71540],
] as const;
export function Forecast({ lang: l }: { lang: Lang }) {
  const en = l === "en";
  return (
    <div className="table-scroll">
      <table>
        <caption>
          {en
            ? "Forecast made from data up to 16 December 2026, when the price was Rp72,500"
            : "Prediksi dari data sampai 16 Desember 2026, saat harganya Rp72.500"}
        </caption>
        <thead>
          <tr>
            <th scope="col">{en ? "Approximate date" : "Perkiraan tanggal"}</th>
            <th scope="col">{en ? "Forecast" : "Prediksi"}</th>
            <th scope="col">{en ? "80% range" : "Rentang 80%"}</th>
          </tr>
        </thead>
        <tbody>
          {forecast.map(([d, p, a, b]) => (
            <tr key={d}>
              <th scope="row">
                {new Date(d + "T00:00:00Z").toLocaleDateString(en ? "en-GB" : "id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
              </th>
              <td className="key">{rp(p, l)}</td>
              <td>{rp(a, l) + (en ? " to " : " sampai ") + rp(b, l)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
