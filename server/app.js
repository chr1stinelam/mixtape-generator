import express from 'express';
import cors from 'cors';
import mixtapeRouter from './routes/mixtape.js';
import spotifyRouter from './routes/spotify.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/mixtape', mixtapeRouter);
app.use('/api/spotify', spotifyRouter);

export default app;
