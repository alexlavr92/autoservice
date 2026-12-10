<?php
/**
 * Expose the Contact form fields through a separate GraphQL options page.
 *
 * Run with WP-CLI:
 * wp --path=<public> eval-file scripts/wp-acf-separate-contact-form.php
 */

if ( ! function_exists( 'acf_get_field_group' ) ) {
	echo "ACF missing\n";
	return;
}

$group_key = 'group_6a85673864a33';
$field_group = acf_get_field_group( $group_key );
if ( ! $field_group ) {
	echo "ERROR contact field group not found: $group_key\n";
	return;
}

$field_group['location'] = array(
	array(
		array(
			'param'    => 'options_page',
			'operator' => '==',
			'value'    => 'site-contact-form',
		),
	),
);
$field_group['graphql_types']                         = array( 'ContactSettings' );
$field_group['map_graphql_types_from_location_rules'] = 0;
$field_group['show_in_graphql']                       = 1;
$field_group['graphql_field_name']                    = 'formContactFields';

$updated_group = acf_update_field_group( $field_group );
if ( ! $updated_group ) {
	echo "ERROR could not expose Contact group as ContactSettings\n";
	return;
}

if ( function_exists( 'graphql_get_endpoint_url' ) ) {
	do_action( 'graphql_purge_schema_cache' );
}
delete_transient( 'wpgraphql_schema' );
global $wpdb;
$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '%graphql%schema%'" );

echo "DONE formContactFields -> ContactSettings\n";
