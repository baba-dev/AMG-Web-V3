<?php
/**
 * Read-only inventory for WP-CLI, executed on the existing WordPress host.
 * wp --path=/actual/wordpress/root eval-file /path/to/legacy-wordpress-inventory.php
 * Do not include customer records, order data, private content, API keys or options dumps.
 * The output is a candidate URL inventory, not proof of public HTTP accessibility.
 */
if (!defined('WP_CLI') || !WP_CLI) {
    exit(1);
}
$rows = array();
$home = home_url('/');
$home_host = strtolower((string) wp_parse_url($home, PHP_URL_HOST));
$add = static function ($url, $type) use (&$rows, $home_host) {
    if (!is_string($url) || $url === '') return;
    $parts = wp_parse_url($url);
    if (!is_array($parts) || !isset($parts['host']) || strtolower($parts['host']) !== $home_host) return;
    $path = isset($parts['path']) ? $parts['path'] : '/';
    // Query-based WordPress permalinks only. Never include arbitrary query tokens.
    $query = '';
    if (isset($parts['query'])) {
        parse_str($parts['query'], $params);
        $safe = array_intersect_key($params, array_flip(array('p','page_id','attachment_id','cat','tag','post_type')));
        if ($safe) $query = '?' . http_build_query($safe, '', '&', PHP_QUERY_RFC3986);
    }
    $url_path = $path . $query;
    $rows[$url_path . '|' . $type] = array('path' => $url_path, 'type' => $type);
};
$add($home, 'home');
$types = get_post_types(array('public' => true), 'names');
foreach ($types as $type) {
    // Explicitly exclude transactional and internal objects regardless of plugin registration.
    if (in_array($type, array('shop_order','shop_order_refund','shop_coupon','shop_subscription','user_request'), true)) continue;
    $archive = get_post_type_archive_link($type);
    if ($archive) $add($archive, 'archive:' . $type);
    $page = 1;
    do {
        $q = new WP_Query(array(
            'post_type' => $type, 'post_status' => $type === 'attachment' ? 'inherit' : 'publish',
            'posts_per_page' => 200, 'paged' => $page++, 'fields' => 'ids',
            'orderby' => 'ID', 'order' => 'ASC', 'no_found_rows' => true,
            'ignore_sticky_posts' => true, 'update_post_meta_cache' => false, 'update_post_term_cache' => false,
        ));
        foreach ($q->posts as $id) {
            if (get_post_status($id) !== 'publish' || get_post_field('post_password', $id) !== '') continue;
            $add(get_permalink($id), $type);
            if ($type === 'attachment') {
                // Only published-parent attachments; unlinked uploads need manual review.
                $parent = (int) wp_get_post_parent_id($id);
                if ($parent && get_post_status($parent) === 'publish' && get_post_field('post_password', $parent) === '') {
                    $add(wp_get_attachment_url($id), 'published-parent-attachment');
                }
            }
        }
    } while (count($q->posts) === 200);
}
foreach (get_taxonomies(array('public' => true), 'names') as $taxonomy) {
    $offset = 0;
    do {
        $terms = get_terms(array('taxonomy' => $taxonomy, 'hide_empty' => true, 'number' => 200, 'offset' => $offset, 'fields' => 'ids', 'orderby' => 'term_id', 'order' => 'ASC'));
        if (is_wp_error($terms)) break;
        foreach ($terms as $term) {
            $url = get_term_link((int)$term, $taxonomy);
            if (!is_wp_error($url)) $add($url, 'taxonomy:' . $taxonomy);
        }
        $offset += count($terms);
    } while (count($terms) === 200);
}
if (function_exists('wc_get_page_id')) {
    foreach (array('shop','cart','checkout','myaccount','terms') as $key) {
        $id = wc_get_page_id($key);
        if ($id > 0) $add(get_permalink($id), 'woocommerce:' . $key);
    }
}
ksort($rows, SORT_STRING);
echo wp_json_encode(array(
    'generatedAt' => gmdate('c'),
    'homeHost' => $home_host,
    'permalinkStructure' => (string) get_option('permalink_structure'),
    'paths' => array_values($rows),
    'limitations' => array('No private content or customer records.', 'Reconcile against public sitemap, access logs, payment integrations and search console exports.'),
), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
