import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';

// Deliberately not named PORT: some hosting/preview environments set PORT
// for the frontend process, and reusing it here would make the backend
// fight the frontend dev server for the same port.
const PORT = process.env.API_PORT || 3001;

app.listen(PORT, () => {
  console.log(`Mixtape backend listening on http://localhost:${PORT}`);
});
