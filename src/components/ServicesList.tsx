import { useCallback, useEffect, useState } from 'react';
import './ServicesList.css';

interface ApiService {
	id: number;
	slug: string;
	title: string;
	description: string;
	highlights: string[];
	featured: boolean;
	sortOrder: number;
}

interface ServicesResponse {
	data: ApiService[];
}

interface ServicesListProps {
	featuredOnly?: boolean;
}

export default function ServicesList({ featuredOnly = false }: ServicesListProps) {
	const [services, setServices] = useState<ApiService[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const loadServices = useCallback(async () => {
		setLoading(true);
		setError('');

		try {
			const query = featuredOnly ? '?featured=true' : '';
			const response = await fetch(`/api/services${query}`);
			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}
			const payload = (await response.json()) as ServicesResponse;
			setServices(Array.isArray(payload.data) ? payload.data : []);
		} catch {
			setError('No se pudieron cargar los servicios. Inténtalo de nuevo en unos instantes.');
			setServices([]);
		} finally {
			setLoading(false);
		}
	}, [featuredOnly]);

	useEffect(() => {
		void loadServices();
	}, [loadServices]);

	if (loading) {
		return (
			<p className="services-list__status" role="status">
				Cargando servicios...
			</p>
		);
	}

	if (error) {
		return (
			<div className="services-list__status services-list__status--error" role="alert">
				<p>{error}</p>
				<button type="button" className="services-list__retry" onClick={() => void loadServices()}>
					Reintentar
				</button>
			</div>
		);
	}

	if (services.length === 0) {
		return <p className="services-list__status">No hay servicios disponibles por ahora.</p>;
	}

	return (
		<ul className="services-list">
			{services.map((service, index) => (
				<li key={service.id} className="services-list__card">
					<span className="services-list__number">{String(index + 1).padStart(2, '0')}</span>
					<h3>{service.title}</h3>
					<p>{service.description}</p>
					{service.highlights.length > 0 && (
						<ul className="services-list__highlights">
							{service.highlights.map((highlight) => (
								<li key={highlight}>{highlight}</li>
							))}
						</ul>
					)}
				</li>
			))}
		</ul>
	);
}
