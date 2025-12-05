const pool = require("../config/database");

const Productos = {
  async getAll() {
    const result = await pool.query("SELECT * FROM productos");
    return result.rows;
  }
};

module.exports = Productos;
