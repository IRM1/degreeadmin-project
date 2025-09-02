const sequelize = require('./config/database');

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');
    console.log('Database:', sequelize.config.database);
    console.log('Host:', sequelize.config.host);
    console.log('Port:', sequelize.config.port);
    await sequelize.close();
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    return false;
  }
}

testConnection();