const swaggerJsdoc = require('swagger-jsdoc');
module.exports = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Prescription Service API', version: '1.0.0', description: 'HMS - Prescription Service' },
    servers: [{ url: 'http://localhost:3005', description: 'Development server' }]
  },
  apis: ['./src/routes/*.js']
});
