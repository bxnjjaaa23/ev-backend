const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "supersecreto123";


exports.verifyToken = (req, res, next) => {
  const header = req.headers["authorization"];

  if (!header) return res.status(401).json({ error: "Token requerido" });

  const token = header.split(" ")[1];

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Token inválido" });

    req.user = decoded; 
    next();
  });
};

exports.verifyAdmin = (req, res, next) => {
  if (req.user.rol !== "admin") {
    return res.status(403).json({ error: "Solo admin permitido" });
  }
  next();
};

exports.verifyAdminOrSeller = (req, res, next) => {
  if (req.user.rol !== "admin" && req.user.rol !== "vendedor") {
    return res.status(403).json({ error: "Solo administradores o vendedores" });
  }
  next();
};
