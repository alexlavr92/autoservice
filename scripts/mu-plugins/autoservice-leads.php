<?php
/**
 * Form leads: REST endpoint, email + Max notifications.
 *
 * Copy to wp-content/mu-plugins/autoservice-leads.php
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'acf/init', 'autoservice_leads_register_fields' );
add_action( 'rest_api_init', 'autoservice_leads_register_routes' );
add_filter( 'rest_pre_serve_request', 'autoservice_leads_rest_cors', 15, 4 );
add_filter( 'rest_authentication_errors', 'autoservice_leads_allow_public', 20 );

function autoservice_leads_register_fields() {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	acf_add_local_field_group(
		array(
			'key'                   => 'group_as_opt_notifications',
			'title'                 => 'Уведомления о заявках',
			'fields'                => array(
				array(
					'key'             => 'field_as_notify_intro',
					'label'           => '',
					'name'            => '',
					'type'            => 'message',
					'message'         => 'Если филиал выбран, заявка уходит на email этого филиала, в его чат Max и на дополнительные email ниже. Если филиал не выбран, письмо уходит на email всех филиалов с пометкой «Филиал не выбран», на дополнительные email и в отдельный чат Max. Форма Feedback отправляется менеджеру по работе с клиентами и на дополнительные email. Для Max создайте бота, добавьте его в чаты и укажите токен и chat_id ниже.',
					'new_lines'       => 'wpautop',
					'esc_html'        => 0,
					'show_in_graphql' => 0,
				),
				array(
					'key'          => 'field_as_notify_emails',
					'label'        => 'Дополнительные email для заявок',
					'name'         => 'notify_emails',
					'type'         => 'repeater',
					'instructions' => 'Копии всех заявок, включая Feedback, отправляются на эти адреса дополнительно к email филиала или менеджера.',
					'layout'       => 'table',
					'button_label' => 'Добавить email',
					'sub_fields'   => array(
						array(
							'key'      => 'field_as_notify_emails_email',
							'label'    => 'Email',
							'name'     => 'email',
							'type'     => 'email',
							'required' => 1,
						),
					),
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_feedback_manager_email',
					'label'           => 'Email менеджера по работе с клиентами',
					'name'            => 'feedback_manager_email',
					'type'            => 'email',
					'instructions'    => 'Получатель формы Feedback. Копия также уходит на дополнительные email выше.',
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_max_bot_token',
					'label'           => 'Токен бота Max',
					'name'            => 'max_bot_token',
					'type'            => 'text',
					'instructions'    => 'Токен из настроек чат-бота на platform-api2.max.ru.',
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_max_chat_id_1',
					'label'           => 'Max chat_id Филиал 1, Дорожная',
					'name'            => 'max_chat_id_1',
					'type'            => 'text',
					'instructions'    => 'ID чата Max филиала на Дорожной',
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_max_chat_id_2',
					'label'           => 'Max chat_id Филиал 2, 1 Мая',
					'name'            => 'max_chat_id_2',
					'type'            => 'text',
					'instructions'    => 'ID чата Max филиала на 1 Мая',
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_max_chat_id_3',
					'label'           => 'Max chat_id Филиал 3, Бородинская',
					'name'            => 'max_chat_id_3',
					'type'            => 'text',
					'instructions'    => 'ID чата Max филиала на Бородинской',
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_max_chat_id_unassigned',
					'label'           => 'Max chat_id, если филиал не выбран',
					'name'            => 'max_chat_id_unassigned',
					'type'            => 'text',
					'instructions'    => 'ID чата Max для заявок, в которых филиал не выбран. В чаты филиалов такие заявки не отправляются.',
					'show_in_graphql' => 0,
				),
				array(
					'key'             => 'field_as_smartcaptcha_secret',
					'label'           => 'Секрет SmartCaptcha',
					'name'            => 'smartcaptcha_secret',
					'type'            => 'text',
					'instructions'    => 'Серверный ключ Яндекс SmartCaptcha. Пока пустой — капча не проверяется. Клиентский ключ задаётся во фронте (NEXT_PUBLIC_YANDEX_SMARTCAPTCHA_SITEKEY).',
					'show_in_graphql' => 0,
				),
				array(
					'key'           => 'field_as_cors_origins',
					'label'         => 'CORS origins фронта',
					'name'          => 'cors_origins',
					'type'          => 'textarea',
					'instructions'  => 'По одному origin на строку. Нужны, чтобы браузер мог слать заявки на WP.',
					'default_value' => "http://localhost:3000\nhttp://127.0.0.1:3000",
					'rows'          => 4,
					'new_lines'     => '',
					'show_in_graphql' => 0,
				),
			),
			'location'              => array(
				array(
					array(
						'param'    => 'options_page',
						'operator' => '==',
						'value'    => 'site-notifications',
					),
				),
			),
			'position'              => 'normal',
			'style'                 => 'default',
			'label_placement'       => 'top',
			'instruction_placement' => 'label',
			'active'                => true,
			'show_in_graphql'       => 0,
		)
	);
}

function autoservice_leads_allow_public( $result ) {
	if ( ! is_wp_error( $result ) ) {
		return $result;
	}

	if ( 'rest_cookie_invalid_nonce' !== $result->get_error_code() ) {
		return $result;
	}

	$route = isset( $GLOBALS['wp']->query_vars['rest_route'] ) ? $GLOBALS['wp']->query_vars['rest_route'] : '';
	if ( 0 === strpos( $route, '/autoservice/v1/lead' ) ) {
		return true;
	}

	return $result;
}

function autoservice_leads_register_routes() {
	register_rest_route(
		'autoservice/v1',
		'/lead',
		array(
			array(
				'methods'             => 'POST',
				'callback'            => 'autoservice_leads_handle',
				'permission_callback' => '__return_true',
			),
			array(
				'methods'             => 'OPTIONS',
				'callback'            => 'autoservice_leads_options',
				'permission_callback' => '__return_true',
			),
		)
	);
}

function autoservice_leads_options() {
	return new WP_REST_Response( null, 204 );
}

function autoservice_leads_option( $name ) {
	if ( function_exists( 'get_field' ) ) {
		$value = get_field( $name, 'option' );
		if ( null !== $value && false !== $value && '' !== $value ) {
			return $value;
		}
	}

	return get_option( 'options_' . $name, '' );
}

function autoservice_leads_allowed_origins() {
	$raw   = autoservice_leads_option( 'cors_origins' );
	$lines = preg_split( '/\r\n|\r|\n/', (string) $raw );
	$origins = array();

	foreach ( $lines as $line ) {
		$line = untrailingslashit( trim( $line ) );
		if ( $line ) {
			$origins[] = $line;
		}
	}

	if ( ! $origins ) {
		$origins = array( 'http://localhost:3000', 'http://127.0.0.1:3000' );
	}

	return $origins;
}

function autoservice_leads_apply_cors() {
	$origin  = isset( $_SERVER['HTTP_ORIGIN'] ) ? esc_url_raw( wp_unslash( $_SERVER['HTTP_ORIGIN'] ) ) : '';
	$origin  = untrailingslashit( $origin );
	$allowed = autoservice_leads_allowed_origins();

	if ( $origin && in_array( $origin, $allowed, true ) ) {
		header( 'Access-Control-Allow-Origin: ' . $origin );
		header( 'Access-Control-Allow-Methods: POST, OPTIONS' );
		header( 'Access-Control-Allow-Headers: Content-Type' );
		header( 'Access-Control-Max-Age: 86400' );
		header( 'Vary: Origin' );
	}
}

function autoservice_leads_rest_cors( $served, $result, $request, $server ) {
	unset( $result, $server );

	$route = $request->get_route();
	if ( 0 !== strpos( $route, '/autoservice/v1/' ) ) {
		return $served;
	}

	autoservice_leads_apply_cors();

	if ( 'OPTIONS' === $request->get_method() ) {
		status_header( 204 );
		return true;
	}

	return $served;
}

function autoservice_leads_text( $value ) {
	return sanitize_text_field( is_scalar( $value ) ? (string) $value : '' );
}

function autoservice_leads_notify_emails() {
	$emails = array();
	$rows   = autoservice_leads_option( 'notify_emails' );

	if ( is_array( $rows ) ) {
		foreach ( $rows as $row ) {
			$email = '';
			if ( is_array( $row ) ) {
				$email = isset( $row['email'] ) ? (string) $row['email'] : '';
			} elseif ( is_string( $row ) ) {
				$email = $row;
			}
			$email = sanitize_email( $email );
			if ( is_email( $email ) ) {
				$emails[] = $email;
			}
		}
	}

	if ( ! $emails ) {
		$legacy = sanitize_email( (string) autoservice_leads_option( 'notify_email' ) );
		if ( is_email( $legacy ) ) {
			$emails[] = $legacy;
		}
	}

	return array_values( array_unique( $emails ) );
}

function autoservice_leads_branches() {
	$chat_ids = array(
		'dorozhnaya'   => trim( (string) autoservice_leads_option( 'max_chat_id_1' ) ),
		'maya'         => trim( (string) autoservice_leads_option( 'max_chat_id_2' ) ),
		'borodinskaya' => trim( (string) autoservice_leads_option( 'max_chat_id_3' ) ),
	);
	$posts = get_posts(
		array(
			'post_type'      => 'branch',
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'orderby'        => array(
				'menu_order' => 'ASC',
				'title'      => 'ASC',
			),
		)
	);
	$branches = array();

	foreach ( $posts as $post ) {
		$slug = sanitize_key( $post->post_name );
		if ( '' === $slug ) {
			continue;
		}

		$email = function_exists( 'get_field' )
			? get_field( 'email', $post->ID )
			: get_post_meta( $post->ID, 'email', true );
		$branches[ $slug ] = array(
			'email'   => sanitize_email( (string) $email ),
			'chat_id' => $chat_ids[ $slug ] ?? '',
		);
	}

	return $branches;
}

function autoservice_leads_handle( WP_REST_Request $request ) {
	$params = $request->get_json_params();
	if ( ! is_array( $params ) ) {
		$params = $request->get_params();
	}

	if ( '' !== autoservice_leads_text( $params['website'] ?? '' ) ) {
		return new WP_REST_Response( array( 'ok' => true ), 200 );
	}

	$allowed_types = array( 'contact', 'quick', 'commercial', 'feedback' );
	$type          = sanitize_key( $params['type'] ?? '' );
	$name          = autoservice_leads_text( $params['name'] ?? '' );
	$phone_digits  = preg_replace( '/\D+/', '', (string) ( $params['phone'] ?? '' ) );

	if ( ! in_array( $type, $allowed_types, true ) ) {
		return new WP_Error( 'invalid_type', 'Некорректный тип формы.', array( 'status' => 400 ) );
	}

	if ( mb_strlen( $name ) < 2 ) {
		return new WP_Error( 'invalid_name', 'Укажите имя.', array( 'status' => 400 ) );
	}

	if ( ! preg_match( '/^7\d{10}$/', $phone_digits ) ) {
		return new WP_Error( 'invalid_phone', 'Укажите телефон.', array( 'status' => 400 ) );
	}

	$captcha = autoservice_leads_verify_captcha( $params['captchaToken'] ?? '', $request );
	if ( is_wp_error( $captcha ) ) {
		return $captcha;
	}

	$extra = array();
	if ( isset( $params['extra'] ) && is_array( $params['extra'] ) ) {
		foreach ( array( 'vin', 'partName' ) as $key ) {
			if ( isset( $params['extra'][ $key ] ) && '' !== autoservice_leads_text( $params['extra'][ $key ] ) ) {
				$extra[ $key ] = autoservice_leads_text( $params['extra'][ $key ] );
			}
		}
	}

	$branch_slug = sanitize_key( (string) ( $params['branchSlug'] ?? '' ) );
	if ( 'any' === $branch_slug ) {
		$branch_slug = '';
	}

	$email_tos   = array();
	$max_targets = array();
	$max_token   = trim( (string) autoservice_leads_option( 'max_bot_token' ) );
	$is_feedback = 'feedback' === $type;

	if ( $is_feedback ) {
		$manager = sanitize_email( (string) autoservice_leads_option( 'feedback_manager_email' ) );
		if ( is_email( $manager ) ) {
			$email_tos[] = $manager;
		}
	} else {
		$branches = autoservice_leads_branches();

		if ( $branch_slug ) {
			if ( ! isset( $branches[ $branch_slug ] ) ) {
				return new WP_Error( 'invalid_branch', 'Выбранный филиал не найден.', array( 'status' => 400 ) );
			}

			$branch_record = $branches[ $branch_slug ];
			if ( ! is_email( $branch_record['email'] ) || '' === $branch_record['chat_id'] || '' === $max_token ) {
				return new WP_Error(
					'not_configured',
					'Для выбранного филиала не настроены email и Max.',
					array(
						'status' => 503,
						'branch' => $branch_slug,
					)
				);
			}

			$email_tos[ $branch_slug ]   = $branch_record['email'];
			$max_targets[ $branch_slug ] = $branch_record['chat_id'];
		} else {
			if ( empty( $branches ) ) {
				return new WP_Error( 'not_configured', 'Филиалы для уведомлений не найдены.', array( 'status' => 503 ) );
			}

			foreach ( $branches as $slug => $branch_record ) {
				if ( ! is_email( $branch_record['email'] ) ) {
					return new WP_Error(
						'not_configured',
						'Для одного или нескольких филиалов не настроен email.',
						array(
							'status' => 503,
							'branch' => $slug,
						)
					);
				}
				$email_tos[ $slug ] = $branch_record['email'];
			}

			$unassigned_chat = trim( (string) autoservice_leads_option( 'max_chat_id_unassigned' ) );
			if ( '' === $unassigned_chat || '' === $max_token ) {
				return new WP_Error(
					'not_configured',
					'Не настроен чат Max для заявок без филиала.',
					array( 'status' => 503 )
				);
			}

			$max_targets['unassigned'] = $unassigned_chat;
			$params['branch']          = 'Филиал не выбран';
		}
	}

	foreach ( autoservice_leads_notify_emails() as $email ) {
		if ( ! in_array( $email, $email_tos, true ) ) {
			$email_tos[] = $email;
		}
	}

	$lead = array(
		'type'         => $type,
		'name'         => $name,
		'phone'        => $phone_digits,
		'carBrand'     => autoservice_leads_text( $params['carBrand'] ?? '' ),
		'timing'       => autoservice_leads_text( $params['timing'] ?? '' ),
		'branch'       => autoservice_leads_text( $params['branch'] ?? '' ),
		'branchSlug'   => $branch_slug,
		'message'      => sanitize_textarea_field( (string) ( $params['message'] ?? '' ) ),
		'service'      => autoservice_leads_text( $params['service'] ?? '' ),
		'extra'        => $extra,
	);

	if ( empty( $email_tos ) ) {
		return new WP_Error(
			'not_configured',
			'Email получателя не настроен.',
			array( 'status' => 503 )
		);
	}

	$email_body = autoservice_leads_format_message( $lead );
	$subject = 'Новая заявка с сайта — ' . autoservice_leads_type_label( $type );
	$headers = array( 'Content-Type: text/plain; charset=UTF-8' );
	$email_failed = array();
	$max_failed   = array();

	foreach ( $email_tos as $slug => $email_to ) {
		if ( ! wp_mail( $email_to, $subject, $email_body, $headers ) ) {
			$email_failed[] = 'email' . ( is_string( $slug ) ? ':' . $slug : '' );
		}
	}

	foreach ( $max_targets as $slug => $chat_id ) {
		$max_result = autoservice_leads_send_max( $max_token, $chat_id, $email_body );
		if ( is_wp_error( $max_result ) ) {
			$max_failed[] = 'max:' . $slug;
		}
	}

	if ( ! $email_failed && ! $max_failed ) {
		return new WP_REST_Response(
			array(
				'ok'       => true,
				'delivery' => 'full',
			),
			200
		);
	}

	// Email already went out. Max failure is a partial delivery, not a rejected lead.
	if ( ! $email_failed && $max_failed ) {
		return new WP_REST_Response(
			array(
				'ok'       => true,
				'delivery' => 'partial',
				'email'    => 'sent',
				'max'      => 'failed',
				'channels' => $max_failed,
			),
			200
		);
	}

	return new WP_Error(
		'delivery_failed',
		'Не удалось отправить заявку.',
		array(
			'status'   => 502,
			'channels' => array_merge( $email_failed, $max_failed ),
		)
	);
}

function autoservice_leads_client_ip( WP_REST_Request $request ) {
	$forwarded = $request->get_header( 'x_forwarded_for' );
	if ( $forwarded ) {
		$parts = explode( ',', $forwarded );
		$ip    = trim( $parts[0] );
		if ( filter_var( $ip, FILTER_VALIDATE_IP ) ) {
			return $ip;
		}
	}

	$remote = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	return filter_var( $remote, FILTER_VALIDATE_IP ) ? $remote : '';
}

function autoservice_leads_verify_captcha( $token, WP_REST_Request $request ) {
	$secret = trim( (string) autoservice_leads_option( 'smartcaptcha_secret' ) );
	if ( '' === $secret ) {
		return true;
	}

	$token = trim( (string) $token );
	if ( '' === $token ) {
		return new WP_Error( 'captcha_failed', 'Капча не пройдена.', array( 'status' => 403 ) );
	}

	$body = array(
		'secret' => $secret,
		'token'  => $token,
	);
	$ip = autoservice_leads_client_ip( $request );
	if ( $ip ) {
		$body['ip'] = $ip;
	}

	$response = wp_remote_post(
		'https://smartcaptcha.cloud.yandex.ru/validate',
		array(
			'timeout' => 10,
			'body'    => $body,
		)
	);

	if ( is_wp_error( $response ) ) {
		return new WP_Error( 'captcha_failed', 'Капча не пройдена.', array( 'status' => 403 ) );
	}

	$data = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( ! is_array( $data ) || 'ok' !== ( $data['status'] ?? '' ) ) {
		return new WP_Error( 'captcha_failed', 'Капча не пройдена.', array( 'status' => 403 ) );
	}

	return true;
}

function autoservice_leads_type_label( $type ) {
	$labels = array(
		'contact'    => 'Форма обратной связи',
		'quick'      => 'Быстрая заявка',
		'commercial' => 'Коммерческое предложение',
		'feedback'   => 'Фидбек',
	);

	return isset( $labels[ $type ] ) ? $labels[ $type ] : $type;
}

function autoservice_leads_format_message( $lead ) {
	$lines   = array();
	$lines[] = 'Новая заявка: ' . autoservice_leads_type_label( $lead['type'] );
	$lines[] = '';
	$lines[] = 'Имя: ' . $lead['name'];
	$lines[] = 'Телефон: +' . $lead['phone'];

	if ( $lead['service'] ) {
		$lines[] = 'Услуга: ' . $lead['service'];
	}
	if ( $lead['carBrand'] ) {
		$lines[] = 'Марка: ' . $lead['carBrand'];
	}
	if ( $lead['timing'] ) {
		$lines[] = 'Срок: ' . $lead['timing'];
	}
	if ( 'Филиал не выбран' === $lead['branch'] ) {
		$lines[] = 'Филиал не выбран';
	} elseif ( $lead['branch'] ) {
		$lines[] = 'Филиал: ' . $lead['branch'];
	}
	if ( ! empty( $lead['extra']['vin'] ) ) {
		$lines[] = 'VIN: ' . $lead['extra']['vin'];
	}
	if ( ! empty( $lead['extra']['partName'] ) ) {
		$lines[] = 'Запчасть: ' . $lead['extra']['partName'];
	}
	if ( $lead['message'] ) {
		$lines[] = 'Сообщение: ' . $lead['message'];
	}

	return implode( "\n", $lines );
}

function autoservice_leads_format_max_json( $lead ) {
	$payload = array(
		'type'  => $lead['type'],
		'name'  => $lead['name'],
		'phone' => '+' . $lead['phone'],
	);

	foreach ( array( 'service', 'carBrand', 'timing', 'branch', 'message' ) as $key ) {
		if ( ! empty( $lead[ $key ] ) ) {
			$payload[ $key ] = $lead[ $key ];
		}
	}

	if ( ! empty( $lead['extra']['vin'] ) ) {
		$payload['vin'] = $lead['extra']['vin'];
	}
	if ( ! empty( $lead['extra']['partName'] ) ) {
		$payload['partName'] = $lead['extra']['partName'];
	}
	// if ( ! empty( $lead['branchMaxUrl'] ) ) {
	// 	$payload['branchMaxUrl'] = $lead['branchMaxUrl'];
	// }

	return wp_json_encode( $payload, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT );
}

function autoservice_leads_send_max( $token, $chat_id, $text ) {
	$query = array();
	if ( '' !== $chat_id ) {
		$query['user_id'] = $chat_id;
	} 
	//else {
	//	$query['user_id'] = $user_id;
	//}

	$url = add_query_arg( $query, 'https://platform-api2.max.ru/messages' );

	$response = wp_remote_post(
		$url,
		array(
			'timeout' => 15,
			'headers' => array(
				'Authorization' => $token,
				'Content-Type'  => 'application/json',
			),
			'body'    => wp_json_encode( array( 'text' => $text ) ),
		)
	);

	// $log_file = WP_CONTENT_DIR . '/max-api.log';
	// $token_length = strlen( $token );
	// $token_suffix = $token_length > 4 ? substr( $token, -4 ) : '****';
	// $log_message = sprintf(
	// 	"[%s] URL: %s\nchat_id: %s\ntoken: [masked], length=%d, ending=%s\n",
	// 	gmdate( 'c' ),
	// 	$url,
	// 	$chat_id,
	// 	$token_length,
	// 	$token_suffix
	// );
	// if ( is_wp_error( $response ) ) {
	// 	$log_message .= sprintf(
	// 		"WP_Error %s: %s\n",
	// 		$response->get_error_code(),
	// 		$response->get_error_message(),
	// 	);
	// } else {
	// 	$log_message .= sprintf(
	// 		"HTTP %d: %s\n",
	// 		(int) wp_remote_retrieve_response_code( $response ),
	// 		wp_remote_retrieve_body( $response ),
	// 	);
	// }
	// error_log( $log_message, 3, $log_file );

	if ( is_wp_error( $response ) ) {
		return $response;
	}

	$code = (int) wp_remote_retrieve_response_code( $response );
	if ( $code < 200 || $code >= 300 ) {
		return new WP_Error( 'max_http', 'Max API error ' . $code );
	}

	return true;
}
