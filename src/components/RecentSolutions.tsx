import { useCallback, useEffect, useRef, useState } from 'react';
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
	const [canScrollPrev, setCanScrollPrev] = useState(false);
	const [canScrollNext, setCanScrollNext] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const listRef = useRef<HTMLUListElement>(null);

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

	const updateScrollState = useCallback(() => {
		const list = listRef.current;
		if (!list) return;

		const maxScroll = Math.max(0, list.scrollWidth - list.clientWidth);
		setCanScrollPrev(list.scrollLeft > 4);
		setCanScrollNext(list.scrollLeft < maxScroll - 4);

		const items = Array.from(list.querySelectorAll<HTMLElement>('.recent-solutions__item'));
		if (items.length === 0) return;

		const scrollPadding = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
		const listStart = list.getBoundingClientRect().left + scrollPadding;

		let nearestIndex = 0;
		let nearestDistance = Number.POSITIVE_INFINITY;
		items.forEach((item, index) => {
			const distance = Math.abs(item.getBoundingClientRect().left - listStart);
			if (distance < nearestDistance) {
				nearestDistance = distance;
				nearestIndex = index;
			}
		});
		setActiveIndex(nearestIndex);
	}, []);

	useEffect(() => {
		const list = listRef.current;
		if (!list || loading || error || solutions.length === 0) return;

		updateScrollState();
		list.addEventListener('scroll', updateScrollState, { passive: true });
		window.addEventListener('resize', updateScrollState);
		const observer = new ResizeObserver(updateScrollState);
		observer.observe(list);

		return () => {
			list.removeEventListener('scroll', updateScrollState);
			window.removeEventListener('resize', updateScrollState);
			observer.disconnect();
		};
	}, [solutions, loading, error, updateScrollState]);

	const scrollToSolution = (index: number) => {
		const list = listRef.current;
		if (!list) return;
		const item = list.querySelectorAll<HTMLElement>('.recent-solutions__item')[index];
		if (!item) return;

		const scrollPadding = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
		const offset =
			item.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		list.scrollTo({
			left: Math.max(0, offset - scrollPadding),
			behavior: reduceMotion ? 'auto' : 'smooth',
		});
	};

	const scrollByDirection = (direction: -1 | 1) => {
		const list = listRef.current;
		if (!list) return;
		const items = Array.from(list.querySelectorAll<HTMLElement>('.recent-solutions__item'));
		if (items.length === 0) return;

		const scrollPadding = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
		const listStart = list.getBoundingClientRect().left + scrollPadding;

		let currentIndex = 0;
		let nearestDistance = Number.POSITIVE_INFINITY;
		items.forEach((item, index) => {
			const distance = Math.abs(item.getBoundingClientRect().left - listStart);
			if (distance < nearestDistance) {
				nearestDistance = distance;
				currentIndex = index;
			}
		});

		scrollToSolution(Math.min(items.length - 1, Math.max(0, currentIndex + direction)));
	};

	const hasSolutions = !loading && !error && solutions.length > 0;
	const hasCarousel = solutions.length > 1;

	return (
		<aside className="card recent-solutions" aria-labelledby="recent-solutions-title">
			<div className="recent-solutions__header">
				<div className="recent-solutions__heading">
					<p className="eyebrow">Soluciones</p>
					<h2 id="recent-solutions-title" className="recent-solutions__title">
						Soluciones recientes
					</h2>
				</div>

				{hasSolutions && hasCarousel && (
					<div className="recent-solutions__controls">
						<button
							type="button"
							className="recent-solutions__nav"
							onClick={() => scrollByDirection(-1)}
							disabled={!canScrollPrev}
							aria-label="Solución anterior"
						>
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
								strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="m15 18-6-6 6-6" />
							</svg>
						</button>
						<button
							type="button"
							className="recent-solutions__nav"
							onClick={() => scrollByDirection(1)}
							disabled={!canScrollNext}
							aria-label="Solución siguiente"
						>
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
								strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="m9 18 6-6-6-6" />
							</svg>
						</button>
					</div>
				)}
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

			{hasSolutions && (
				<>
					<ul
						ref={listRef}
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

					{hasCarousel && (
						<div className="recent-solutions__dots" role="group" aria-label="Seleccionar solución">
							{solutions.map((solution, index) => (
								<button
									key={solution.id}
									type="button"
									className={`recent-solutions__dot${index === activeIndex ? ' is-active' : ''}`}
									onClick={() => scrollToSolution(index)}
									aria-label={`Ver solución ${index + 1}: ${solution.title}`}
									aria-current={index === activeIndex ? 'true' : undefined}
								/>
							))}
						</div>
					)}
				</>
			)}
		</aside>
	);
}
