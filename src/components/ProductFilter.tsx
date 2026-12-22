import { useCallback, useEffect, useMemo, useState } from 'react';
import './ProductFilter.css';

interface ApiCategory {
	id: number;
	slug: string;
	name: string;
}

interface ApiDeviceType {
	id: number;
	slug: string;
	name: string;
	description: string;
	sortOrder: number;
}

interface ApiProductImage {
	id: number;
	url: string;
	alt: string;
	sortOrder: number;
}

interface ApiProduct {
	id: number;
	slug: string;
	name: string;
	description: string;
	model: string | null;
	sku: string | null;
	price: string | null;
	availability: string;
	featured: boolean;
	sortOrder: number;
	category: ApiCategory | null;
	deviceType: ApiDeviceType | null;
	images: ApiProductImage[];
}

interface ProductsResponse {
	data: ApiProduct[];
	meta: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
	};
}

interface DeviceTypesResponse {
	data: ApiDeviceType[];
}

const availabilityLabels: Record<string, string> = {
	disponible: 'Disponible',
	'bajo-pedido': 'Bajo pedido',
	consultar: 'Consultar disponibilidad',
	agotado: 'Agotado',
};

export default function ProductFilter() {
	const [products, setProducts] = useState<ApiProduct[]>([]);
	const [deviceTypes, setDeviceTypes] = useState<ApiDeviceType[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState('todas');
	const [selectedSlug, setSelectedSlug] = useState('');

	const loadData = useCallback(async () => {
		setLoading(true);
		setError('');

		try {
			const [productsResponse, deviceTypesResponse] = await Promise.all([
				fetch('/api/products?limit=100'),
				fetch('/api/device-types'),
			]);

			if (!productsResponse.ok || !deviceTypesResponse.ok) {
				throw new Error('HTTP error');
			}

			const productsPayload = (await productsResponse.json()) as ProductsResponse;
			const deviceTypesPayload = (await deviceTypesResponse.json()) as DeviceTypesResponse;
			const nextProducts = Array.isArray(productsPayload.data) ? productsPayload.data : [];
			const nextDeviceTypes = Array.isArray(deviceTypesPayload.data)
				? deviceTypesPayload.data
				: [];

			setProducts(nextProducts);
			setDeviceTypes(nextDeviceTypes);
			setSelectedSlug((current) => {
				if (current && nextDeviceTypes.some((item) => item.slug === current)) {
					return current;
				}
				const requested = new URLSearchParams(window.location.search).get('tecnologia')?.trim();
				if (requested && nextDeviceTypes.some((item) => item.slug === requested)) {
					return requested;
				}
				return nextDeviceTypes[0]?.slug ?? '';
			});
		} catch {
			setError('No se pudieron cargar los productos. Inténtalo de nuevo en unos instantes.');
			setProducts([]);
			setDeviceTypes([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void loadData();
	}, [loadData]);

	const activeDevice = useMemo(
		() => deviceTypes.find((item) => item.slug === selectedSlug) ?? deviceTypes[0] ?? null,
		[deviceTypes, selectedSlug],
	);

	const productCountByDevice = useMemo(() => {
		const counts = new Map<string, number>();
		for (const product of products) {
			if (!product.deviceType) continue;
			const slug = product.deviceType.slug;
			counts.set(slug, (counts.get(slug) ?? 0) + 1);
		}
		return counts;
	}, [products]);

	const techProducts = useMemo(() => {
		if (!activeDevice) return [];
		return products.filter((product) => product.deviceType?.slug === activeDevice.slug);
	}, [products, activeDevice]);

	const categories = useMemo(() => {
		const map = new Map<string, string>();
		for (const product of techProducts) {
			if (product.category) {
				map.set(product.category.slug, product.category.name);
			}
		}
		return [
			{ slug: 'todas', name: 'Todos' },
			...Array.from(map, ([slug, name]) => ({ slug, name })),
		];
	}, [techProducts]);

	const filteredProducts = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return techProducts.filter((product) => {
			const matchesCategory =
				category === 'todas' || product.category?.slug === category;
			const matchesQuery =
				normalizedQuery === '' ||
				product.name.toLowerCase().includes(normalizedQuery) ||
				product.description.toLowerCase().includes(normalizedQuery) ||
				(product.model ?? '').toLowerCase().includes(normalizedQuery) ||
				(product.sku ?? '').toLowerCase().includes(normalizedQuery);

			return matchesCategory && matchesQuery;
		});
	}, [techProducts, query, category]);

	const selectTechnology = (slug: string) => {
		setSelectedSlug(slug);
		setCategory('todas');
		setQuery('');

		try {
			const url = new URL(window.location.href);
			url.searchParams.set('tecnologia', slug);
			window.history.replaceState(null, '', url);
		} catch {}
	};

	const showControls = !loading && !error && deviceTypes.length > 0;
	const hasProducts = techProducts.length > 0;

	return (
		<>
			<header className="page-header page-header--catalog">
				<div className="container">
					<p className="page-header__eyebrow">Productos</p>
					<h1 className="page-header__title">Recambios y accesorios</h1>
					<p className="page-header__text">
						Recambios, consumibles y accesorios para tu equipamiento.
					</p>

					{showControls && (
						<div className="catalog-controls product-filter__controls">
							<label className="form-field product-filter__field--tech">
								<span>Tecnología</span>
								<span className="catalog-select-wrap">
									<select
										className="form-control catalog-select"
										value={activeDevice?.slug ?? ''}
										onChange={(event) => selectTechnology(event.target.value)}
									>
										{deviceTypes.map((device) => {
											const count = productCountByDevice.get(device.slug) ?? 0;
											return (
												<option key={device.slug} value={device.slug}>
													{device.name} ({count})
												</option>
											);
										})}
									</select>
									<svg
										className="catalog-select-icon"
										viewBox="0 0 24 24"
										aria-hidden="true"
										focusable="false"
									>
										<path
											d="m6 9 6 6 6-6"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
								</span>
							</label>

							<label className="form-field">
								<span>Tipo de producto</span>
								<span className="catalog-select-wrap">
									<select
										className="form-control catalog-select"
										value={category}
										onChange={(event) => setCategory(event.target.value)}
										disabled={!hasProducts}
									>
										{categories.map((option) => (
											<option key={option.slug} value={option.slug}>
												{option.name}
											</option>
										))}
									</select>
									<svg
										className="catalog-select-icon"
										viewBox="0 0 24 24"
										aria-hidden="true"
										focusable="false"
									>
										<path
											d="m6 9 6 6 6-6"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
								</span>
							</label>

							<label className="form-field">
								<span>Buscar</span>
								<input
									className="form-control"
									type="search"
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									placeholder="Ej. lámpara, filtro, embudo..."
									disabled={!hasProducts}
								/>
							</label>
						</div>
					)}
				</div>
			</header>

			<section className="section section--catalog">
				<div className="container">
					{loading ? (
						<p className="status-panel status-panel--roomy" role="status">
							Cargando productos...
						</p>
					) : error ? (
						<div
							className="status-panel status-panel--roomy status-panel--error"
							role="alert"
						>
							<p>{error}</p>
							<button type="button" className="retry-button" onClick={() => void loadData()}>
								Reintentar
							</button>
						</div>
					) : deviceTypes.length === 0 ? (
						<p className="status-panel status-panel--roomy">
							No hay tecnologías disponibles por ahora.
						</p>
					) : (
						activeDevice && (
							<div
								className="product-filter"
								role="region"
								aria-live="polite"
								aria-labelledby="product-tech-panel-title"
							>
								<div className="product-filter__panel-header">
									<div className="product-filter__panel-copy">
										<h2 id="product-tech-panel-title">{activeDevice.name}</h2>
										<p>{activeDevice.description}</p>
									</div>
									<span className="product-filter__count">
										{filteredProducts.length}{' '}
										{filteredProducts.length === 1 ? 'producto' : 'productos'}
									</span>
								</div>

								{hasProducts ? (
									filteredProducts.length > 0 ? (
										<ul className="product-filter__grid">
											{filteredProducts.map((product) => {
												const cover = product.images[0];

												return (
													<li
														key={product.id}
														className="card card--interactive product-card"
													>
														<a
															className="product-card__link"
															href={`/productos/detalle?slug=${encodeURIComponent(product.slug)}`}
														>
															<div className="product-card__media">
																{cover ? (
																	<img
																		src={cover.url}
																		alt={cover.alt || product.name}
																		loading="lazy"
																	/>
																) : (
																	<span className="product-card__placeholder">
																		Sin imagen
																	</span>
																)}
															</div>

															<p className="eyebrow product-card__category">
																{product.category?.name ?? 'Sin categoría'}
															</p>
															<h3>{product.name}</h3>
															<p className="product-card__description">
																{product.description}
															</p>
															<p className="product-card__meta">
																{product.sku && (
																	<span>Ref. {product.sku}</span>
																)}
																<span>
																	{availabilityLabels[
																		product.availability
																	] ?? product.availability}
																</span>
															</p>
														</a>
													</li>
												);
											})}
										</ul>
									) : (
										<p className="status-panel status-panel--roomy">
											No hay productos que coincidan con tu búsqueda. Prueba con
											otro tipo de producto o término.
										</p>
									)
								) : (
									<p className="status-panel status-panel--roomy">
										Todavía no hay productos publicados para {activeDevice.name}.
										Consúltanos y te ayudamos a localizar el recambio que necesitas.
									</p>
								)}
							</div>
						)
					)}
				</div>
			</section>
		</>
	);
}
