import { useEffect, useState } from 'react';
import './ProductDetail.css';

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

const availabilityLabels: Record<string, string> = {
	disponible: 'Disponible',
	'bajo-pedido': 'Bajo pedido',
	consultar: 'Consultar disponibilidad',
	agotado: 'Agotado',
};

export default function ProductDetail() {
	const [product, setProduct] = useState<ApiProduct | null>(null);
	const [selectedImage, setSelectedImage] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		const slug = new URLSearchParams(window.location.search).get('slug')?.trim() ?? '';

		if (!slug) {
			setError('No se ha indicado ningún producto.');
			setLoading(false);
			return;
		}

		let cancelled = false;

		async function loadProduct() {
			try {
				const response = await fetch(`/api/products/${encodeURIComponent(slug)}`);

				if (response.status === 404) {
					if (!cancelled) setError('Producto no encontrado.');
					return;
				}

				if (!response.ok) {
					throw new Error(`HTTP ${response.status}`);
				}

				const data = (await response.json()) as ApiProduct;
				if (!cancelled) {
					setProduct(data);
					setSelectedImage(0);
					document.title = `${data.name} | Qtech`;
				}
			} catch {
				if (!cancelled) {
					setError('No se pudo cargar el producto. Inténtalo de nuevo en unos instantes.');
				}
			} finally {
				if (!cancelled) setLoading(false);
			}
		}

		void loadProduct();

		return () => {
			cancelled = true;
		};
	}, []);

	if (loading) {
		return (
			<p className="status-panel status-panel--roomy" role="status">
				Cargando producto...
			</p>
		);
	}

	if (error || !product) {
		return (
			<div className="status-panel status-panel--roomy status-panel--error" role="alert">
				<p>{error || 'Producto no encontrado.'}</p>
				<a className="btn btn--primary" href="/productos">
					Volver a productos
				</a>
			</div>
		);
	}

	const image = product.images[selectedImage] ?? product.images[0];

	return (
		<article className="product-detail">
			<a className="product-detail__back" href="/productos">
				← Volver a productos
			</a>

			<div className="product-detail__layout">
				<div className="product-detail__media">
					<div className="product-detail__main-image">
						{image ? (
							<img src={image.url} alt={image.alt || product.name} />
						) : (
							<span>Sin imagen</span>
						)}
					</div>

					{product.images.length > 1 && (
						<div className="product-detail__thumbs">
							{product.images.map((item, index) => (
								<button
									key={item.id}
									type="button"
									className={index === selectedImage ? 'is-active' : ''}
									onClick={() => setSelectedImage(index)}
									aria-label={`Ver imagen ${index + 1}`}
								>
									<img src={item.url} alt={item.alt || product.name} />
								</button>
							))}
						</div>
					)}
				</div>

				<div className="product-detail__content">
					<p className="eyebrow product-detail__category">
						{product.category?.name ?? 'Sin categoría'}
					</p>
					<h1>{product.name}</h1>
					<p className="product-detail__description">{product.description}</p>

					<dl className="product-detail__facts">
						{product.deviceType && (
							<div>
								<dt>Tecnología</dt>
								<dd>{product.deviceType.name}</dd>
							</div>
						)}
						{product.model && (
							<div>
								<dt>Modelo</dt>
								<dd>{product.model}</dd>
							</div>
						)}
						{product.sku && (
							<div>
								<dt>Referencia</dt>
								<dd>{product.sku}</dd>
							</div>
						)}
						<div>
							<dt>Disponibilidad</dt>
							<dd>{availabilityLabels[product.availability] ?? product.availability}</dd>
						</div>
						{product.price && (
							<div>
								<dt>Precio</dt>
								<dd>{product.price} €</dd>
							</div>
						)}
					</dl>

					<a className="btn btn--primary" href="/contacto">
						Consultar disponibilidad
					</a>
				</div>
			</div>
		</article>
	);
}
