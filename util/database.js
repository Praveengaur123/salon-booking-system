const { Sequelize } = require("sequelize");

if (!process.env.DB_NAME || !process.env.DB_USER) {
  throw new Error("DB_NAME and DB_USER must be set in .env");
}

module.exports = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD || "",
  {
    dialect: process.env.DIALECT || "mysql",
    host: process.env.RDS_ENDPOINT || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    logging: false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
  },
);
