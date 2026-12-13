import { BaseComponent } from '../core/BaseComponent.js';

/**
 * Endpoint del backend propio (Nodemailer + SMTP).
 * Cambia esta URL cuando despliegues el backend en producción.
 * También se puede sobrescribir desde window.API_URL.
 */
const API_ENDPOINT = (typeof window !== 'undefined' && window.API_URL)
  ? `${window.API_URL}/api/contact`
  : 'http://localhost:5000/api/contact';

/**
 * Componente de formulario de contacto. Envía los datos al backend propio
 * por SMTP con Nodemailer, en lugar de depender de Web3Forms.
 */
export class ContactForm extends BaseComponent {
    constructor(formId) {
        super('#' + formId);
        this.form = this.root ? document.getElementById(formId) : null;
        if (this.form) this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    async handleSubmit(event) {
        event.preventDefault();
        const btn = this.form.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;

        btn.innerHTML = `<span>Enviando...</span>`;
        btn.disabled = true;
        btn.classList.add('opacity-90');

        const payload = Object.fromEntries(new FormData(this.form));

        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'Error de envío');

            this.form.reset();
            this.showResult(btn, originalText, 'bg-green-500', '¡Mensaje enviado!');
        } catch (error) {
            console.error('ContactForm:', error);
            this.showResult(btn, originalText, 'bg-red-600', 'Error al enviar, intentá de nuevo');
        }
    }

    showResult(btn, originalText, bgClass, message) {
        btn.classList.remove('bg-black', 'text-hype-accent');
        btn.classList.add(bgClass, 'text-white');
        btn.innerHTML = `<span>${message}</span>`;

        setTimeout(() => {
            btn.classList.add('bg-black', 'text-hype-accent');
            btn.classList.remove(bgClass, 'text-white');
            btn.innerHTML = originalText;
            btn.disabled = false;
            btn.classList.remove('opacity-90');
        }, 3000);
    }
}
