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
			<p className="device-services__status" role="status">
				Cargando servicios...
			</p>
		);
	}

	if (error) {
		return (
			<div className="device-services__status device-services__status--error" role="alert">
				<p>{error}</p>
				<button type="button" className="device-services__retry" onClick={() => void loadData()}>
					Reintentar
				</button>
			</div>
		);
	}

	if (deviceTypes.length === 0) {
		return <p className="device-services__status">No hay tipos de equipo disponibles por ahora.</p>;
	}

	return (
		<div className="device-services">
			<div className="device-services__tabs" role="group" aria-label="Elegir tipo de equipo">
				{deviceTypes.map((device) => {
					const isActive = device.slug === activeDevice?.slug;
					const count = serviceCountByDevice.get(device.slug) ?? 0;

					return (
						<button
							key={device.slug}
							type="button"
							className={`device-services__tab ${isActive ? 'is-active' : ''}`}
							aria-pressed={isActive}
							onClick={() => setSelectedSlug(device.slug)}
						>
							<span>{device.name}</span>
							<span className="device-services__tab-count" aria-hidden="true">
								{count}
							</span>
						</button>
					);
				})}
			</div>

			{activeDevice && (
				<div className="device-services__panel" role="region" aria-live="polite">
					<div className="device-services__panel-header">
						<h3>{activeDevice.name}</h3>
						<p>{activeDevice.description}</p>
					</div>

					{visibleServices.length > 0 ? (
						<ul className="device-services__grid">
							{visibleServices.map((service) => (
								<li key={service.id} className="device-services__card">
									<span
										className={`device-services__badge device-services__badge--${service.serviceType}`}
									>
										{serviceTypeLabels[service.serviceType]}
									</span>
									<h4>{service.title}</h4>
									<p className="device-services__description">{service.description}</p>
									{service.highlights.length > 0 && (
										<ul className="device-services__highlights">
											{service.highlights.map((highlight) => (
												<li key={highlight}>{highlight}</li>
											))}
										</ul>
									)}
								</li>
							))}
						</ul>
					) : (
						<p className="device-services__empty">
							Todavía no hay servicios publicados para este tipo de equipo. Consúltanos tu caso.
						</p>
					)}
				</div>
			)}
		</div>
	);
}
