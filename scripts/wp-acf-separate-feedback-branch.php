<?php
/**
 * Expose Feedback as a separate GraphQL options page and split its branch label.
 *
 * Run with WP-CLI:
 * wp --path=<public> eval-file scripts/wp-acf-separate-feedback-branch.php
 */

if ( ! function_exists( 'acf_get_field' ) ) {
	echo "ACF missing\n";
	return;
}

$group_key = 'group_6a856c356e147';
$field_group = acf_get_field_group( $group_key );
if ( ! $field_group ) {
	echo "ERROR feedback field group not found: $group_key\n";
	return;
}

$field_group['location'] = array(
	array(
		array(
			'param'    => 'options_page',
			'operator' => '==',
			'value'    => 'site-feedback',
		),
	),
);
$field_group['graphql_types']                         = array( 'FeedbackSettings' );
$field_group['map_graphql_types_from_location_rules'] = 0;
$field_group['show_in_graphql']                       = 1;
$field_group['graphql_field_name']                    = 'formFeedbackFields';

$updated_group = acf_update_field_group( $field_group );
if ( ! $updated_group ) {
	echo "ERROR could not expose Feedback group as FeedbackSettings\n";
	return;
}

$fields    = acf_get_fields( $group_key );
if ( ! $fields ) {
	echo "ERROR feedback field group not found: $group_key\n";
	return;
}

$feedback_field = null;
foreach ( $fields as $field ) {
	if ( in_array( $field['name'] ?? '', array( 'branch_label', 'feedback_branch_label' ), true ) ) {
		$feedback_field = $field;
		break;
	}
}

if ( ! $feedback_field ) {
	echo "ERROR branch label field not found in Feedback group $group_key\n";
	return;
}

$legacy_value       = get_option( 'options_branch_label', null );
$has_feedback_value = get_option( 'options_feedback_branch_label', null ) !== null;
$feedback_field['name']               = 'feedback_branch_label';
$feedback_field['graphql_field_name'] = 'feedbackBranchLabel';
$feedback_field['show_in_graphql']    = 1;

$updated_field = acf_update_field( $feedback_field );
if ( ! $updated_field ) {
	echo "ERROR could not update feedback branch field {$feedback_field['key']}\n";
	return;
}

if ( ! $has_feedback_value && null !== $legacy_value ) {
	$updated_value = update_field( $feedback_field['key'], $legacy_value, 'option' );
	if ( ! $updated_value ) {
		echo "ERROR could not copy shared value to feedback_branch_label\n";
		return;
	}
	echo "COPIED shared value to feedback_branch_label\n";
}

if ( function_exists( 'graphql_get_endpoint_url' ) ) {
	do_action( 'graphql_purge_schema_cache' );
}
delete_transient( 'wpgraphql_schema' );
global $wpdb;
$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '%graphql%schema%'" );

echo "DONE feedback_branch_label -> feedbackBranchLabel\n";
