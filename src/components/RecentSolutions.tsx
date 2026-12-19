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
	publishedAt: string;
	deviceType: ApiDeviceType | null;
}

interface SolutionsResponse {
	data: ApiSolution[];
}

function formatDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	return date.toLocaleDateString('es-ES', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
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
		<aside className="recent-solutions" aria-labelledby="recent-solutions-title">
			<div className="recent-solutions__header">
				<p className="recent-solutions__eyebrow">Soluciones</p>
				<h2 id="recent-solutions-title" className="recent-solutions__title">
					Soluciones recientes
				</h2>
			</div>

			{loading && (
				<p className="recent-solutions__status" role="status">
					Cargando soluciones...
				</p>
			)}

			{!loading && error && (
				<div className="recent-solutions__status recent-solutions__status--error" role="alert">
					<p>{error}</p>
					<button type="button" onClick={() => void loadSolutions()}>
						Reintentar
					</button>
				</div>
			)}

			{!loading && !error && solutions.length === 0 && (
				<p className="recent-solutions__status">Pronto publicaremos nuevas soluciones técnicas.</p>
			)}

			{!loading && !error && solutions.length > 0 && (
				<ul className="recent-solutions__list">
					{solutions.map((solution) => {
						const date = formatDate(solution.publishedAt);

						return (
							<li key={solution.id} className="recent-solutions__item">
								<div className="recent-solutions__meta">
									{solution.deviceType && (
										<span className="recent-solutions__device">
											{solution.deviceType.name}
										</span>
									)}
									{date && <time dateTime={solution.publishedAt}>{date}</time>}
								</div>
								<h3>{solution.title}</h3>
								<p>{solution.description}</p>
							</li>
						);
					})}
				</ul>
			)}
		</aside>
	);
}
