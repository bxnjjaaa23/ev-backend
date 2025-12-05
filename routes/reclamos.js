const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({ mensaje: "Reclamos endpoint activo" });
});

module.exports = router;
