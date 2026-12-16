/**
 * Official circuit lengths in km, keyed by Jolpica circuitId.
 *
 * Neither Jolpica nor OpenF1 publishes circuit length, so this table is kept by hand.
 * Source: the "Circuit Length" figure on each race's official page,
 * https://www.formula1.com/en/racing/2026/<race> (read 16 Dec 2026).
 * Covers the 23 circuits of the 2026 calendar. Leave a circuit out rather than
 * guess: a missing entry shows as "—" in the UI.
 */
export const CIRCUIT_LENGTHS_KM: Readonly<Record<string, number>> = {
  albert_park: 5.278, // /australia
  shanghai: 5.451, // /china
  suzuka: 5.807, // /japan
  miami: 5.412, // /miami
  villeneuve: 4.361, // /canada
  monaco: 3.337, // /monaco
  catalunya: 4.657, // /barcelona-catalunya
  red_bull_ring: 4.326, // /austria
  silverstone: 5.891, // /great-britain
  spa: 7.004, // /belgium
  hungaroring: 4.381, // /hungary
  zandvoort: 4.259, // /netherlands
  monza: 5.793, // /italy
  madring: 5.414, // /spain
  baku: 6.003, // /azerbaijan
  sepang: 5.543, // /bahrain ("Bahrain Grand Prix in Malaysia")
  marina_bay: 4.927, // /singapore
  americas: 5.513, // /united-states
  rodriguez: 4.304, // /mexico
  interlagos: 4.309, // /brazil
  vegas: 6.201, // /las-vegas
  losail: 5.419, // /qatar
  yas_marina: 5.281, // /united-arab-emirates
};
