import dotenv from "dotenv";
dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT) || 5000,

  db: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME || "clearcampus_db",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_in_prod",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_in_prod",
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "1d",
    resetSecret: process.env.PASSWORD_RESET_SECRET || "dev_reset_secret_change_in_prod",
    resetExpiresIn: process.env.PASSWORD_RESET_EXPIRES_IN || "1h",
  },

  cors: {
    frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  },

  upload: {
    dir: process.env.UPLOAD_DIR || "uploads",
    maxSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB) || 5,
  },

  institution: {
    name: process.env.INSTITUTION_NAME || "ClearCampus University",
    address: process.env.INSTITUTION_ADDRESS || "University Road, Nairobi, Kenya",
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  },
};

export default env;
