const pool = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

async function registrar(req, res) {
  try {
    const { nombre, rut, email, comuna, telefono, password } = req.body;

    if (!nombre || !rut || !email || !comuna || !password) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    const existe = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );

    if (existe.rows.length > 0) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let rol = "cliente";
    if (email.endsWith("@admin.cl")) {
      rol = "admin";
    } else if (email.endsWith("@ventas.cl")) {
      rol = "vendedor";
    }

    const result = await pool.query(
      `INSERT INTO usuarios (nombre, rut, email, comuna, telefono, password, rol)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, nombre, rut, comuna, telefono, email, rol`,
      [nombre, rut, email, comuna, telefono || null, passwordHash, rol]
    );

    res.json({
      mensaje: "Usuario registrado con éxito",
      usuario: result.rows[0]
    });

  } catch (err) {
    console.error("ERROR REGISTRO:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
}


async function login(req, res) {
  try {
    const { email, password } = req.body;

    const query = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1 LIMIT 1",
      [email]
    );

    if (query.rows.length === 0) {
      return res.status(400).json({ error: "Usuario no encontrado" });
    }

    const user = query.rows[0];

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Contraseña incorrecta" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol },
      process.env.JWT_SECRET || "SUPER_SECRET_KEY",
      { expiresIn: "3h" }
    );

    res.json({
      mensaje: "Login exitoso",
      usuario: {
        id: user.id,
        nombre: user.nombre,
        rut: user.rut,
        comuna: user.comuna,
        telefono: user.telefono,
        email: user.email,
        rol: user.rol,
      },
      token,
    });

  } catch (err) {
    console.error("ERROR LOGIN:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
}

module.exports = {
  registrar,
  login
};
