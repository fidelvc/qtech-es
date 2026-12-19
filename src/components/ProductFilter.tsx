import { useCallback, useEffect, useMemo, useState } from 'react';
import './ProductFilter.css';

interface ApiCategory {
	id: number;
	slug: string;
	name: string;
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

const availabilityLabels: Record<string, string> = {
	disponible: 'Disponible',
	'bajo-pedido': 'Bajo pedido',
	consultar: 'Consultar disponibilidad',
	agotado: 'Agotado',
};

export default function ProductFilter() {
	const [products, setProducts] = useState<ApiProduct[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState('todos');

	const loadProducts = useCallback(async () => {
		setLoading(true);
		setError('');

		try {
			const response = await fetch('/api/products?limit=100');
			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}
			const payload = (await response.json()) as ProductsResponse;
			setProducts(Array.isArray(payload.data) ? payload.data : []);
		} catch {
			setError('No se pudieron cargar los productos. Inténtalo de nuevo en unos instantes.');
			setProducts([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void loadProducts();
	}, [loadProducts]);

	const categories = useMemo(() => {
		const map = new Map<string, string>();
		for (const product of products) {
			if (product.category) {
				map.set(product.category.slug, product.category.name);
			}
		}
		return [{ slug: 'todos', name: 'Todos' }, ...Array.from(map, ([slug, name]) => ({ slug, name }))];
	}, [products]);

	const filteredProducts = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return products.filter((product) => {
			const matchesCategory =
				category === 'todos' || product.category?.slug === category;
			const matchesQuery =
				normalizedQuery === '' ||
				product.name.toLowerCase().includes(normalizedQuery) ||
				product.description.toLowerCase().includes(normalizedQuery) ||
				(product.sku ?? '').toLowerCase().includes(normalizedQuery);

			return matchesCategory && matchesQuery;
		});
	}, [products, query, category]);

	if (loading) {
		return (
			<p className="product-filter__status" role="status">
				Cargando productos...
			</p>
		);
	}

	if (error) {
		return (
			<div className="product-filter__status product-filter__status--error" role="alert">
				<p>{error}</p>
				<button type="button" className="product-filter__retry" onClick={() => void loadProducts()}>
					Reintentar
				</button>
			</div>
		);
	}

	return (
		<div className="product-filter">
			<div className="product-filter__controls">
				<label className="product-filter__search">
					<span>Buscar producto</span>
					<input
						type="search"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Ej. lámparas, manípulos, pedales..."
					/>
				</label>

				<div className="product-filter__categories" role="group" aria-label="Filtrar por categoría">
					{categories.map((option) => (
						<button
							key={option.slug}
							type="button"
							className={`product-filter__category ${category === option.slug ? 'is-active' : ''}`}
							aria-pressed={category === option.slug}
							onClick={() => setCategory(option.slug)}
						>
							{option.name}
						</button>
					))}
				</div>
			</div>

			<p className="product-filter__count" aria-live="polite">
				{filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
			</p>

			{filteredProducts.length > 0 ? (
				<ul className="product-filter__grid">
					{filteredProducts.map((product) => {
						const cover = product.images[0];

						return (
							<li key={product.id} className="product-card">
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
											<span className="product-card__placeholder">Sin imagen</span>
										)}
									</div>

									<div className="product-card__body">
										<p className="product-card__category">
											{product.category?.name ?? 'Sin categoría'}
										</p>
										<h3>{product.name}</h3>
										<p>{product.description}</p>
										<p className="product-card__meta">
											{product.sku && <span>Ref. {product.sku}</span>}
											<span>
												{availabilityLabels[product.availability] ??
													product.availability}
											</span>
										</p>
									</div>
								</a>
							</li>
						);
					})}
				</ul>
			) : (
				<p className="product-filter__empty">
					No hay productos que coincidan con tu búsqueda. Prueba con otra categoría o término.
				</p>
			)}
		</div>
	);
}
