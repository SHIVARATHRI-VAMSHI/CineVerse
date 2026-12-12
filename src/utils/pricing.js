/**
 * Pure ticket-pricing helpers. Silver rows A-D use base price; Gold E-H adds 50 rupees. CINE20 is first booking only; CINE10 is for repeat bookings.
 */
export const seatClass = (seat) =>
  "EFGH".includes(seat.charAt(0)) ? "Gold" : "Silver";
export const seatPrice = (seat, base) =>
  Number(base) + (seatClass(seat) === "Gold" ? 50 : 0);
export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const subtotal = (b) => b.subtotal ?? Number(b.price) * b.seats.length;
export const paid = (b) => b.total ?? subtotal(b);
// Eligibility is per signed-in customer, based on their stored booking history.
export const eligibleCode = (account, bookings) =>
  !account
    ? ""
    : bookings.some((b) => b.customerId === account.id)
      ? "CINE10"
      : "CINE20";
export const couponRate = (code) =>
  code === "CINE20" ? 0.2 : code === "CINE10" ? 0.1 : 0;
export function lineDiscount(b, code) {
  return round(subtotal(b) * couponRate(code));
}
// Preserve the base subtotal, applied coupon and final paid amount.
export function priceBooking(b, code) {
  const base = subtotal(b),
    discount = lineDiscount(b, code);
  return {
    ...b,
    subtotal: base,
    discount,
    coupon: code || "",
    total: round(base - discount),
  };
}
