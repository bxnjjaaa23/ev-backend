const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Super Tienda",
      version: "1.0.0"
    }
  },
  apis: ["./routes/*.js"]
};

const swaggerDocs = swaggerJsDoc(options);
module.exports = { swaggerDocs, swaggerUi };
