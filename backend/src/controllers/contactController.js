import transporter from '../config/nodemailer.js';

const CONTACT_TO = process.env.CONTACT_TO_EMAIL || 'bazan.ivan.angel@gmail.com';

/**
 * Arma el cuerpo del correo en HTML para que llegue bien formateado
 */
const buildHtml = ({ name, email, message }) => `
  <div style="font-family: Inter, system-ui, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
    <div style="text-align: center; margin-bottom: 24px;">
      <h1 style="color: #D4FF00; margin: 0; font-size: 24px;">Nuevo mensaje de contacto</h1>
      <p style="color: #6b7280; margin: 4px 0 0;">Portfolio de Iván Bazán</p>
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #111827; width: 30%;">Nombre</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #374151;">${escapeHtml(name)}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #111827;">Email</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #374151;">${escapeHtml(email)}</td>
      </tr>
    </table>

    <div style="font-weight: 600; color: #111827; margin-bottom: 8px;">Mensaje</div>
    <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; color: #374151; white-space: pre-wrap;">${escapeHtml(message)}</div>

    <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">
        Este mensaje fue enviado desde el formulario de contacto de tu portfolio.
      </p>
    </div>
  </div>
`;

/**
 * Escapa caracteres HTML para evitar inyección simple
 */
function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function sendContact(req, res) {
  try {
    const { name, email, message } = req.body;

    // Validación básica
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios: name, email y message.'
      });
    }

    // Validación simple de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'El formato del email no es válido.'
      });
    }

    const html = buildHtml({ name, email, message });
    const text = `
Nuevo mensaje de contacto desde tu portfolio.

Nombre: ${name}
Email: ${email}

Mensaje:
${message}
    `;

    const info = await transporter.sendMail({
      from: `Portfolio Contacto <${process.env.SMTP_USER}>`,
      to: CONTACT_TO,
      subject: `Nuevo mensaje de contacto de ${name}`,
      text,
      html,
      replyTo: email // Para que puedas responder directamente al remitente
    });

    console.log('[contactController] Correo enviado:', info.messageId);

    return res.status(200).json({
      success: true,
      message: 'Mensaje enviado correctamente.',
      messageId: info.messageId
    });

  } catch (error) {
    console.error('[contactController] Error enviando correo:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno al enviar el correo. Intentá de nuevo más tarde.'
    });
  }
}
