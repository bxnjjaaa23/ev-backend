const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verifyToken, verifyAdmin, verifyAdminOrSeller } = require("../middleware/auth");

router.post("/", verifyToken, async (req, res) => {
  try {
    const usuario_id_body = req.body.usuario_id;
    const total = req.body.total;
    const productos = req.body.productos;
    const usuario_id = (req.user && req.user.rol !== "admin") ? req.user.id : usuario_id_body;

    const order = await pool.query(
      `INSERT INTO ordenes (usuario_id, total, fecha) 
       VALUES ($1, $2, NOW()) RETURNING *`,
      [usuario_id, total]
    );

    const ordenId = order.rows[0].id;
    for (const p of productos) {
      await pool.query(
        `INSERT INTO orden_detalle (orden_id, producto_id, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4)`,
        [ordenId, p.id, p.qty, p.price]
      );
    }

    res.json({ mensaje: "Orden creada", orden: order.rows[0] });
  } catch (err) {
    console.error('ERROR ORDENES:', err);
    if (err.message && err.message.includes('relation "ordenes" does not exist')) {
      return res.status(500).json({ error: 'La base de datos no está inicializada. Falta la tabla ordenes.' });
    }
    res.status(500).json({ error: err.message });
  }
});

async function obtenerOrdenesConDetalle(whereClause = "", values = []) {
  const query = `
    SELECT 
      o.*,
      u.nombre AS usuario,
      COALESCE(
        json_agg(
          json_build_object(
            'producto_id', od.producto_id,
            'cantidad', od.cantidad,
            'precio_unitario', od.precio_unitario,
            'nombre', p.nombre
          )
        ) FILTER (WHERE od.id IS NOT NULL),
        '[]'
      ) AS detalle
    FROM ordenes o
    LEFT JOIN usuarios u ON u.id = o.usuario_id
    LEFT JOIN orden_detalle od ON od.orden_id = o.id
    LEFT JOIN productos p ON p.id = od.producto_id
    ${whereClause}
    GROUP BY o.id, u.nombre
    ORDER BY o.fecha DESC`;

  const result = await pool.query(query, values);
  return result.rows;
}

router.get("/usuario/:id", verifyToken, async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (req.user.rol !== "admin" && req.user.id !== userId)
      return res.status(403).json({ error: "No autorizado" });

    const ordenes = await obtenerOrdenesConDetalle("WHERE o.usuario_id = $1", [
      userId,
    ]);

    res.json(ordenes);
  } catch (err) {
    console.error("ERROR ORDENES GET USUARIO:", err);
    if (err.message && err.message.includes('relation "ordenes" does not exist')) {
      return res
        .status(500)
        .json({ error: "La base de datos no está inicializada. Falta la tabla ordenes." });
    }
    res.status(500).json({ error: err.message });
  }
});

router.get("/", verifyToken, verifyAdminOrSeller, async (req, res) => {
  try {
    const ordenes = await obtenerOrdenesConDetalle();
    res.json(ordenes);
  } catch (err) {
    console.error("ERROR ORDENES GET TODAS:", err);
    if (err.message && err.message.includes('relation "ordenes" does not exist')) {
      return res
        .status(500)
        .json({ error: "La base de datos no está inicializada. Falta la tabla ordenes." });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
