import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Wanted API",
            version: "1.0.0",
            description: "API de carteles de búsqueda y pistas ciudadanas."
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },
    apis: ["./src/docs/*.yaml"]
};

const swaggerSpec = swaggerJSDoc(options);

export { swaggerUi, swaggerSpec };