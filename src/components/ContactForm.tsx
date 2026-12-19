import { useEffect, useState, type FormEvent } from 'react';
import { buildWhatsAppUrl } from '../config/contact';
import './ContactForm.css';

interface FormData {
	name: string;
	center: string;
	motivo: string;
	technology: string;
	message: string;
}

const initialForm: FormData = {
	name: '',
	center: '',
	motivo: '',
	technology: '',
	message: '',
};

export default function ContactForm() {
	const [form, setForm] = useState<FormData>(initialForm);
	const [consent, setConsent] = useState(false);
	const [honeypot, setHoneypot] = useState('');
	const [challenge, setChallenge] = useState({ a: 3, b: 4 });
	const [captchaAnswer, setCaptchaAnswer] = useState('');
	const [error, setError] = useState('');
	const [preparedUrl, setPreparedUrl] = useState('');

	useEffect(() => {
		setChallenge({
			a: 2 + Math.floor(Math.random() * 8),
			b: 1 + Math.floor(Math.random() * 8),
		});
	}, []);

	const updateField = (field: keyof FormData, value: string) => {
		setForm((current) => ({ ...current, [field]: value }));
		if (error) setError('');
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (honeypot.trim() !== '') {
			return;
		}

		if (!form.name.trim() || !form.message.trim()) {
			setError('Completa tu nombre y el mensaje.');
			return;
		}

		if (!consent) {
			setError('Debes aceptar la política de privacidad para continuar.');
			return;
		}

		if (captchaAnswer.trim() === '' || Number(captchaAnswer) !== challenge.a + challenge.b) {
			setError('La respuesta a la comprobación anti-spam no es correcta.');
			return;
		}

		const nameLine = form.center.trim()
			? `Hola, soy ${form.name.trim()} de ${form.center.trim()}.`
			: `Hola, soy ${form.name.trim()}.`;
		const motivoLine = form.motivo.trim() ? `Motivo: ${form.motivo.trim()}.` : '';
		const technologyLine = form.technology.trim()
			? `Tecnología relacionada: ${form.technology.trim()}.`
			: '';
		const message = [nameLine, motivoLine, technologyLine, form.message.trim()]
			.filter(Boolean)
			.join('\n\n');

		const url = buildWhatsAppUrl(message);
		setPreparedUrl(url);
		setError('');
		window.open(url, '_blank', 'noopener,noreferrer');
	};

	const resetForm = () => {
		setForm(initialForm);
		setConsent(false);
		setHoneypot('');
		setCaptchaAnswer('');
		setPreparedUrl('');
		setError('');
		setChallenge({
			a: 2 + Math.floor(Math.random() * 8),
			b: 1 + Math.floor(Math.random() * 8),
		});
	};

	if (preparedUrl) {
		return (
			<div className="contact-form__success" role="status">
				<h2>Mensaje preparado</h2>
				<p>
					Se ha abierto WhatsApp con tu mensaje. Pulsa enviar en el chat para completar la
					solicitud.
				</p>
				<div className="contact-form__success-actions">
					<a
						className="btn btn--primary"
						href={preparedUrl}
						target="_blank"
						rel="noopener noreferrer"
					>
						Abrir WhatsApp de nuevo
					</a>
					<button type="button" className="btn btn--secondary" onClick={resetForm}>
						Preparar otro mensaje
					</button>
				</div>
			</div>
		);
	}

	return (
		<form className="contact-form__form" onSubmit={handleSubmit} noValidate>
			<div className="contact-form__row">
				<label className="form-field">
					<span>Nombre y apellidos *</span>
					<input
						className="form-control"
						type="text"
						name="name"
						autoComplete="name"
						value={form.name}
						onChange={(event) => updateField('name', event.target.value)}
						placeholder="Tu nombre"
						required
					/>
				</label>

				<label className="form-field">
					<span>Centro de estética</span>
					<input
						className="form-control"
						type="text"
						name="center"
						autoComplete="organization"
						value={form.center}
						onChange={(event) => updateField('center', event.target.value)}
						placeholder="Nombre de tu centro"
					/>
				</label>
			</div>

			<label className="form-field">
				<span>Motivo</span>
				<select
					className="form-control"
					name="motivo"
					value={form.motivo}
					onChange={(event) => updateField('motivo', event.target.value)}
				>
					<option value="">Selecciona un motivo</option>
					<option value="Incidencia">Incidencia</option>
					<option value="Consulta sobre productos y servicios">
						Consulta sobre productos y servicios
					</option>
				</select>
			</label>

			<label className="form-field">
				<span>Tecnología relacionada</span>
				<select
					className="form-control"
					name="technology"
					value={form.technology}
					onChange={(event) => updateField('technology', event.target.value)}
				>
					<option value="">Selecciona una tecnología</option>
					<option value="IPL">IPL</option>
					<option value="Láser de diodo">Láser de diodo</option>
					<option value="Q-Switched Nd:YAG">Q-Switched Nd:YAG</option>
					<option value="Cryo">Cryo</option>
					<option value="RF">RF</option>
					<option value="Diatermia">Diatermia</option>
					<option value="Emsculpt">Emsculpt</option>
					<option value="Otros">Otros</option>
				</select>
			</label>

			<label className="form-field">
				<span>Mensaje *</span>
				<textarea
					className="form-control"
					name="message"
					rows={5}
					value={form.message}
					onChange={(event) => updateField('message', event.target.value)}
					placeholder="Cuéntanos qué equipo necesitas revisar o qué avería tienes."
					required
				/>
			</label>

			<div className="contact-form__honeypot" aria-hidden="true">
				<label>
					No rellenes este campo
					<input
						type="text"
						name="website"
						tabIndex={-1}
						autoComplete="off"
						value={honeypot}
						onChange={(event) => setHoneypot(event.target.value)}
					/>
				</label>
			</div>

			<label className="form-field contact-form__captcha">
				<span>
					Comprobación anti-spam: ¿cuánto es {challenge.a} + {challenge.b}? *
				</span>
				<input
					className="form-control"
					type="text"
					inputMode="numeric"
					name="captcha"
					autoComplete="off"
					value={captchaAnswer}
					onChange={(event) => {
						setCaptchaAnswer(event.target.value);
						if (error) setError('');
					}}
					required
				/>
			</label>

			<label className="contact-form__consent">
				<input
					type="checkbox"
					name="privacy"
					checked={consent}
					onChange={(event) => {
						setConsent(event.target.checked);
						if (error) setError('');
					}}
					required
				/>
				<span>
					He leído y acepto la{' '}
					<a href="/privacidad" target="_blank" rel="noopener noreferrer">
						política de privacidad
					</a>{' '}
					y el uso de WhatsApp para enviar mi mensaje.
				</span>
			</label>

			{error && (
				<p className="contact-form__error" role="alert">
					{error}
				</p>
			)}

			<button type="submit" className="btn btn--primary">
				Enviar por WhatsApp
			</button>
		</form>
	);
}
