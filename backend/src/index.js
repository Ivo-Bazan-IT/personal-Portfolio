import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import contactRoutes from './routes/contact.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS: permite que tu frontend (estático) consuma este endpoint
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

// Para leer JSON del body del formulario
app.use(express.json({ limit: '10kb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'portfolio-contact-backend' });
});

// Rutas de contacto
app.use('/api/contact', contactRoutes);

app.listen(PORT, () => {
  console.log(`[backend] Servidor escuchando en http://localhost:${PORT}`);
});

export default app;
