import { useCallback, useEffect, useState } from 'react';
import './RecentSolutions.css';

interface ApiDeviceType {
	id: number;
	slug: string;
	name: string;
}

interface ApiSolution {
	id: number;
	slug: string;
	title: string;
	description: string;
	imageUrl: string | null;
	imageAlt: string;
	publishedAt: string;
	deviceType: ApiDeviceType | null;
}

interface SolutionsResponse {
	data: ApiSolution[];
}

export default function RecentSolutions() {
	const [solutions, setSolutions] = useState<ApiSolution[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const loadSolutions = useCallback(async () => {
		setLoading(true);
		setError('');

		try {
			const response = await fetch('/api/solutions?limit=3');
			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}
			const payload = (await response.json()) as SolutionsResponse;
			setSolutions(Array.isArray(payload.data) ? payload.data : []);
		} catch {
			setError('No se pudieron cargar las soluciones recientes.');
			setSolutions([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void loadSolutions();
	}, [loadSolutions]);

	return (
		<aside className="card recent-solutions" aria-labelledby="recent-solutions-title">
			<div className="recent-solutions__header">
				<p className="eyebrow">Soluciones</p>
				<h2 id="recent-solutions-title" className="recent-solutions__title">
					Soluciones recientes
				</h2>
			</div>

			{loading && (
				<p className="status-panel status-panel--compact" role="status">
					Cargando soluciones...
				</p>
			)}

			{!loading && error && (
				<div
					className="status-panel status-panel--compact status-panel--error status-panel--start"
					role="alert"
				>
					<p>{error}</p>
					<button type="button" className="retry-button" onClick={() => void loadSolutions()}>
						Reintentar
					</button>
				</div>
			)}

			{!loading && !error && solutions.length === 0 && (
				<p className="status-panel status-panel--compact">
					Pronto publicaremos nuevas soluciones técnicas.
				</p>
			)}

			{!loading && !error && solutions.length > 0 && (
				<ul
					className="recent-solutions__list"
					tabIndex={0}
					aria-label="Soluciones recientes"
				>
					{solutions.map((solution) => (
						<li
							key={solution.id}
							className="card card--compact card--interactive card--lift-sm recent-solutions__item"
						>
							<div className="recent-solutions__media">
								{solution.imageUrl ? (
									<img
										src={solution.imageUrl}
										alt={solution.imageAlt || solution.title}
										loading="lazy"
									/>
								) : (
									<span className="recent-solutions__placeholder">Sin imagen</span>
								)}
							</div>
							<div className="recent-solutions__body">
								<h3>{solution.title}</h3>
								<p>{solution.description}</p>
							</div>
						</li>
					))}
				</ul>
			)}
		</aside>
	);
}
