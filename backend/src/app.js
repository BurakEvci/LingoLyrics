const express = require('express');
const cors = require('cors');
const { searchTrack } = require('./spotify');
const { getLyrics } = require('./genius');
const { translateLyricsLines } = require('./translate');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parametre gerekli' });
  try {
    const results = await searchTrack(q);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Spotify arama hatası', details: err.message });
  }
});

app.get('/api/spotify-search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parametre gerekli' });
  try {
    const results = await searchTrack(q);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Spotify arama hatası', details: err.message });
  }
});

app.get('/api/lyrics', async (req, res) => {
  const { title, artist } = req.query;
  if (!title || !artist) return res.status(400).json({ error: 'title ve artist parametreleri gerekli' });
  try {
    const result = await getLyrics({ title, artist });
    if (!result) return res.status(404).json({ error: 'Şarkı veya söz bulunamadı' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Genius lyrics hatası', details: err.message });
  }
});

app.post('/api/translate-lyrics', async (req, res) => {
  const { lyrics, targets } = req.body;
  if (!lyrics || !Array.isArray(lyrics)) return res.status(400).json({ error: 'lyrics (array) gerekli' });
  try {
    const translations = await translateLyricsLines(lyrics, targets || ['tr', 'es']);
    res.json(translations);
  } catch (err) {
    res.status(500).json({ error: 'Çeviri hatası', details: err.message });
  }
});

app.post('/api/lyrics-with-translations', async (req, res) => {
  const { title, artist, targets = ['tr', 'es'] } = req.body;
  if (!title || !artist) return res.status(400).json({ error: 'title ve artist gerekli' });
  
  try {
    // 1. Şarkı sözlerini çek
    const lyricsResult = await getLyrics({ title, artist });
    if (!lyricsResult) return res.status(404).json({ error: 'Şarkı veya söz bulunamadı' });
    
    // 2. Sözleri çevir
    const translatedLines = await translateLyricsLines(lyricsResult.lyrics, targets);
    
    // 3. Sonucu döndür
    res.json({
      title: lyricsResult.title,
      genius_url: lyricsResult.genius_url,
      lines: translatedLines
    });
  } catch (err) {
    res.status(500).json({ error: 'İşlem hatası', details: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
