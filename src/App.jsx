import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import InputScreen from './components/InputScreen.jsx';
import CassetteLoader from './components/CassetteLoader.jsx';
import MixtapeReveal from './components/MixtapeReveal.jsx';
import { generateMixtape, enrichWithSpotify } from './lib/api.js';
import { loadPastMixtapes, savePastMixtape, deletePastMixtape } from './lib/storage.js';

export default function App() {
  const [screen, setScreen] = useState('input');
  const [mixtape, setMixtape] = useState(null);
  const [error, setError] = useState('');
  const [pastMixtapes, setPastMixtapes] = useState([]);

  useEffect(() => {
    setPastMixtapes(loadPastMixtapes());
  }, []);

  async function handleGenerate(payload) {
    setError('');
    setScreen('loading');
    try {
      const result = await generateMixtape(payload);
      const { songs: enrichedSongs, spotifyEnabled } = await enrichWithSpotify(result.songs);
      const finalMixtape = {
        mixtapeName: result.mixtapeName,
        description: result.description,
        songs: enrichedSongs,
        spotifyEnabled,
      };
      const saved = savePastMixtape(finalMixtape);
      setPastMixtapes(loadPastMixtapes());
      setMixtape(saved);
      setScreen('reveal');
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again?');
      setScreen('input');
    }
  }

  function handleReset() {
    setMixtape(null);
    setScreen('input');
  }

  function handleSelectPast(m) {
    setMixtape(m);
    setScreen('reveal');
  }

  function handleDeletePast(id) {
    setPastMixtapes(deletePastMixtape(id));
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <AnimatePresence mode="wait">
        {screen === 'input' && (
          <InputScreen
            key="input"
            onSubmit={handleGenerate}
            error={error}
            pastMixtapes={pastMixtapes}
            onSelectPast={handleSelectPast}
            onDeletePast={handleDeletePast}
          />
        )}
        {screen === 'loading' && <CassetteLoader key="loading" />}
        {screen === 'reveal' && mixtape && (
          <MixtapeReveal key="reveal" mixtape={mixtape} onReset={handleReset} />
        )}
      </AnimatePresence>
    </div>
  );
}
