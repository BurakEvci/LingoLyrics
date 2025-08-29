const Genius = require('genius-lyrics');
require('dotenv').config();

const Client = new Genius.Client(process.env.GENIUS_API_TOKEN);

function cleanLyrics(rawLyrics) {
  return rawLyrics
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line =>
      line &&
      !line.match(/Contributors|Translations|Lyrics|Read More|^\d+ Contributors|^\u003Cimg|^\[|^\]|^\s*$/i) &&
      !line.startsWith('<') &&
      !line.startsWith('[') &&
      !line.startsWith(']') &&
      !line.startsWith('Embed') &&
      !line.startsWith('You might also like') &&
      !line.startsWith('Genius') &&
      !line.startsWith('More on Genius') &&
      !line.startsWith('About') &&
      !line.startsWith('See') &&
      !line.startsWith('“') &&
      !line.startsWith('”') &&
      !line.startsWith('[') &&
      !line.startsWith(']') &&
      !line.startsWith('(') &&
      !line.startsWith(')') &&
      !line.match(/\u003C.*\u003E/) &&
      !line.match(/class=|src=|href=/)
    );
}

async function getLyrics({ title, artist }) {
  try {
    const searches = await Client.songs.search(`${title} ${artist}`);
    if (!searches.length) return null;
    const song = searches[0];
    const lyricsRaw = await song.lyrics();
    const lyrics = cleanLyrics(lyricsRaw);
    return {
      title: song.fullTitle,
      lyrics,
      genius_url: song.url
    };
  } catch (err) {
    return null;
  }
}

module.exports = { getLyrics };
