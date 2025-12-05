const express = require("express");
const router = express.Router();
const pool = require("../config/database");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM productos ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("ERROR LISTAR PRODUCTOS:", err);
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query("SELECT * FROM productos WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("ERROR OBTENER PRODUCTO:", err);
    res.status(500).json({ error: "Error al obtener producto" });
  }
});

router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { nombre, precio, imagen, categoria, descripcion } = req.body;

    if (!nombre || !precio) {
      return res.status(400).json({ error: "Nombre y precio son obligatorios" });
    }

    const result = await pool.query(
      `INSERT INTO productos (nombre, precio, imagen, categoria, descripcion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        nombre,
        precio,
        imagen || null,
        categoria || null,
        descripcion || null,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("ERROR CREAR PRODUCTO:", err);
    res.status(500).json({ error: "Error al crear producto" });
  }
});

router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, precio, imagen, categoria, descripcion } = req.body;

    const result = await pool.query(
      `UPDATE productos
       SET nombre = COALESCE($1, nombre),
           precio = COALESCE($2, precio),
           imagen = COALESCE($3, imagen),
           categoria = COALESCE($4, categoria),
           descripcion = COALESCE($5, descripcion)
       WHERE id = $6
       RETURNING *`,
      [nombre, precio, imagen, categoria, descripcion, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("ERROR ACTUALIZAR PRODUCTO:", err);
    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM productos WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json({ mensaje: "Producto eliminado" });
  } catch (err) {
    console.error("ERROR ELIMINAR PRODUCTO:", err);
    res.status(500).json({ error: "Error al eliminar producto" });
  }
});

module.exports = router;
