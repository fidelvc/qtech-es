export const WHATSAPP_NUMBER = '34662930058';
export const WHATSAPP_DISPLAY = '662 930 058';
export const BUSINESS_HOURS = 'Lunes a viernes de 10:00 a 14:00 y de 16:30 a 20:00';
export const ADDRESS = 'Carrer de la Duana 3, local, esquina, 08003 Barcelona';
export const ADDRESS_SHORT = 'Carrer de la Duana 3, local, esquina, 08003';

export const DEFAULT_WHATSAPP_MESSAGE =
	'Hola, me gustaría solicitar información sobre los servicios de Qtech.';

export function buildWhatsAppUrl(message: string = DEFAULT_WHATSAPP_MESSAGE) {
	return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
