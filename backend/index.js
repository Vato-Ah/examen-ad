const express = require('express');
const cors = require('cors');
const { Model } = require('objection');
const Knex = require('knex');
const knexConfig = require('./knexfile');
const Joi = require('joi');

const app = express();
const PORT = process.env.PORT || 3000;
// Aqui se ajusta el origen del frontend para permitir CORS, usando la variable de entorno FRONTEND_ORIGIN o un valor por defecto
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://127.0.0.1:5500'; 

// Middleware
app.use(express.json());
app.use(cors({ origin: ['http://127.0.0.1:5500', 'http://localhost:5500', 'http://localhost:3000'] }));

// Knex & Objection setup
const knex = Knex(knexConfig.development);
Model.knex(knex);

// Modelo Objection
class Pais extends Model {
  static get tableName() { return 'paises'; }
}

// Esquema Joi para validación
const paisSchema = Joi.object({
  nombre: Joi.string().min(1).max(100).required(),
  capital: Joi.string().min(1).max(100).required(),
  idioma: Joi.string().min(1).max(50).required(),
  moneda: Joi.string().min(1).max(50).required()
});

// Middleware para fallos parciales (Requisito 14)
const checkDb = async (req, res, next) => {
  try {
    await knex.raw('SELECT 1');
    next();
  } catch (err) {
    res.status(503).json({ error: 'Base de datos no disponible' });
  }
};

// --- ENDPOINTS ---

app.get('/api', (req, res) => res.json({ message: 'Bienvenido a la API de Países' }));

app.get('/api/salud', async (req, res) => {
  try {
    await knex.raw('SELECT 1');
    res.json({ backend: 'ok', mysql: 'ok' });
  } catch (err) {
    res.status(503).json({ backend: 'ok', mysql: 'error' });
  }
});

app.get('/api/pais', checkDb, async (req, res) => {
  try {
    const paises = await Pais.query();
    res.json(paises);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/pais/:id', checkDb, async (req, res) => {
  try {
    const pais = await Pais.query().findById(req.params.id);
    if (!pais) return res.status(404).json({ error: 'País no encontrado' });
    res.json(pais);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/pais', checkDb, async (req, res) => {
  const { error } = paisSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const pais = await Pais.query().insert(req.body);
    res.status(201).json(pais);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/pais/:id', checkDb, async (req, res) => {
  const { error } = paisSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const pais = await Pais.query().patchAndFetchById(req.params.id, req.body);
    if (!pais) return res.status(404).json({ error: 'País no encontrado' });
    res.json(pais);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/pais/:id', checkDb, async (req, res) => {
  try {
    const numDeleted = await Pais.query().deleteById(req.params.id);
    if (!numDeleted) return res.status(404).json({ error: 'País no encontrado' });
    res.json({ message: 'País eliminado' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- INICIO DEL SERVIDOR (Requisito 10) ---
const startServer = async () => {
  try {
    // Espera a que DB esté lista y aplica migraciones/seed
    await knex.migrate.latest();
    await knex.seed.run();
    console.log('Migraciones y seeds aplicados correctamente');
    
    app.listen(PORT, () => console.log(`Backend corriendo en :${PORT}`));
  } catch (err) {
    console.error('Error al iniciar la base de datos:', err);
    process.exit(1);
  }
};

startServer();