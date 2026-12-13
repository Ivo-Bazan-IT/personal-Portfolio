import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE === 'true', // true para 465, false para 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Verifica la conexión al iniciar
transporter.verify((error, success) => {
  if (error) {
    console.error('[nodemailer] Error de conexión SMTP:', error.message);
  } else {
    console.log('[nodemailer] Servidor SMTP listo para enviar mensajes');
  }
});

export default transporter;
