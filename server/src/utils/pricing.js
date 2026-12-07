// Best matching offer wins; offers do not stack
export function applyOffers(mobile, offers, now = new Date()) {
  const discount = offers
    .filter((o) => o.active && new Date(o.endsAt) > now)
    .filter((o) => !o.brand || o.brand.toLowerCase() === mobile.brand.toLowerCase())
    .reduce((best, o) => Math.max(best, o.discountPercent), 0);

  return { discount, finalPrice: Math.round(mobile.price * (1 - discount / 100)) };
}
