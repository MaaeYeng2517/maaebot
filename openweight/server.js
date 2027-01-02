const path = require('path');
const app = require('./src/app');
const { port } = require('./src/config');
const { initializeDatabase } = require('./src/db');

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`OpenWeight API listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Unable to initialize OpenWeight database', err);
    process.exitCode = 1;
  });