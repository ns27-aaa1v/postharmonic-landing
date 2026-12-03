import type { CSSProperties } from "react";
import { Count, d, useCycle, useTyped, Words } from "../motion";

export type SlideProps = { on: boolean };

/* 01 · a ribbon of light ---------------------------------------------------- */
// price = 10 base + 2 credits per GPU minute, 1 credit = €0.10
const asks = [
  { q: "Does LoRA rank change how well a 0.6B model learns news topics?", sources: 8, exps: 6, gpu: 7, eur: "€2.40" },
  { q: "Is DPO more sample-efficient than SFT for a 0.5B model?", sources: 8, exps: 4, gpu: 12, eur: "€3.40" },
  { q: "How many labelled examples before a small classifier plateaus?", sources: 7, exps: 5, gpu: 9, eur: "€2.80" },
];
const askText = asks.map((a) => a.q);
export function Hero({ on }: SlideProps) {
  const [text, k, done] = useCycle(askText, on);
  const a = asks[k];
  return (
    <div className="hero">
      <p className="kicker mono pop" style={d(0)}>Autonomous ML research</p>
      <h1 className="hero-title">
        <Words className="display" text="Ask an ML question." from={1} />
        <Words className="display accent" text="We run the experiments." from={4} />
      </h1>
      <p className="lede pop" style={d(8)}>
        postharmonic reads what is already known, plans the experiments with a price, runs them on a real H100 with an AI agent, and gives you a verdict with numbers. You pay per GPU minute.
      </p>
      <div className="demo pop" style={d(9)}>
        <div className="demo-q">
          <span className="mono label">Try a question</span>
          <p>{text}<i className="caret" /></p>
        </div>
        <ul className={`answer${done ? " shown" : ""}`} aria-live="polite">
          <li><b>{a.sources}</b>sources</li>
          <li><b>{a.exps}</b>experiments</li>
          <li><b>{a.gpu}</b>GPU min</li>
          <li className="hot"><b>{a.eur}</b>total</li>
        </ul>
      </div>
    </div>
  );
}

/* 02 · the streaks ------------------------------------------------------- */
const chores = ["Read thirty papers", "Rent a GPU", "Write the training code", "Debug the eval", "Hope the baseline is fair"];
const ask = ["Does LoRA rank matter for my model?"] as const;
export function Problem({ on }: SlideProps) {
  const typed = useTyped(ask, on, 28, 0, 2600);
  return (
    <div className="problem">
      <p className="kicker mono pop" style={d(0)}>The problem</p>
      <h2><Words className="display" text="One idea still takes" from={1} /><Words className="display accent" text="a lab" from={5} /></h2>
      <div className="versus">
        <div className="side">
          <b className="num outline" aria-hidden="true">5</b>
          <p className="mono label pop" style={d(7)}>Jobs by hand, today</p>
          <ol className="chores">
            {chores.map((c, i) => (
              <li key={c} className="pop" style={d(8 + i)}>
                <s style={{ "--s": `${1300 + i * 220}ms` } as CSSProperties}>{c}</s>
              </li>
            ))}
          </ol>
        </div>
        <svg className="to" viewBox="0 0 120 40" aria-hidden="true"><path d="M2,20 H110 M96,8 L112,20 L96,32" /></svg>
        <div className="side">
          <b className="num fill" aria-hidden="true">1</b>
          <p className="mono label pop" style={d(9)}>Question, with postharmonic</p>
          <p className="typed">{typed[0] ?? ""}<i className="caret" /></p>
          <p className="after pop" style={d(14)}>It reads, plans, prices and runs the rest.</p>
        </div>
      </div>
    </div>
  );
}

