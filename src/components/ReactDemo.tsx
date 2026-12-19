import { useState, type CSSProperties } from 'react';
import './ReactDemo.css';

const colors = [
	{ name: 'Turquesa', value: '#0ea5a4' },
	{ name: 'Violeta', value: '#7c3aed' },
	{ name: 'Naranja', value: '#ea580c' },
	{ name: 'Rosa', value: '#db2777' },
];

export default function ReactDemo() {
	const [count, setCount] = useState(0);
	const [name, setName] = useState('');
	const [color, setColor] = useState(colors[0].value);

	const greeting = name.trim() ? `Hola, ${name.trim()}!` : 'Hola, mundo!';
	const steps = count === 1 ? 'paso' : 'pasos';

	return (
		<main className="demo-page" style={{ '--accent': color } as CSSProperties}>
			<section className="demo-card">
				<p className="demo-badge">Astro + React</p>
				<h1>Demo interactiva</h1>
				<p className="demo-lead">
					Isla de React hidratada en cliente con <code>client:load</code>.
				</p>

				<div className="demo-grid">
					<div className="demo-panel">
						<h2>Contador</h2>
						<p className="demo-value" aria-live="polite">
							{count}
						</p>
						<div className="demo-actions">
							<button type="button" onClick={() => setCount((c) => c - 1)}>
								−1
							</button>
							<button type="button" onClick={() => setCount((c) => c + 1)}>
								+1
							</button>
							<button type="button" className="ghost" onClick={() => setCount(0)}>
								Reiniciar
							</button>
						</div>
						<p className="demo-hint">
							Llevas {Math.abs(count)} {steps} en esa dirección.
						</p>
					</div>

					<div className="demo-panel">
						<h2>Saludo y color</h2>
						<label className="demo-field">
							<span>Tu nombre</span>
							<input
								type="text"
								value={name}
								onChange={(event) => setName(event.target.value)}
								placeholder="Escribe tu nombre"
							/>
						</label>
						<p className="demo-greeting">{greeting}</p>
						<div className="demo-swatches" aria-label="Elegir color de acento">
							{colors.map((option) => (
								<button
									key={option.value}
									type="button"
									className={`swatch ${color === option.value ? 'active' : ''}`}
									style={{ backgroundColor: option.value }}
									aria-label={option.name}
									aria-pressed={color === option.value}
									onClick={() => setColor(option.value)}
								/>
							))}
						</div>
						<p className="demo-hint">
							Color de acento: {colors.find((option) => option.value === color)?.name}
						</p>
					</div>
				</div>
			</section>
		</main>
	);
}
