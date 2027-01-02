// Membership through Google Play. One subscription with a monthly and a yearly base plan.
// Prices, trials and periods always come from Google Play, never from this code.
// Google Play decides who is a member. The answer is kept on the device, so members stay members offline.
export const PRODUCT = 'resonance_membership';
const PERIOD = { P1M: 'month', P1Y: 'year', P12M: 'year' };
const days = p => { const m = /^P(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?$/.exec(p || ''); return m ? (+m[1] || 0) * 30 + (+m[2] || 0) * 7 + (+m[3] || 0) : 0; };
const isFree = p => p.paymentMode === 'FreeTrial' || Number(p.priceMicros) === 0;
// Turns Google's offers into at most two plans. An offer with a free trial wins over the plain one: Google only lists trials this person may have.
export function plansFrom(offers = []) {
  const best = {};
  for (const offer of offers) {
    const ph = offer?.pricingPhases || [], paid = [...ph].reverse().find(p => Number(p.priceMicros) > 0), key = PERIOD[paid?.billingPeriod];
    // A short first price (an introductory offer) is not described on the page yet, so it is not offered.
    if (!key || ph.some(p => p !== paid && !isFree(p))) continue;
    const t = ph.find(isFree), plan = { key, price: paid.price, trial: t ? days(t.billingPeriod) * (t.billingCycles || 1) : 0, offer };
    if (t && !plan.trial) continue;
    if (!best[key] || plan.trial > best[key].trial) best[key] = plan;
  }
  return ['month', 'year'].map(k => best[k]).filter(Boolean);
}
export function createMembership({ get = () => globalThis.CdvPurchase, load = () => false, save = () => {}, changed = () => {} } = {}) {
  let cdv = null, store = null, started = false, owned = !!load(), plans = [], asking = null, busy = false;
  const product = () => store?.get(PRODUCT, cdv.Platform.GOOGLE_PLAY);
  // Tells the screen only when something it shows has changed, so a message to the person is not wiped.
  const sign = () => owned + JSON.stringify(plans.map(p => [p.key, p.price, p.trial])); let shown = '';
  const tell = () => { const now = sign(); if (now !== shown) { shown = now; changed(); } };
  const read = () => { plans = plansFrom(product()?.offers); };
  const fail = e => { const x = Array.isArray(e) ? e.find(Boolean) : e; if (x && (x.isError || x.code !== undefined)) throw Object.assign(new Error(x.message || 'Google Play'), { code: x.code }); };
  function settle() { const now = !!store.owned({ id: PRODUCT, platform: cdv.Platform.GOOGLE_PLAY }); if (now !== owned) { owned = now; save(owned); } read(); tell(); }
  // Only a finished, successful question to Google Play may take membership away.
  function ask() { return asking ||= Promise.resolve(store.restorePurchases()).then(e => { fail(e); settle(); return owned; }).finally(() => asking = null); }
  async function start() {
    if (started || !(cdv = get())) return false; started = true; store = cdv.store;
    store.register([{ id: PRODUCT, type: cdv.ProductType.PAID_SUBSCRIPTION, platform: cdv.Platform.GOOGLE_PLAY }]);
    store.when().productUpdated(() => { read(); tell(); }).approved(t => t.verify()).verified(r => { r.finish(); if (!owned && store.owned({ id: PRODUCT, platform: cdv.Platform.GOOGLE_PLAY })) settle(); });
    store.error(() => {});
    try { await store.initialize([cdv.Platform.GOOGLE_PLAY]); read(); await ask(); } catch { tell(); }
    return true;
  }
  // Answers 'member', 'cancelled' or 'waiting' (Google is still confirming, for example a cash payment). Throws when it did not work.
  async function buy(key) {
    const plan = plans.find(p => p.key === key); if (!plan || busy) throw new Error('No such plan'); busy = true;
    try { fail(await plan.offer.order()); return owned ? 'member' : 'waiting'; }
    catch (e) { if (e.code !== undefined && e.code === cdv.ErrorCode?.PAYMENT_CANCELLED) return 'cancelled'; throw e; }
    finally { busy = false; }
  }
  return { start, buy, restore: () => store ? ask() : Promise.reject(new Error('No Google Play')), refresh: () => store && ask().catch(() => {}), manage: () => store?.manageSubscriptions(cdv.Platform.GOOGLE_PLAY), get owned() { return owned; }, get plans() { return plans; }, get available() { return !!store; } };
}
