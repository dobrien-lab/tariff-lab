export const MARKET = Object.freeze({
  equilibriumPrice: 1500,
  equilibriumQuantity: 60,
  supplyIntercept: 750,
  demandIntercept: 2250,
  slope: 12.5,
  quantitySlope: 0.08,
  defaultWorldPrice: 1000,
  maxTariff: 500,
});

export function supplyQuantity(price) {
  return Math.max(0, MARKET.quantitySlope * (price - MARKET.supplyIntercept));
}

export function demandQuantity(price) {
  return Math.max(0, MARKET.quantitySlope * (MARKET.demandIntercept - price));
}

export function supplyPrice(quantity) {
  return MARKET.supplyIntercept + MARKET.slope * quantity;
}

export function demandPrice(quantity) {
  return MARKET.demandIntercept - MARKET.slope * quantity;
}

export function marketState({ worldPrice = MARKET.defaultWorldPrice, tariff = 0 } = {}) {
  const pw = Number(worldPrice);
  const t = Math.max(0, Number(tariff));
  const importing = pw < MARKET.equilibriumPrice;
  const exporting = pw > MARKET.equilibriumPrice;
  const price = importing ? Math.min(pw + t, MARKET.equilibriumPrice) : pw;
  const qs = supplyQuantity(price);
  const qd = demandQuantity(price);
  const imports = importing ? Math.max(0, qd - qs) : 0;
  const exports = exporting ? Math.max(0, qs - qd) : 0;
  const revenue = importing ? t * imports : 0;
  const consumerSurplus = 0.5 * (MARKET.demandIntercept - price) * qd;
  const producerSurplus = 0.5 * (price - MARKET.supplyIntercept) * qs;
  const totalSurplus = consumerSurplus + producerSurplus + revenue;

  let deadweightLoss = 0;
  if (importing && t > 0) {
    const free = marketState({ worldPrice: pw, tariff: 0 });
    deadweightLoss = Math.max(0, free.totalSurplus - totalSurplus);
  }

  return Object.freeze({
    worldPrice: pw,
    tariff: t,
    price,
    qs,
    qd,
    imports,
    exports,
    revenue,
    consumerSurplus,
    producerSurplus,
    totalSurplus,
    deadweightLoss,
    trade: importing ? (imports ? "imports" : "autarky") : exporting ? "exports" : "autarky",
  });
}

export function revenueSeries(worldPrice = MARKET.defaultWorldPrice, step = 50) {
  const rows = [];
  for (let tariff = 0; tariff <= MARKET.maxTariff; tariff += step) {
    const result = marketState({ worldPrice, tariff });
    rows.push({ tariff, revenue: result.revenue });
  }
  return rows;
}

export function revenueMaximum(worldPrice = MARKET.defaultWorldPrice) {
  if (worldPrice >= MARKET.equilibriumPrice) return null;
  const tariff = (MARKET.equilibriumPrice - worldPrice) / 2;
  return { tariff, revenue: marketState({ worldPrice, tariff }).revenue };
}

// Vertices are market coordinates [tons, dollars per ton], before SVG scaling.
export function welfareRegions(result) {
  const { price, qs, qd, worldPrice, deadweightLoss, imports } = result;
  const regions = {
    cs: [[0, demandPrice(0)], [0, price], [qd, price]],
    ps: [[0, supplyPrice(0)], [0, price], [qs, price]],
  };
  if (imports > 0 && price > worldPrice) {
    regions.revenue = [[qs, price], [qd, price], [qd, worldPrice], [qs, worldPrice]];
  }
  if (deadweightLoss > 0) {
    regions["dwl-prod"] = [[supplyQuantity(worldPrice), worldPrice], [qs, worldPrice], [qs, price]];
    regions["dwl-cons"] = [[qd, price], [qd, worldPrice], [demandQuantity(worldPrice), worldPrice]];
  }
  return regions;
}

export const VALIDATION_TABLE = Object.freeze([
  { tariff: 0, price: 1000, qs: 20, qd: 100, imports: 80, revenue: 0, deadweightLoss: 0 },
  { tariff: 100, price: 1100, qs: 28, qd: 92, imports: 64, revenue: 6400, deadweightLoss: 800 },
  { tariff: 200, price: 1200, qs: 36, qd: 84, imports: 48, revenue: 9600, deadweightLoss: 3200 },
  { tariff: 250, price: 1250, qs: 40, qd: 80, imports: 40, revenue: 10000, deadweightLoss: 5000 },
  { tariff: 300, price: 1300, qs: 44, qd: 76, imports: 32, revenue: 9600, deadweightLoss: 7200 },
  { tariff: 400, price: 1400, qs: 52, qd: 68, imports: 16, revenue: 6400, deadweightLoss: 12800 },
  { tariff: 500, price: 1500, qs: 60, qd: 60, imports: 0, revenue: 0, deadweightLoss: 20000 },
]);
