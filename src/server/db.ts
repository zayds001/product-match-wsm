import pg from 'pg';
import 'pg-hstore';
import { Sequelize } from 'sequelize';

let sequelizeInstance: Sequelize | null = null;

function shouldUseSsl(connectionUrl: string): boolean {
  if (connectionUrl.includes('sslmode=disable')) return false;
  if (connectionUrl.includes('sslmode=require') || connectionUrl.includes('ssl=true')) return true;
  if (connectionUrl.includes('localhost') || connectionUrl.includes('127.0.0.1')) return false;
  return process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && url.length > 0);
}

export function getSequelize(): Sequelize {
  if (sequelizeInstance) {
    return sequelizeInstance;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured. Set DATABASE_URL in your environment variables.');
  }

  const useSsl = shouldUseSsl(databaseUrl);

  sequelizeInstance = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    pool: {
      max: process.env.VERCEL === '1' ? 5 : 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    dialectOptions: useSsl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
  });

  return sequelizeInstance;
}
