import { useState, type FormEvent } from 'react';
import './ContactForm.css';

interface FormData {
	name: string;
	email: string;
	center: string;
	message: string;
}

const initialForm: FormData = {
	name: '',
	email: '',
	center: '',
	message: '',
};

export default function ContactForm() {
	const [form, setForm] = useState<FormData>(initialForm);
	const [error, setError] = useState('');
	const [submitted, setSubmitted] = useState(false);

	const updateField = (field: keyof FormData, value: string) => {
		setForm((current) => ({ ...current, [field]: value }));
		if (error) setError('');
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
			setError('Completa tu nombre, email y mensaje.');
			return;
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
			setError('Introduce un email válido.');
			return;
		}

		// TODO: conectar con el endpoint o servicio de envío de formularios.
		setSubmitted(true);
	};

	if (submitted) {
		return (
			<div className="contact-form contact-form__success" role="status">
				<h2>Gracias, {form.name.trim()}.</h2>
				<p>
					Hemos validado tu solicitud. El envío del formulario queda pendiente de conectar con el
					servicio de correo o backend de Qtech.
				</p>
				<button
					type="button"
					className="contact-form__submit"
					onClick={() => {
						setForm(initialForm);
						setSubmitted(false);
					}}
				>
					Enviar otro mensaje
				</button>
			</div>
		);
	}

	return (
		<form className="contact-form" onSubmit={handleSubmit} noValidate>
			<div className="contact-form__row">
				<label className="contact-form__field">
					<span>Nombre y apellidos *</span>
					<input
						type="text"
						name="name"
						autoComplete="name"
						value={form.name}
						onChange={(event) => updateField('name', event.target.value)}
						placeholder="Tu nombre"
						required
					/>
				</label>

				<label className="contact-form__field">
					<span>Email *</span>
					<input
						type="email"
						name="email"
						autoComplete="email"
						value={form.email}
						onChange={(event) => updateField('email', event.target.value)}
						placeholder="tu@centro.com"
						required
					/>
				</label>
			</div>

			<label className="contact-form__field">
				<span>Centro de estética</span>
				<input
					type="text"
					name="center"
					autoComplete="organization"
					value={form.center}
					onChange={(event) => updateField('center', event.target.value)}
					placeholder="Nombre de tu centro"
				/>
			</label>

			<label className="contact-form__field">
				<span>Mensaje *</span>
				<textarea
					name="message"
					rows={5}
					value={form.message}
					onChange={(event) => updateField('message', event.target.value)}
					placeholder="Cuéntanos qué equipo necesitas revisar o qué avería tienes."
					required
				/>
			</label>

			{error && (
				<p className="contact-form__error" role="alert">
					{error}
				</p>
			)}

			<button type="submit" className="contact-form__submit">
				Enviar solicitud
			</button>
		</form>
	);
}
