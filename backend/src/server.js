const app = require('./app');
const env = require('./config/env');
const { connectDatabase } = require('./config/database');
require('./models');
const seedAdmin = require('./seeders/seedAdmin');

async function startServer() {
  await connectDatabase();
  await seedAdmin();

  app.listen(env.port, () => {
    console.log(`API server running on http://localhost:${env.port}`);
    console.log(`Swagger docs available at http://localhost:${env.port}/docs`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
