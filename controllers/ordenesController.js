const pool = require("../db");

exports.crearOrden = async (req, res) => {
  const { usuario_id, total, detalle } = req.body;

  try {
    const orden = await pool.query(
      "INSERT INTO ordenes (usuario_id, total) VALUES ($1,$2) RETURNING *",
      [usuario_id, total]
    );

    for (const item of detalle) {
      await pool.query(
        `INSERT INTO orden_detalle (orden_id, producto_id, cantidad, precio_unitario)
         VALUES ($1,$2,$3,$4)`,
        [orden.rows[0].id, item.producto_id, item.cantidad, item.precio]
      );
    }

    res.json({ ok: true, orden: orden.rows[0] });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
