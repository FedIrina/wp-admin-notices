<?php
/**
 * Plugin Name: WP Admin Notices
 * Description: Скрывает системные уведомления в админке; показ по кнопке. Для тех, кому надоело, что контент страницы после загрузки сдвигается вниз из-за системных уведомлений.
 * Version:     1.0.0
 * Plugin URI: https://github.com/FedIrina/wp-admin-notices
 * Author:      Ирина Федорова
 * Author URI: https://github.com/FedIrina
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: wp-admin-notices
 *
 * @package WP_Admin_Notices
 */

defined( 'ABSPATH' ) || exit;

/**
 * Версия плагина для cache busting при подключении assets.
 *
 * @var string
 */
define( 'WP_ADMIN_NOTICES_VERSION', '1.0.0' );

/**
 * Выводит кнопку переключения видимости системных уведомлений.
 *
 * Вызывается в начале admin_notices / network_admin_notices / user_admin_notices,
 * чтобы кнопка попала в HTML до остальных notice. Счётчик (0) обновляется в JS.
 * Повторный вызов на том же запросе игнорируется (static $rendered).
 *
 * @return void
 */
function wp_admin_notices_render_toggle_button() {
	static $rendered = false;

	if ( $rendered ) {
		return;
	}

	$rendered = true;
	?>
	<button type="button" id="wp-admin-notices-toggle" class="wp-admin-notices-toggle is-pending" aria-expanded="false">
		<?php
		echo esc_html(
			sprintf(
				/* translators: %d: number of admin notices */
				__( 'Показать системные сообщения (%d)', 'wp-admin-notices' ),
				0
			)
		);
		?>
	</button>
	<?php
}

add_action( 'admin_notices', 'wp_admin_notices_render_toggle_button', PHP_INT_MIN );
add_action( 'network_admin_notices', 'wp_admin_notices_render_toggle_button', PHP_INT_MIN );
add_action( 'user_admin_notices', 'wp_admin_notices_render_toggle_button', PHP_INT_MIN );

/**
 * Подключает стили и скрипт плагина в админке.
 *
 * Передаёт в JS подписи кнопки через wp_localize_script (объект wpAdminNotices).
 *
 * @return void
 */
function wp_admin_notices_enqueue_assets() {
	wp_enqueue_style(
		'wp-admin-notices',
		plugins_url( 'assets/admin.css', __FILE__ ),
		array(),
		WP_ADMIN_NOTICES_VERSION
	);

	wp_enqueue_script(
		'wp-admin-notices',
		plugins_url( 'assets/admin.js', __FILE__ ),
		array(),
		WP_ADMIN_NOTICES_VERSION,
		true
	);

	wp_localize_script(
		'wp-admin-notices',
		'wpAdminNotices',
		array(
			'show' => __( 'Показать системные сообщения (%d)', 'wp-admin-notices' ),
			'hide' => __( 'Скрыть системные сообщения', 'wp-admin-notices' ),
		)
	);
}
add_action( 'admin_enqueue_scripts', 'wp_admin_notices_enqueue_assets' );
