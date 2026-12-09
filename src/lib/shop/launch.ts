/**
 * Build-time launch gate for the shop. The owner decided to retire the legacy WooCommerce
 * /shop hold and launch the V3 shop (which does not preserve old orders, accounts or checkout).
 * Checkout also needs SHOP_ENABLED=true on the Pages project; until then /api/checkout returns 503.
 * See docs/shop-setup.md.
 */
export const shopLaunched = true;
