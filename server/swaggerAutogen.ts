
import dotenv from "dotenv";
import swaggerAutogen from "swagger-autogen";
import packageJson from "./package.json";
import User from "./src/models/user.model";

dotenv.config({ quiet: true });

const document = {
  info: {
    version: packageJson.version,
    title: packageJson.title,
    description: packageJson.description,
    termsOfService: "http://www.CourseName.com/#",
    contact: { name: packageJson.author, email: "developer@CourseName.com" },
    license: { name: packageJson.license },
  },
  basePath: "/",
  consumes: ["application/json"],
  produces: ["application/json"],
  securityDefinitions: {
    Token: {
      type: "apiKey",
      in: "header",
      name: "Authorization",
      description: "Simple Token Authentication * Example: <b>Token ...tokenKey...</b>",
    },
    Bearer: {
      type: "apiKey",
      in: "header",
      name: "Authorization",
      description: "JWT Authentication * Example: <b>Bearer ...accessToken...</b>",
    },
  },
  security: [{ Token: [] }, { Bearer: [] }],
  definitions: {
    // Models:
    User: User.schema.obj,
  },
};

const routes = ["./src/app.ts"];
const outputFile = "./src/configs/swagger.json";

// Create JSON file:
swaggerAutogen()(outputFile, routes, document);
