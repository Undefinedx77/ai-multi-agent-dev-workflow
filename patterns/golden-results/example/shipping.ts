// A deliberately small function to show the pattern.
//
// Rule: 500 cents covers the first kilogram; each started kilogram above that adds 200; the
// national zone costs 1.5 times as much. Tier: under 0.5 kg "letter", up to 10 kg "parcel", else "freight".
//
// Hand-computed cases (the golden file):
//   parcel-1  0.4 kg local     500                                   letter
//   parcel-2  3 kg local       500 + 2 × 200 = 900                   parcel
//   parcel-3  12.5 kg national (500 + 12 × 200) × 1.5 = 2900 × 1.5 = 4350   freight

export type Zone = 'local' | 'national';
export type Tier = 'letter' | 'parcel' | 'freight';

export function shippingQuote(weightKg: number, zone: Zone): { quote_cents: number; tier: Tier } {
  if (!Number.isFinite(weightKg) || weightKg <= 0) throw new RangeError('weight must be a positive number of kilograms');
  const extraKg = Math.max(0, Math.ceil(weightKg - 1));
  const base = 500 + extraKg * 200;
  const quote = zone === 'national' ? Math.round(base * 1.5) : base;
  const tier: Tier = weightKg < 0.5 ? 'letter' : weightKg <= 10 ? 'parcel' : 'freight';
  return { quote_cents: quote, tier };
}
