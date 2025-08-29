// Backend API URL
const API_BASE_URL = 'http://localhost:3001';

// DOM Elements
const searchForm = document.getElementById('searchForm');
const searchFormContainer = document.getElementById('searchFormContainer');
const toggleForm = document.getElementById('toggleForm');
const newSearch = document.getElementById('newSearch');
const loading = document.getElementById('loading');
const results = document.getElementById('results');
const error = document.getElementById('error');
const songTitle = document.getElementById('songTitle');
const geniusLink = document.getElementById('geniusLink');
const lyricsContainer = document.getElementById('lyricsContainer');
const errorMessage = document.getElementById('errorMessage');
const spotifySection = document.getElementById('spotifySection');
const spotifyPlayer = document.getElementById('spotifyPlayer');
const spotifyInfo = document.getElementById('spotifyInfo');
let prevSlide = document.getElementById('prevSlide');
let nextSlide = document.getElementById('nextSlide');
const slideCounter = document.getElementById('slideCounter');
const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

// Slider state
let currentSlide = 0;
let totalSlides = 0;
let isFormCollapsed = false;

// Form collapse functionality
toggleForm.addEventListener('click', () => {
    const form = document.getElementById('searchForm');
    const icon = toggleForm.querySelector('i');
    
    if (isFormCollapsed) {
        form.style.display = 'block';
        form.classList.add('slide-down');
        icon.className = 'fas fa-chevron-up';
        isFormCollapsed = false;
    } else {
        form.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
        isFormCollapsed = true;
    }
});

// New search functionality
newSearch.addEventListener('click', () => {
    results.classList.add('hidden');
    searchFormContainer.classList.remove('hidden');
    const form = document.getElementById('searchForm');
    form.style.display = 'block';
    form.classList.remove('slide-down');
    toggleForm.querySelector('i').className = 'fas fa-chevron-up';
    isFormCollapsed = false;
    
    // Reset form
    searchForm.reset();
    
    // Reset progress
    progressContainer.classList.add('hidden');
    updateProgress(0);
});

