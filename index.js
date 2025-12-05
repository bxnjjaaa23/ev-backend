const express = require("express");
const cors = require("cors");
require("dotenv").config();

require("./config/database");

const { swaggerDocs, swaggerUi } = require("./swagger");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", require("./routes/auth"));

app.use("/productos", require("./routes/productos"));

app.use("/usuarios", require("./routes/usuarios"));

app.use("/ordenes", require("./routes/ordenes"));

app.use("/reclamos", require("./routes/reclamos"));

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`API lista en http://${HOST}:${PORT}`);
});
