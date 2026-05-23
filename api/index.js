import serverless from 'serverless-http';
import { app } from '../backend/app.js';

const handler = serverless(app, {
  binary: ['image/*', 'application/pdf', 'multipart/form-data'],
});

export default async (req, res) => handler(req, res);
