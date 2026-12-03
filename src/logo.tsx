/** The postharmonic mark: one string at its first three harmonics.
 *  The fundamental is your question; the overtones are the experiments it sets off. */
const wave = (n: number, amp: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const x = 3 + (26 * i) / 48;
    const y = 16 - amp * Math.sin((n * Math.PI * i) / 48);
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M${pts.join(" L")}`;
};

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d={wave(1, 11)} className="h1" />
      <path d={wave(2, 7)} className="h2" />
      <path d={wave(3, 4.5)} className="h3" />
      <circle cx="3" cy="16" r="2.2" /><circle cx="29" cy="16" r="2.2" />
    </svg>
  );
}
