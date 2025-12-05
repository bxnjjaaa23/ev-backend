const Productos = require("../models/productos");

exports.obtenerProductos = async (req, res) => {
  try {
    const productos = await Productos.getAll();
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener productos" });
  }
};