// Form submit handler
searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(searchForm);
    const title = formData.get('title');
    const artist = formData.get('artist');
    
    // Get selected languages
    const selectedLanguages = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(checkbox => checkbox.value);
    
    if (selectedLanguages.length === 0) {
        showError('En az bir çeviri dili seçmelisiniz.');
        return;
    }
    
    // Show loading and progress
    showLoading();
    progressContainer.classList.remove('hidden');
    
    try {
        // First, search for Spotify track
        updateProgress(10);
        const spotifyResponse = await fetch(`${API_BASE_URL}/api/spotify-search?q=${encodeURIComponent(title + ' ' + artist)}`);
        let spotifyData = null;
        if (spotifyResponse.ok) {
            spotifyData = await spotifyResponse.json();
        }
        updateProgress(30);
        
        // Call backend API for lyrics and translations
        updateProgress(50);
        const response = await fetch(`${API_BASE_URL}/api/lyrics-with-translations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title,
                artist,
                targets: selectedLanguages
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Bir hata oluştu');
        }
        
        updateProgress(80);
        const data = await response.json();
        updateProgress(100);
        
        setTimeout(() => {
            showResults(data, spotifyData);
            progressContainer.classList.add('hidden');
        }, 500);
        
    } catch (err) {
        showError(err.message);
        progressContainer.classList.add('hidden');
    }
});

// Update progress bar
function updateProgress(percentage) {
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}%`;
}

// Show loading state
function showLoading() {
    loading.classList.remove('hidden');
    results.classList.add('hidden');
    error.classList.add('hidden');
}

// Show results
function showResults(data, spotifyData) {
    console.log('showResults called with data:', data);
    console.log('spotifyData:', spotifyData);
    
    loading.classList.add('hidden');
    error.classList.add('hidden');
    
    // Update song info
    songTitle.textContent = data.title;
    geniusLink.href = data.genius_url;
    
    // Show Spotify section if data available
    if (spotifyData && spotifyData.length > 0) {
        showSpotifySection(spotifyData[0]);
    } else {
        spotifySection.classList.add('hidden');
    }
    
    // Clear previous lyrics
    lyricsContainer.innerHTML = '';
    
    // Add lyrics with translations
    data.lines.forEach((line, index) => {
        if (line.original.trim()) {
            const lyricCard = createLyricCard(line, index);
            lyricsContainer.appendChild(lyricCard);
        }
    });
    
    // Initialize slider
    initializeSlider();
    
    // Show results with animation
    results.classList.remove('hidden');
    results.classList.add('fade-in');
    
    // Collapse form
    const form = document.getElementById('searchForm');
    const toggleFormBtn = document.getElementById('toggleForm');
    form.style.display = 'none';
    if (toggleFormBtn) {
        toggleFormBtn.querySelector('i').className = 'fas fa-chevron-down';
    }
    isFormCollapsed = true;
}

// Show Spotify section with enhanced info
function showSpotifySection(track) {
    spotifySection.classList.remove('hidden');
    
    // Create Spotify iframe
    const iframe = document.createElement('iframe');
    iframe.src = `https://open.spotify.com/embed/track/${track.id}`;
    iframe.width = '100%';
    iframe.height = '80';
    iframe.frameBorder = '0';
    iframe.allow = 'encrypted-media';
    
    spotifyPlayer.innerHTML = '';
    spotifyPlayer.appendChild(iframe);
    
    // Format duration
    const duration = Math.floor(track.duration_ms / 60000);
    const seconds = Math.floor((track.duration_ms % 60000) / 1000);
    const durationStr = `${duration}:${seconds.toString().padStart(2, '0')}`;
    
    // Show enhanced track info in new layout
    spotifyInfo.innerHTML = `
        <div class="bg-white rounded-lg p-3 shadow-sm">
            <h4 class="font-semibold text-gray-800 mb-2 flex items-center text-sm">
                <i class="fas fa-compact-disc mr-2 text-green-500"></i>Albüm
            </h4>
            <p class="text-gray-600 text-sm font-medium">${track.album.name}</p>
            <p class="text-xs text-gray-500">${track.album.release_date}</p>
        </div>
        <div class="bg-white rounded-lg p-3 shadow-sm">
            <h4 class="font-semibold text-gray-800 mb-2 flex items-center text-sm">
                <i class="fas fa-user mr-2 text-blue-500"></i>Sanatçı
            </h4>
            <p class="text-gray-600 text-sm font-medium">${track.artists.map(artist => artist.name).join(', ')}</p>
        </div>
        <div class="bg-white rounded-lg p-3 shadow-sm">
            <h4 class="font-semibold text-gray-800 mb-2 flex items-center text-sm">
                <i class="fas fa-clock mr-2 text-purple-500"></i>Süre
            </h4>
            <p class="text-gray-600 text-sm">${durationStr}</p>
        </div>
        <div class="bg-white rounded-lg p-3 shadow-sm">
            <h4 class="font-semibold text-gray-800 mb-2 flex items-center text-sm">
                <i class="fas fa-star mr-2 text-yellow-500"></i>Popülerlik
            </h4>
            <p class="text-gray-600 text-sm">${track.popularity}/100</p>
        </div>
        <div class="bg-white rounded-lg p-3 shadow-sm">
            <h4 class="font-semibold text-gray-800 mb-2 flex items-center text-sm">
                <i class="fas fa-music mr-2 text-pink-500"></i>Tür
            </h4>
            <p class="text-gray-600 text-sm">${track.genres && track.genres.length > 0 ? track.genres.join(', ') : 'Belirtilmemiş'}</p>
        </div>
    `;
}

// Initialize slider
function initializeSlider() {
    const cards = lyricsContainer.querySelectorAll('.lyric-card');
    totalSlides = cards.length;
    currentSlide = 0;
    
    if (totalSlides > 0) {
        updateSlider();
        updateSlideCounter();
    }
    
    // Remove existing event listeners by cloning and replacing elements
    const newPrevSlide = prevSlide.cloneNode(true);
    const newNextSlide = nextSlide.cloneNode(true);
    prevSlide.parentNode.replaceChild(newPrevSlide, prevSlide);
    nextSlide.parentNode.replaceChild(newNextSlide, nextSlide);
    
    // Update references
    prevSlide = newPrevSlide;
    nextSlide = newNextSlide;
    
    // Add event listeners
    prevSlide.addEventListener('click', () => {
        if (currentSlide > 0) {
            currentSlide--;
            updateSlider();
            updateSlideCounter();
        }
    });
    
    nextSlide.addEventListener('click', () => {
        if (currentSlide < totalSlides - 1) {
            currentSlide++;
            updateSlider();
            updateSlideCounter();
        }
    });
}

// Update slider position
function updateSlider() {
    const translateX = -currentSlide * 100;
    lyricsContainer.style.transform = `translateX(${translateX}%)`;
    
    // Update button states
    prevSlide.disabled = currentSlide === 0;
    nextSlide.disabled = currentSlide === totalSlides - 1;
    
    prevSlide.classList.toggle('opacity-50', currentSlide === 0);
    nextSlide.classList.toggle('opacity-50', currentSlide === totalSlides - 1);
}

// Update slide counter
function updateSlideCounter() {
    slideCounter.textContent = `${currentSlide + 1} / ${totalSlides}`;
}

// Create lyric card with colored themes
function createLyricCard(line, index) {
    const card = document.createElement('div');
    card.className = 'lyric-card bg-gray-50 rounded-lg p-6 border-l-4 border-purple-500 fade-in flex-shrink-0 w-full';
    card.style.animationDelay = `${index * 0.1}s`;
    
    // Original text
    const originalDiv = document.createElement('div');
    originalDiv.className = 'mb-6';
    originalDiv.innerHTML = `
        <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <i class="fas fa-quote-left mr-2 text-purple-500"></i>Orijinal Metin
        </h3>
        <p class="text-gray-700 text-lg leading-relaxed bg-white p-4 rounded-lg shadow-sm">${line.original}</p>
    `;
    
    // Translations with colored cards
    const translationsDiv = document.createElement('div');
    translationsDiv.className = 'space-y-4';
    
    const languageConfig = {
        'tr': { name: 'Türkçe', flag: 'fi fi-tr', class: 'tr-card' },
        'es': { name: 'İspanyolca', flag: 'fi fi-es', class: 'es-card' },
        'en': { name: 'İngilizce', flag: 'fi fi-us', class: 'en-card' },
        'fr': { name: 'Fransızca', flag: 'fi fi-fr', class: 'fr-card' },
        'de': { name: 'Almanca', flag: 'fi fi-de', class: 'de-card' }
    };
    
    line.translations.forEach((translation, i) => {
        if (translation && translation !== 'Çeviri hatası') {
            const langKey = Object.keys(languageConfig)[i];
            const config = languageConfig[langKey];
            
            const translationDiv = document.createElement('div');
            translationDiv.className = `${config.class} rounded-lg p-4 text-white shadow-lg`;
            translationDiv.innerHTML = `
                <h4 class="font-semibold mb-2 flex items-center">
                    <span class="${config.flag} mr-2 text-2xl align-middle"></span>
                    ${config.name}
                </h4>
                <p class="text-white text-lg leading-relaxed">${translation}</p>
            `;
            translationsDiv.appendChild(translationDiv);
        }
    });
    
    card.appendChild(originalDiv);
    card.appendChild(translationsDiv);
    
    return card;
}

// Show error
function showError(message) {
    loading.classList.add('hidden');
    results.classList.add('hidden');
    
    errorMessage.textContent = message;
    error.classList.remove('hidden');
    error.classList.add('fade-in');
}

// Add some interactivity
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    
    // Add input focus effects
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('ring-2', 'ring-purple-500');
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('ring-2', 'ring-purple-500');
        });
    });
    
    // Add language card selection effects
    const languageCards = document.querySelectorAll('.language-card');
    languageCards.forEach(card => {
        const checkbox = card.querySelector('input[type="checkbox"]');
        card.addEventListener('click', () => {
            checkbox.checked = !checkbox.checked;
            card.classList.toggle('ring-2', checkbox.checked);
            card.classList.toggle('ring-purple-500', checkbox.checked);
        });
    });
});
