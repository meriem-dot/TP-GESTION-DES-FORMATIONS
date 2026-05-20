import session from 'express-session';
import pgSession from 'connect-pg-simple';
import prisma from './database.js';

const PgSession = pgSession(session);

export const sessionConfig = {
  store: new PgSession({
    conString: process.env.DATABASE_URL,
    tableName: 'session',
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24, // 24h
    sameSite: 'lax'
  }
};