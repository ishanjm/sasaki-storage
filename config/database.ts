import { Sequelize } from 'sequelize';
import mysql2 from 'mysql2';

const dbName = process.env.DB_NAME || 'oracle_storage';
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);

const isProduction = process.env.NODE_ENV === 'production';

const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: 'mysql',
  dialectModule: mysql2,
  logging: false,
  pool: {
    max: isProduction ? 5 : 10,
    min: 0,
    idle: 10000,
    acquire: 15000,
    evict: 2000,
  },
  dialectOptions: {
    connectTimeout: 10000,
  },
});

let isInitialized = false;

export async function initDatabase(): Promise<void> {
  if (isInitialized) {
    return;
  }

  await import('../models');
  await sequelize.authenticate();
  await sequelize.sync({ alter: false });

  const { seedDefaultRbac } = await import('../services/permissionService');
  await seedDefaultRbac();

  isInitialized = true;
}

export default sequelize;