/* 03 · paper collage ----------------------------------------------------- */
const sources = [
  { id: "S1", title: "LoRA: Low-Rank Adaptation of Large Language Models", note: "Trains small low-rank matrices instead of all the weights.", x: 54, y: 18, r: -4, z: 30 },
  { id: "S2", title: "QLoRA: Efficient Finetuning of Quantized LLMs", note: "LoRA adapters on a 4-bit base model.", x: 72, y: 40, r: 3, z: 60 },
  { id: "S3", title: "AG News", note: "Four news topics. The benchmark the plan uses.", x: 50, y: 58, r: -2, z: 45 },
];
export function MapSlide(_: SlideProps) {
  return (
    <div className="map">
      <div className="col">
        <p className="kicker mono pop" style={d(0)}>Step 1 · free · Keenable search + fetch</p>
        <h2><Words className="display" text="See what's" from={1} /><Words className="display accent" text="already known" from={3} /></h2>
        <p className="lede pop" style={d(6)}>Keenable searches the web and reads each source. You get the claim, the method and the numbers, with a link.</p>
      </div>
      <svg className="blob b1" viewBox="0 0 200 200" aria-hidden="true">
        <path d="M45,-62C58,-52,68,-38,73,-21C78,-4,78,15,70,31C62,47,46,60,28,68C10,76,-10,79,-28,72C-46,65,-62,48,-70,29C-78,10,-78,-11,-70,-28C-62,-45,-46,-58,-29,-67C-12,-76,7,-81,22,-76C37,-71,32,-72,45,-62Z" transform="translate(100 100)">
          <animate attributeName="d" dur="11s" repeatCount="indefinite" values="M45,-62C58,-52,68,-38,73,-21C78,-4,78,15,70,31C62,47,46,60,28,68C10,76,-10,79,-28,72C-46,65,-62,48,-70,29C-78,10,-78,-11,-70,-28C-62,-45,-46,-58,-29,-67C-12,-76,7,-81,22,-76C37,-71,32,-72,45,-62Z;M52,-55C66,-44,74,-26,77,-7C80,12,77,32,65,46C53,60,32,68,11,72C-10,76,-31,76,-48,66C-65,56,-78,36,-80,16C-82,-4,-73,-24,-60,-39C-47,-54,-30,-64,-11,-69C8,-74,38,-66,52,-55Z;M45,-62C58,-52,68,-38,73,-21C78,-4,78,15,70,31C62,47,46,60,28,68C10,76,-10,79,-28,72C-46,65,-62,48,-70,29C-78,10,-78,-11,-70,-28C-62,-45,-46,-58,-29,-67C-12,-76,7,-81,22,-76C37,-71,32,-72,45,-62Z" />
        </path>
      </svg>
      <svg className="blob b2" viewBox="0 0 200 200" aria-hidden="true">
        <path d="M38,-48C49,-36,57,-23,61,-7C65,9,64,27,54,39C44,51,25,57,6,61C-13,65,-32,67,-46,57C-60,47,-69,25,-68,5C-67,-15,-56,-33,-42,-45C-28,-57,-14,-63,1,-64C16,-65,27,-60,38,-48Z" transform="translate(100 100)" />
      </svg>
      <div className="halftone-dot" aria-hidden="true" />
      {sources.map((s, i) => (
        <article key={s.id} className="clip tilt pop" data-depth={s.z}
          style={{ ...d(7 + i * 2), left: `${s.x}%`, top: `${s.y}%`, "--r": `${s.r}deg` } as CSSProperties}>
          <i className="tape" />
          <b className="mono">{s.id}</b>
          <h3>{s.title}</h3>
          <p>{s.note}</p>
        </article>
      ))}
      <figure className="photo library pop" style={d(5)}>
        <img src="/photos/library.jpg" alt="" />
      </figure>
      <p className="scribble mono pop" style={d(14)}>8 sources per map, cited S1 to S8</p>
      <svg className="arrow" viewBox="0 0 160 80" aria-hidden="true"><path d="M150,72 C110,74 40,62 12,14 M12,14 l1,15 M12,14 l13,7" /></svg>
    </div>
  );
}

