const swaggerUi = require("swagger-ui-express");
const openApiDocument = require("./docs/openapi.json");

const setupSwagger = (app) => {
  const document = {
    ...openApiDocument,
    servers: [{ url: "/" }],
  };

  app.get("/docs.json", (req, res) => {
    res.json(document);
  });

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(document));
};

module.exports = setupSwagger;
