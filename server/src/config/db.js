import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// En entornos locales, si no se proporciona DATABASE_URL, podemos fallback a campos individuales o URL por defecto
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/tabascoturismo';

export const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

pool.on('connect', () => {
  console.log('Conexión con la base de datos PostgreSQL establecida con éxito.');
});

pool.on('error', (err) => {
  console.error('Error inesperado en el cliente de la base de datos:', err);
  process.exit(-1);
});

export const query = (text, params) => pool.query(text, params);
