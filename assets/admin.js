/**
 * @file Скрытие системных notice в админке WordPress и показ по кнопке.
 *
 * CSS по умолчанию скрывает notice в зонах шапки; класс admin-notice-show на body
 * показывает их. Скрипт считает notice, переносит кнопку под h1 и обновляет подпись.
 *
 * @typedef {Object} WpAdminNoticesL10n
 * @property {string} show Шаблон подписи «показать», плейсхолдер %d — количество.
 * @property {string} hide Подпись «скрыть».
 */

(function () {
	'use strict';

	/** @type {WpAdminNoticesL10n} */
	const config = window.wpAdminNotices || {
		show: 'Показать системные сообщения (%d)',
		hide: 'Скрыть системные сообщения',
	};

	/** @type {string} Селектор классов системных уведомлений. */
	const NOTICE_MATCH =
		'.notice, .update-nag, .woocommerce-message, .woocommerce-error, .woocommerce-info';

	/** @type {string} Контейнеры, notice внутри которых не учитываются. */
	const EXCLUDE_ANCESTOR =
		'.wp-list-table, #the-list, .plugin-card, table.widefat, .metabox-holder';

	/** @type {string} Класс на body для показа скрытых notice (см. admin.css). */
	const SHOW_CLASS = 'admin-notice-show';

	/** @type {HTMLButtonElement|null} */
	const button = document.getElementById('wp-admin-notices-toggle');
	if (!button) {
		return;
	}

	/**
	 * Проверяем, что узел — элемент с классом системного уведомления.
	 *
	 * @param {Node|null} node Узел DOM.
	 * @returns {boolean}
	 */
	function isNotice(node) {
		return node && node.nodeType === 1 && node.matches(NOTICE_MATCH);
	}

	/**
	 * Проверяем, что notice входит в зону подсчёта (не внутри таблиц и списков).
	 *
	 * @param {Element} node Узел DOM.
	 * @returns {boolean}
	 */
	function shouldCount(node) {
		if (!isNotice(node) || node.closest(EXCLUDE_ANCESTOR)) {
			return false;
		}
		return true;
	}

	/**
	 * Собираем системные notice в зонах шапки админки.
	 *
	 * Зоны: прямые дети #wpbody-content, прямые дети .wrap, соседи после hr.wp-header-end.
	 *
	 * @returns {Element[]} Уникальный список узлов notice.
	 */
	function collectSystemNotices() {
		const list = [];
		const content = document.getElementById('wpbody-content');
		if (!content) {
			return list;
		}

		/**
		 * @param {Element} node
		 * @returns {void}
		 */
		function add(node) {
			if (!shouldCount(node)) {
				return;
			}
			for (let i = 0; i < list.length; i++) {
				if (list[i] === node) {
					return;
				}
			}
			list.push(node);
		}

		let child = content.firstElementChild;
		while (child) {
			add(child);
			child = child.nextElementSibling;
		}

		const wrap = content.querySelector('.wrap');
		if (!wrap) {
			return list;
		}

		child = wrap.firstElementChild;
		while (child) {
			add(child);
			child = child.nextElementSibling;
		}

		const hr = wrap.querySelector('hr.wp-header-end');
		if (hr) {
			let sibling = hr.nextElementSibling;
			while (sibling && isNotice(sibling)) {
				add(sibling);
				sibling = sibling.nextElementSibling;
			}
		}

		return list;
	}

	/**
	 * @returns {boolean} true, если notice сейчас показаны (есть класс admin-notice-show на body).
	 */
	function isExpanded() {
		return document.body.classList.contains(SHOW_CLASS);
	}

	/**
	 * Обновляем aria-expanded и текст кнопки по состоянию и количеству notice.
	 *
	 * @returns {void}
	 */
	function updateButton() {
		const count = collectSystemNotices().length;
		button.setAttribute('aria-expanded', isExpanded() ? 'true' : 'false');
		button.textContent = isExpanded()
			? config.hide
			: config.show.replace('%d', String(count));
	}

	/**
	 * Переносим кнопку сразу после заголовка страницы (.wp-heading-inline).
	 *
	 * @returns {void}
	 */
	function placeAfterHeading() {
		const heading = document.querySelector('.wrap > h1.wp-heading-inline');
		if (!heading) {
			return;
		}
		heading.insertAdjacentElement('afterend', button);
	}

	/**
	 * Инициализация: позиция кнопки, скрытие при нуле notice, обработчик клика.
	 *
	 * @returns {void}
	 */
	function init() {
		placeAfterHeading();
		button.classList.remove('is-pending');

		const count = collectSystemNotices().length;
		if (!count) {
			button.hidden = true;
			return;
		}

		button.hidden = false;
		button.addEventListener('click', function () {
			document.body.classList.toggle(SHOW_CLASS);
			updateButton();
		});
		updateButton();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
