const axios = require('axios');

const LIBRETRANSLATE_URL = 'http://localhost:5001/translate';

async function detectLanguage(text) {
  try {
    const resp = await axios.post(LIBRETRANSLATE_URL.replace('/translate', '/detect'), {
      q: text
    }, {
      headers: { 'accept': 'application/json' }
    });
    return resp.data[0].language;
  } catch (e) {
    console.error('Dil algılama hatası:', e.message);
    return 'en'; // Varsayılan olarak İngilizce
  }
}

async function translateLine(text, target, source = 'en') {
  try {
    const resp = await axios.post(LIBRETRANSLATE_URL, {
      q: text,
      source,
      target,
      format: 'text'
    }, {
      headers: { 'accept': 'application/json' }
    });
    return resp.data.translatedText;
  } catch (e) {
    console.error('Çeviri hatası:', e.response ? e.response.data : e.message);
    return `Çeviri hatası: ${e.response ? JSON.stringify(e.response.data) : e.message}`;
  }
}

async function translateLyricsLines(lines, targets = ['tr', 'es'], source = null) {
  // lines: ["I'm in love with the shape of you", ...]
  // targets: ['tr', 'es']
  
  // Eğer source belirtilmemişse, ilk satırdan dil algıla
  if (!source && lines.length > 0 && lines[0].trim()) {
    source = await detectLanguage(lines[0]);
    console.log(`Algılanan dil: ${source}`);
  }
  
  // Eğer hala source yoksa, varsayılan olarak 'en' kullan
  if (!source) {
    source = 'en';
  }
  
  const results = [];
  for (const line of lines) {
    if (!line.trim()) {
      results.push({
        original: line,
        translations: targets.map(() => '')
      });
      continue;
    }
    const translations = [];
    for (const target of targets) {
      // Aynı dile çevirmeye çalışıyorsa, orijinal metni döndür
      if (target === source) {
        translations.push(line);
      } else {
        const translated = await translateLine(line, target, source);
        translations.push(translated);
      }
    }
    results.push({
      original: line,
      translations
    });
  }
  return results;
}

module.exports = { translateLyricsLines };

