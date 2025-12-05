const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, nombre, email, rut, comuna, telefono, rol FROM usuarios ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error('ERROR LISTAR USUARIOS:', err);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM usuarios WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (err) {
    console.error('ERROR ELIMINAR USUARIO:', err);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

module.exports = router;
