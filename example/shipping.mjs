export function shippingPaise(subtotal, express = false) {
  if (express) {
    return 9900;
  }
  if (subtotal >= 50000) {
    return 0;
  }
  return 4900;
}
