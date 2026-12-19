import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const read = (relativePath: string) => readFileSync(join(root, relativePath), 'utf8');

const componentsCss = read('src/styles/components.css');
const globalCss = read('src/styles/global.css');

test('components.css define las clases semánticas compartidas', () => {
	const expectedClasses = [
		'.card',
		'.card--interactive',
		'.card--compact',
		'.card--lift-sm',
		'.status-panel',
		'.status-panel--error',
		'.status-panel--roomy',
		'.status-panel--compact',
		'.status-panel--start',
		'.retry-button',
		'.eyebrow',
		'.highlight-list',
		'.leaf-number',
		'.form-field',
		'.form-control',
	];

	for (const className of expectedClasses) {
		assert.ok(componentsCss.includes(className), `Falta ${className} en components.css`);
	}
});

test('components.css usa tokens del tema en lugar de colores fijos', () => {
	assert.doesNotMatch(componentsCss, /#[0-9a-fA-F]{3,8}\b/);
	assert.match(componentsCss, /var\(--md-sys-color-primary\)/);
	assert.match(componentsCss, /var\(--md-sys-color-error-container\)/);
	assert.match(componentsCss, /var\(--color-border\)/);
});

test('los estados de error usan tokens compatibles con modo claro y oscuro', () => {
	const errorSelectors = [
		'ProductDetail.css',
		'ProductFilter.css',
		'RecentSolutions.css',
		'ServicesByDevice.css',
		'ServicesList.css',
	];

	for (const file of errorSelectors) {
		const content = read(`src/components/${file}`);
		assert.doesNotMatch(
			content,
			/#(?:fecaca|fef2f2|b91c1c)\b/i,
			`${file} conserva colores de error sin variante oscura`,
		);
	}
});

test('los componentes de error usan el panel semántico compartido', () => {
	const productFilter = read('src/components/ProductFilter.tsx');
	const productDetail = read('src/components/ProductDetail.tsx');
	const recentSolutions = read('src/components/RecentSolutions.tsx');
	const servicesByDevice = read('src/components/ServicesByDevice.tsx');
	const servicesList = read('src/components/ServicesList.tsx');

	for (const [name, content] of [
		['ProductFilter.tsx', productFilter],
		['ProductDetail.tsx', productDetail],
		['RecentSolutions.tsx', recentSolutions],
		['ServicesByDevice.tsx', servicesByDevice],
		['ServicesList.tsx', servicesList],
	] as const) {
		assert.match(content, /className="[^"]*status-panel/, `${name} no usa status-panel`);
		assert.match(content, /className="[^"]*status-panel--error/, `${name} no usa status-panel--error`);
	}
});

test('los botones de reintento usan la clase semántica retry-button', () => {
	for (const file of [
		'ProductFilter.tsx',
		'RecentSolutions.tsx',
		'ServicesByDevice.tsx',
		'ServicesList.tsx',
	]) {
		const content = read(`src/components/${file}`);
		assert.match(content, /className="retry-button"/, `${file} no usa retry-button`);
	}
});

test('las tarjetas compartidas usan card y card--interactive', () => {
	const expectations: Array<[string, RegExp]> = [
		['src/components/ProductFilter.tsx', /className="card card--interactive product-card"/],
		['src/components/ServicesList.tsx', /className="card card--interactive services-list__card"/],
		['src/components/ServicesByDevice.tsx', /className="card card--interactive device-services__card"/],
		['src/components/RecentSolutions.tsx', /className="card card--compact card--interactive card--lift-sm recent-solutions__item"/],
		['src/pages/index.astro', /class="card card--interactive services-list__card"/],
		['src/pages/servicios.astro', /class="card steps__item"/],
		['src/pages/servicios.astro', /class="card pricing__price-card"/],
		['src/pages/contacto.astro', /class="card contact-map"/],
	];

	for (const [file, pattern] of expectations) {
		assert.match(read(file), pattern, `${file} no aplica las clases de card esperadas`);
	}
});

test('formularios y listas usan las clases semánticas compartidas', () => {
	const contactForm = read('src/components/ContactForm.tsx');
	const productFilter = read('src/components/ProductFilter.tsx');
	const servicesList = read('src/components/ServicesList.tsx');
	const servicesByDevice = read('src/components/ServicesByDevice.tsx');
	const indexPage = read('src/pages/index.astro');

	assert.match(contactForm, /className="form-field"/);
	assert.match(contactForm, /className="form-control"/);
	assert.match(contactForm, /className="btn btn--primary"/);
	assert.match(read('src/pages/contacto.astro'), /class="contact-form__intro"/);
	assert.match(read('src/pages/contacto.astro'), /class="eyebrow"/);
	assert.match(productFilter, /className="form-field"/);
	assert.match(productFilter, /className="form-control"/);
	assert.match(productFilter, /className="eyebrow product-card__category"/);
	assert.match(servicesList, /className="leaf-number"/);
	assert.match(servicesList, /className="highlight-list"/);
	assert.match(servicesByDevice, /className="highlight-list"/);
	assert.match(indexPage, /class="leaf-number"/);
	assert.match(indexPage, /class="highlight-list"/);
});

test('components.css está cargado en el layout global', () => {
	const layout = read('src/layouts/Layout.astro');
	assert.match(layout, /import '\.\.\/styles\/components\.css';/);
});

test('la estrella decorativa se define una sola vez mediante --clip-star', () => {
	assert.match(globalCss, /--clip-star:\s*polygon\(/);
	assert.ok(
		(globalCss.match(/polygon\(/g) ?? []).length === 1,
		'global.css debe contener una única definición de polygon para --clip-star',
	);

	const files = [
		'src/styles/global.css',
		'src/styles/components.css',
		'src/pages/index.astro',
		'src/components/ServicesByDevice.css',
		'src/components/ServicesList.css',
	];

	for (const file of files) {
		const content = read(file);
		assert.doesNotMatch(
			content,
			/clip-path:\s*polygon\(/,
			`${file} repite el polygon en lugar de usar var(--clip-star)`,
		);
	}
});

test('no quedan selectores CSS huérfanos de los patrones extraídos', () => {
	const removedSelectors = [
		'product-detail__status',
		'product-filter__status',
		'product-filter__empty',
		'product-filter__retry',
		'product-filter__search',
		'services-list__status',
		'services-list__retry',
		'services-list__highlights',
		'services-list__number',
		'device-services__status',
		'device-services__empty',
		'device-services__retry',
		'device-services__highlights',
		'recent-solutions__status',
		'recent-solutions__eyebrow',
		'contact-form__eyebrow',
		'contact-form__field',
		'contact-form__submit',
		'contact-form__secondary',
	];
	const sourceFiles = [
		'src/components/ContactForm.css',
		'src/components/ContactForm.tsx',
		'src/components/ProductDetail.css',
		'src/components/ProductDetail.tsx',
		'src/components/ProductFilter.css',
		'src/components/ProductFilter.tsx',
		'src/components/RecentSolutions.css',
		'src/components/RecentSolutions.tsx',
		'src/components/ServicesByDevice.css',
		'src/components/ServicesByDevice.tsx',
		'src/components/ServicesList.css',
		'src/components/ServicesList.tsx',
		'src/pages/index.astro',
	];

	for (const file of sourceFiles) {
		const content = read(file);
		for (const selector of removedSelectors) {
			assert.ok(
				!content.includes(selector),
				`${file} todavía referencia el selector extraído ${selector}`,
			);
		}
	}
});
