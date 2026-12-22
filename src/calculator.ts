// Color indexes 0–9 match the digit. Gold and silver are 10 and 11.
export const factors = [
  1, 10, 100, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 0.1, 0.01,
];
export const tolerance: Record<number, number> = {
  1: 1,
  2: 2,
  5: 0.5,
  6: 0.25,
  7: 0.1,
  8: 0.05,
  10: 5,
  11: 10,
};
export const tcr: Record<number, number> = {
  1: 100,
  2: 50,
  3: 15,
  4: 25,
  6: 10,
  7: 5,
};
export const units = ["Ω", "kΩ", "MΩ", "GΩ"];
export function scale(value: number) {
  return [3, 2, 1, 0].find((i) => value >= 1000 ** i) ?? 0;
}
export function decode(bands: number[]) {
  const digits = bands.length === 4 ? 2 : 3;
  const base = Number(bands.slice(0, digits).join(""));
  const factor = factors[bands[digits]];
  const percent = tolerance[bands[digits + 1]];
  const value = Number((base * factor).toPrecision(12));
  return {
    base,
    factor,
    value,
    percent,
    min: value * (1 - percent / 100),
    max: value * (1 + percent / 100),
    ppm: tcr[bands[5]],
  };
}
// Compare decimal strings exactly so excess significant digits are never rounded.
export function encode(raw: string, unit: number, count: number) {
  const input = raw.trim().replace(",", ".");
  if (!/^\d*\.?\d+$/.test(input)) return null;
  const [whole, fraction = ""] = input.split(".");
  const significant = (whole + fraction).replace(/^0+/, "");
  const width = count === 4 ? 2 : 3;
  if (!significant || /[1-9]/.test(significant.slice(width))) return null;
  const exponent = significant.length - width - fraction.length + 3 * unit;
  if (exponent < -2 || exponent > 9) return null;
  const digits = significant
    .slice(0, width)
    .padEnd(width, "0")
    .split("")
    .map(Number);
  return [...digits, exponent < 0 ? 9 - exponent : exponent];
}
