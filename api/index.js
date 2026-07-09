import app from '../server/app.js';

// Vercel treats this default export as a (req, res) handler; an Express
// app satisfies that signature directly, so no extra adapter is needed.
export default app;
