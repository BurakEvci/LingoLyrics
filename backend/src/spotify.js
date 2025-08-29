const axios = require('axios');
require('dotenv').config();

let spotifyToken = null;
let tokenExpiresAt = 0;

async function getSpotifyToken() {
  if (spotifyToken && Date.now() < tokenExpiresAt) {
    return spotifyToken;
  }
  const resp = await axios.post('https://accounts.spotify.com/api/token',
    'grant_type=client_credentials', {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + Buffer.from(process.env.SPOTIFY_CLIENT_ID + ':' + process.env.SPOTIFY_CLIENT_SECRET).toString('base64')
      }
    });
  spotifyToken = resp.data.access_token;
  tokenExpiresAt = Date.now() + (resp.data.expires_in - 60) * 1000;
  return spotifyToken;
}

async function searchTrack(query) {
  const token = await getSpotifyToken();
  const resp = await axios.get('https://api.spotify.com/v1/search', {
    headers: { 'Authorization': 'Bearer ' + token },
    params: { q: query, type: 'track', limit: 5 }
  });
  
  // Enhance track data with additional info
  const tracks = await Promise.all(resp.data.tracks.items.map(async (track) => {
    // Get artist details for genres
    let genres = [];
    if (track.artists && track.artists.length > 0) {
      try {
        const artistResp = await axios.get(`https://api.spotify.com/v1/artists/${track.artists[0].id}`, {
          headers: { 'Authorization': 'Bearer ' + token }
        });
        genres = artistResp.data.genres || [];
      } catch (error) {
        console.log('Could not fetch artist genres');
      }
    }
    
    return {
      id: track.id,
      name: track.name,
      artists: track.artists,
      album: {
        name: track.album.name,
        images: track.album.images,
        release_date: track.album.release_date
      },
      duration_ms: track.duration_ms,
      popularity: track.popularity,
      external_urls: track.external_urls,
      preview_url: track.preview_url,
      genres: genres.slice(0, 3) // Limit to 3 genres
    };
  }));
  
  return tracks;
}

module.exports = { searchTrack };