/* 04 · the fan of arcs ---------------------------------------------------- */
const fan = [
  { d: "M1480,560 C1140,560 1020,230 720,230", label: "H1 · rank 8 beats base", x: 720, y: 230, kind: "h" },
  { d: "M1480,560 C1140,560 1020,720 720,720", label: "H2 · rank 64 beats 8", x: 720, y: 720, kind: "h" },
  { d: "M1480,560 C1240,560 1160,350 980,350", label: "Base model · 0.5 GPU min", x: 980, y: 350, kind: "e" },
  { d: "M1480,560 C1260,560 1200,460 1050,460", label: "Rank 8 · 3 GPU min", x: 1050, y: 460, kind: "e" },
  { d: "M1480,560 C1260,560 1200,560 1050,560", label: "Rank 8 again · 3 GPU min", x: 1050, y: 560, kind: "e" },
  { d: "M1480,560 C1240,560 1160,650 980,650", label: "Rank 64 · 3.5 GPU min", x: 980, y: 650, kind: "e" },
];
export function Plan({ on }: SlideProps) {
  return (
    <div className="plan">
      <svg className="fan" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {fan.map((a, i) => (
          <g key={a.label} className={a.kind}>
            <path d={a.d} pathLength={1} style={{ "--i": i } as CSSProperties} />
            <circle cx={a.x} cy={a.y} r={a.kind === "h" ? 9 : 6} style={{ "--i": i } as CSSProperties} />
            <text x={a.x - 18} y={a.y + 5} textAnchor="end" style={{ "--i": i } as CSSProperties}>{a.label}</text>
          </g>
        ))}
        <circle className="root" cx="1480" cy="560" r="16" />
      </svg>
      <p className="root-label mono pop" style={d(4)}>Your question</p>
      <p className="kicker mono pop" style={d(0)}>Step 2 · free</p>
      <h2 className="upright" aria-label="Approve a plan with a price.">
        <span className="display" aria-hidden="true"><span className="w"><span style={d(1)}>Approve</span></span></span>
        <span className="display" aria-hidden="true"><span className="w"><span style={d(2)}>a plan</span></span></span>
        <Words className="display accent" text="with a price" from={4} />
      </h2>
      <div className="ticket tilt pop" style={d(9)} data-depth="40">
        <span className="mono">Plan · 6 experiments</span>
        <dl>
          <div><dt>GPU minutes</dt><dd><Count on={on} to={7} delay={900} /></dd></div>
          <div><dt>Credits</dt><dd><Count on={on} to={24} delay={900} /></dd></div>
          <div><dt>You pay</dt><dd className="hot"><Count on={on} to={2.4} decimals={2} prefix="€" delay={900} /></dd></div>
        </dl>
        <button type="button">Approve and run</button>
      </div>
    </div>
  );
}

/* 05 · split rings -------------------------------------------------------- */
const log = [
  "$ ph event step \"copy the eval template\"",
  "$ ph gpu exp-1 -- python eval.py --base",
  "  h100 · heartbeat 30 s",
  "$ ph gpu exp-2 -- python train.py --rank 8",
  "  h100 · heartbeat 60 s · 90 s · 120 s",
  "$ ph event metric accuracy --exp exp-2",
  "$ write results.json report.md",
] as const;
export function Run({ on }: SlideProps) {
  const lines = useTyped(log, on, 75, 200, 900);
  return (
    <div className="run">
      <h2 className="split-title">
        <Words className="display top" text="An agent" from={1} />
        <Words className="display accent bottom" text="runs it" from={3} />
      </h2>
      <p className="kicker mono pop" style={d(0)}>Step 3 · paid · Boat VM → Verda H100</p>
      <p className="lede pop" style={d(6)}>Claude Code writes the training code in its own VM and sends each job to an H100. The log, GPU minutes and credits update live.</p>
      <figure className="photo servers pop" style={d(5)}>
        <img src="/photos/servers.jpg" alt="" />
      </figure>
      <div className="term pop" style={d(7)}>
        <div className="bar"><span className="mono">agent log</span><span className="mono live">live</span></div>
        <pre>{lines.map((l, i) => <div key={i}>{l}{i === lines.length - 1 && <i className="caret" />}</div>)}</pre>
        <div className="meters">
          <div><b><Count on={on} to={6.5} decimals={1} ms={7000} delay={900} /></b><span>GPU min</span></div>
          <div><b><Count on={on} to={23} ms={7000} delay={900} /></b><span>of 29 credits held</span></div>
          <div className="gauge"><i /></div>
        </div>
      </div>
    </div>
  );
}

