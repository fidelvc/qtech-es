import { useCallback, useEffect, useMemo, useState } from 'react';
import './ServicesByDevice.css';

interface ApiDeviceType {
	id: number;
	slug: string;
	name: string;
	description: string;
	sortOrder: number;
}

interface ApiService {
	id: number;
	slug: string;
	title: string;
	description: string;
	highlights: string[];
	serviceType: 'revision' | 'mantenimiento' | 'solucion';
	deviceType: ApiDeviceType | null;
	featured: boolean;
	sortOrder: number;
}

interface DeviceTypesResponse {
	data: ApiDeviceType[];
}

interface ServicesResponse {
	data: ApiService[];
}

const serviceTypeLabels: Record<ApiService['serviceType'], string> = {
	revision: 'Revisión',
	mantenimiento: 'Mantenimiento',
	solucion: 'Solución específica',
};

export default function ServicesByDevice() {
	const [deviceTypes, setDeviceTypes] = useState<ApiDeviceType[]>([]);
	const [services, setServices] = useState<ApiService[]>([]);
	const [selectedSlug, setSelectedSlug] = useState('');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const loadData = useCallback(async () => {
		setLoading(true);
		setError('');

		try {
			const [deviceTypesResponse, servicesResponse] = await Promise.all([
				fetch('/api/device-types'),
				fetch('/api/services'),
			]);

			if (!deviceTypesResponse.ok || !servicesResponse.ok) {
				throw new Error('HTTP error');
			}

			const deviceTypesPayload = (await deviceTypesResponse.json()) as DeviceTypesResponse;
			const servicesPayload = (await servicesResponse.json()) as ServicesResponse;
			const nextDeviceTypes = Array.isArray(deviceTypesPayload.data)
				? deviceTypesPayload.data
				: [];
			const nextServices = Array.isArray(servicesPayload.data) ? servicesPayload.data : [];

			setDeviceTypes(nextDeviceTypes);
			setServices(nextServices);
			setSelectedSlug((current) => {
				if (current && nextDeviceTypes.some((item) => item.slug === current)) {
					return current;
				}
				return nextDeviceTypes[0]?.slug ?? '';
			});
		} catch {
			setError('No se pudieron cargar los servicios por equipo. Inténtalo de nuevo en unos instantes.');
			setDeviceTypes([]);
			setServices([]);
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

	const serviceCountByDevice = useMemo(() => {
		const counts = new Map<string, number>();
		for (const service of services) {
			if (!service.deviceType) continue;
			const slug = service.deviceType.slug;
			counts.set(slug, (counts.get(slug) ?? 0) + 1);
		}
		return counts;
	}, [services]);

	const visibleServices = useMemo(() => {
		if (!activeDevice) return [];
		return services.filter((service) => service.deviceType?.slug === activeDevice.slug);
	}, [services, activeDevice]);

	if (loading) {
		return (
			<p className="status-panel status-panel--roomy" role="status">
				Cargando servicios...
			</p>
		);
	}

	if (error) {
		return (
			<div className="status-panel status-panel--roomy status-panel--error" role="alert">
				<p>{error}</p>
				<button type="button" className="retry-button" onClick={() => void loadData()}>
					Reintentar
				</button>
			</div>
		);
	}

	if (deviceTypes.length === 0) {
		return (
			<p className="status-panel status-panel--roomy">
				No hay tipos de equipo disponibles por ahora.
			</p>
		);
	}

	return (
		<div className="device-services">
			<div className="device-services__top">
				<div className="device-services__heading">
					<p className="section__eyebrow">Servicios por aparato</p>
					<h2 id="device-services-title" className="device-services__heading-title">
						Encuentra el servicio de tu equipo
					</h2>
				</div>

				<label className="device-services__selector">
					<span className="device-services__selector-label">Tipo de equipo</span>
					<span className="device-services__select-wrap">
						<select
							className="device-services__select"
							value={activeDevice?.slug ?? ''}
							onChange={(event) => setSelectedSlug(event.target.value)}
						>
							{deviceTypes.map((device) => {
								const count = serviceCountByDevice.get(device.slug) ?? 0;
								return (
									<option key={device.slug} value={device.slug}>
										{device.name} ({count})
									</option>
								);
							})}
						</select>
						<svg
							className="device-services__select-icon"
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
			</div>

			{activeDevice && (
				<div
					className="device-services__panel"
					role="region"
					aria-live="polite"
					aria-labelledby="device-services-active"
				>
					<div className="device-services__panel-header">
						<div>
							<h3 id="device-services-active">{activeDevice.name}</h3>
							<p>{activeDevice.description}</p>
						</div>
						<span className="device-services__count">
							{visibleServices.length}{' '}
							{visibleServices.length === 1 ? 'servicio' : 'servicios'}
						</span>
					</div>

					{visibleServices.length > 0 ? (
						<ul className="device-services__list">
							{visibleServices.map((service, index) => (
								<li key={service.id}>
									<details
										className="card card--interactive device-services__card"
										open={index === 0}
									>
										<summary className="device-services__summary">
											<span
												className={`device-services__badge device-services__badge--${service.serviceType}`}
											>
												{serviceTypeLabels[service.serviceType]}
											</span>
											<span className="device-services__title">{service.title}</span>
											<span className="device-services__toggle" aria-hidden="true" />
										</summary>

										<div className="device-services__body">
											<p className="device-services__description">
												{service.description}
											</p>
											{service.highlights.length > 0 && (
												<ul className="highlight-list">
													{service.highlights.map((highlight) => (
														<li key={highlight}>{highlight}</li>
													))}
												</ul>
											)}
										</div>
									</details>
								</li>
							))}
						</ul>
					) : (
						<p className="status-panel">
							Todavía no hay servicios publicados para este tipo de equipo. Consúltanos tu caso.
						</p>
					)}
				</div>
			)}
		</div>
	);
}
