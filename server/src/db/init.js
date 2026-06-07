import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import { pool } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  console.log('Iniciando inicialización de la base de datos...');
  
  // 1. Conectarse temporalmente a la base de datos 'postgres' por defecto para crear 'tabascoturismo' si no existe
  const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/tabascoturismo';
  
  // Extraer la url de conexión base (reemplazando el nombre de la BD por 'postgres')
  // Ej: postgresql://postgres:postgres@localhost:5432/tabascoturismo -> postgresql://postgres:postgres@localhost:5432/postgres
  let baseConnectionString = connectionString;
  const dbNameMatch = connectionString.match(/\/([^\/?]+)(\?.*)?$/);
  if (dbNameMatch) {
    const dbName = dbNameMatch[1];
    baseConnectionString = connectionString.replace(`/${dbName}`, '/postgres');
  }

  const tempPool = new pg.Pool({ connectionString: baseConnectionString });
  
  try {
    const tempClient = await tempPool.connect();
    try {
      // Verificar si la base de datos ya existe
      const dbCheck = await tempClient.query("SELECT 1 FROM pg_database WHERE datname = 'tabascoturismo'");
      if (dbCheck.rows.length === 0) {
        console.log("La base de datos 'tabascoturismo' no existe. Creándola...");
        // NOTA: CREATE DATABASE no se puede ejecutar dentro de un bloque de transacción
        await tempClient.query("CREATE DATABASE tabascoturismo");
        console.log("Base de datos 'tabascoturismo' creada.");
      } else {
        console.log("La base de datos 'tabascoturismo' ya existe.");
      }
    } finally {
      tempClient.release();
    }
  } catch (error) {
    console.warn('Advertencia al verificar/crear base de datos:', error.message);
    console.log('Procediendo con la conexión por defecto...');
  } finally {
    await tempPool.end();
  }

  // 2. Ejecutar esquema y semillas en la base de datos 'tabascoturismo'
  try {
    // Leer archivos SQL
    const schemaPath = path.join(__dirname, 'schema.sql');
    const seedPath = path.join(__dirname, 'seed.sql');
    
    console.log(`Leyendo esquema desde: ${schemaPath}`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log(`Leyendo semillas desde: ${seedPath}`);
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    // Conectarse a la base de datos tabascoturismo
    const client = await pool.connect();
    
    try {
      console.log('Ejecutando consultas de creación de tablas (schema.sql)...');
      await client.query(schemaSql);
      console.log('Tablas creadas con éxito.');

      console.log('Insertando datos de prueba (seed.sql)...');
      await client.query(seedSql);
      console.log('Datos de prueba insertados con éxito.');
      
      console.log('Base de datos inicializada correctamente.');
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
  } finally {
    await pool.end();
    console.log('Conexión con PostgreSQL cerrada.');
  }
}

initDatabase();

