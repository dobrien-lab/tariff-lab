import test from "node:test";
import assert from "node:assert/strict";
import {
  MARKET,
  VALIDATION_TABLE,
  demandPrice,
  marketState,
  revenueMaximum,
  revenueSeries,
  supplyPrice,
  welfareRegions,
} from "../js/model.js";

test("supply and demand intersect at the specified autarky equilibrium", () => {
  assert.equal(supplyPrice(MARKET.equilibriumQuantity), 1500);
  assert.equal(demandPrice(MARKET.equilibriumQuantity), 1500);
});

test("every required tariff validation row is exact", () => {
  for (const expected of VALIDATION_TABLE) {
    const actual = marketState({ worldPrice: 1000, tariff: expected.tariff });
    for (const key of ["price", "qs", "qd", "imports", "revenue", "deadweightLoss"]) {
      assert.equal(actual[key], expected[key], `tariff ${expected.tariff}: ${key}`);
    }
  }
});

test("the revenue-maximizing tariff is $250 in the required search grid", () => {
  const series = revenueSeries(1000, 50);
  const maximum = series.reduce((best, row) => row.revenue > best.revenue ? row : best);
  assert.deepEqual(maximum, { tariff: 250, revenue: 10000 });
});

test("a prohibitive tariff restores autarky and collects no revenue", () => {
  const result = marketState({ worldPrice: 1000, tariff: 500 });
  assert.equal(result.trade, "autarky");
  assert.equal(result.price, 1500);
  assert.equal(result.qs, 60);
  assert.equal(result.qd, 60);
  assert.equal(result.imports, 0);
  assert.equal(result.revenue, 0);
});

test("an import tariff does not affect an exporting market", () => {
  const free = marketState({ worldPrice: 2000, tariff: 0 });
  const tariff = marketState({ worldPrice: 2000, tariff: 400 });
  assert.equal(free.trade, "exports");
  assert.equal(free.exports, 80);
  assert.equal(tariff.price, free.price);
  assert.equal(tariff.qs, free.qs);
  assert.equal(tariff.qd, free.qd);
  assert.equal(tariff.exports, free.exports);
  assert.equal(tariff.revenue, 0);
});

function polygonArea(vertices) {
  const twiceArea = vertices.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = vertices[(i + 1) % vertices.length];
    return sum + x * nextY - y * nextX;
  }, 0);
  return Math.abs(twiceArea) / 2;
}

test("every welfare polygon has the model's economic area", () => {
  for (let pw = 1000; pw <= 2000; pw += 50) {
    for (let t = 0; t <= 500; t += 50) {
      const state = marketState({ worldPrice: pw, tariff: t });
      const regions = welfareRegions(state);
      const area = key => regions[key] ? polygonArea(regions[key]) : 0;
      assert.equal(area("cs"), state.consumerSurplus);
      assert.equal(area("ps"), state.producerSurplus);
      assert.equal(area("revenue"), state.revenue);
      assert.equal(area("dwl-prod") + area("dwl-cons"), state.deadweightLoss);
    }
  }
});

test("the revenue peak moves with the world price and disappears in an exporting market", () => {
  assert.deepEqual(revenueMaximum(1100), { tariff: 200, revenue: 6400 });
  assert.deepEqual(revenueMaximum(1250), { tariff: 125, revenue: 2500 });
  assert.equal(revenueMaximum(1500), null);
  assert.equal(revenueMaximum(2000), null);
});