/* 06 · halftone ----------------------------------------------------------- */
const bars = [
  { name: "Base model", h: 38, verdict: "baseline" },
  { name: "Rank 8", h: 74, verdict: "supported" },
  { name: "Rank 64", h: 78, verdict: "inconclusive" },
];
export function Verdict(_: SlideProps) {
  return (
    <div className="verdict">
      <div className="col">
        <p className="kicker mono pop" style={d(0)}>Step 4</p>
        <h2><Words className="display" text="Get a verdict," from={1} /><Words className="display accent" text="with numbers" from={4} /></h2>
        <p className="lede pop" style={d(6)}>Every hypothesis ends supported, refuted or inconclusive, measured against a baseline and cited back to the map.</p>
        <ul className="verdicts">
          <li className="pop" style={d(8)}><span className="chip supported">Supported</span><p>H1 · rank 8 beats the base model</p><span className="mono cite">S1 S3</span></li>
          <li className="pop" style={d(9)}><span className="chip inconclusive">Inconclusive</span><p>H2 · rank 64 beats rank 8</p><span className="mono cite">S1 S2</span></li>
        </ul>
      </div>
      <div className="chart">
        <i className="baseline" />
        {bars.map((b, i) => (
          <div key={b.name} className="barcol">
            <span className={`chip ${b.verdict}`} style={d(10 + i)}>{b.verdict}</span>
            <div className="bar" style={{ "--h": `${b.h}%`, "--i": i } as CSSProperties} />
            <span className="mono">{b.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 07 · the literature keeps moving after your run ------------------------ */
// [position along the last three months (0-100), height (0-100)]
const before: [number, number][] = [[3, 30], [7, 58], [11, 20], [14, 46], [19, 70], [22, 36], [27, 52], [30, 24], [34, 64], [37, 40], [42, 76], [45, 30], [49, 56], [52, 38], [56, 68], [59, 26], [62, 50]];
const RUN = 66;
const after: [number, number][] = [[71, 62], [78, 96], [85, 48], [92, 76]];
export function Watch(_: SlideProps) {
  return (
    <div className="watch">
      <div className="col">
        <p className="kicker mono pop" style={d(0)}>Step 5 · Keenable Monitors</p>
        <h2><Words className="display" text="It keeps reading" from={1} /><Words className="display accent" text="after you leave" from={4} /></h2>
        <p className="lede pop" style={d(7)}>A Keenable Monitor watches your topic. When new work lands, you get a note on why it matters and a one-click follow-up.</p>
      </div>
      <div className="timeline" aria-hidden="true">
        <i className="axis" />
        {before.map(([x, h], i) => (
          <span key={x} className="post" style={{ left: `${x}%`, height: `${h}%`, "--i": i } as CSSProperties} />
        ))}
        <span className="runline" style={{ left: `${RUN}%` }}><b className="mono">Your run</b></span>
        {after.map(([x, h], i) => (
          <span key={x} className="post new" style={{ left: `${x}%`, height: `${h}%`, "--i": i } as CSSProperties} />
        ))}
        <div className="callout" style={{ left: `${after[1][0]}%`, bottom: `${after[1][1]}%` }}>
          <span className="mono">New · relevant</span>
          <p>A preprint on adapter rank for sub-1B models</p>
          <p className="why">Same model size as your run. It disagrees with S1.</p>
          <a href="#plan">Start follow-up →</a>
        </div>
        <span className="mono tick start">3 months before</span>
        <span className="mono tick end">Now</span>
      </div>
    </div>
  );
}

/* 08 · curves of light ---------------------------------------------------- */
export function Price({ on }: SlideProps) {
  return (
    <div className="price">
      <p className="kicker mono pop" style={d(0)}>Pricing · CREEM</p>
      <h2 className="giant"><Words className="display" text="Pay for" from={1} /><Words className="display accent" text="what ran" from={3} /></h2>
      <p className="lede pop" style={d(5)}>Mapping and planning cost nothing. A run is a base charge plus 2 credits per GPU minute used. Unused credits go back.</p>
      <div className="receipt pop" style={d(7)}>
        <p className="mono head">postharmonic · run receipt</p>
        <dl>
          <div><dt>Map, 8 sources</dt><dd>free</dd></div>
          <div><dt>Plan, 6 experiments</dt><dd>free</dd></div>
          <div><dt>Base</dt><dd>10</dd></div>
          <div><dt>H100 × 7 min</dt><dd>14</dd></div>
          <div className="total"><dt>Total</dt><dd><Count on={on} to={24} delay={700} /> credits · <Count on={on} to={2.4} decimals={2} prefix="€" delay={700} /></dd></div>
        </dl>
        <p className="mono packs">100 credits €10 · 500 credits €45</p>
        <i className="zig" />
      </div>
      <footer className="credits mono pop" style={d(11)}>
        Built with Keenable · CREEM · Verda · Boat · Halo by White Circle · Claude Code
        <a href="https://github.com/ns27-aaa1v/postharmonic">View on GitHub →</a>
      </footer>
    </div>
  );
}
