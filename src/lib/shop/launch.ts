/**
 * Build-time launch gate for the shop. The pages and the checkout API always exist,
 * but nothing links to or indexes the shop until this is true.
 * Flip it (and set SHOP_ENABLED=true on the Pages project) only once the catalogue holds
 * approved prices, Paymob is live and sendMail is wired. See docs/shop-setup.md.
 */
export const shopLaunched = false;
