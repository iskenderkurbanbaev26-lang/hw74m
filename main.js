const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchStatus = document.getElementById('searchStatus');
const loading = document.getElementById('loading');
const moviesContainer = document.getElementById('moviesContainer');
const API_BASE = 'https://imdb.iamidiotareyoutoo.com';
const searchMovies = async () => {
    const query = searchInput.value.trim();
    if (!query) {
        showStatus('⚠️ Введите название фильма', 'error');
        moviesContainer.innerHTML = '';
        console.log('⚠️ Поиск отменён: поле ввода пустое');
        return;
    }
    setLoading(true);
    searchBtn.disabled = true;
    showStatus('');
    moviesContainer.innerHTML = '';
    try {
        const response = await fetch(`${API_BASE}/?s=${encodeURIComponent(query)}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

    
        if (data.Response === 'False') {
            console.warn('❌ Фильмы не найдены:', data.Error);
            showStatus('❌ Фильмы не найдены', 'error');
            moviesContainer.innerHTML = `
                <div class="no-results">
                    <span class="icon">🎬</span>
                    <p>По запросу "${query}" ничего не найдено</p>
                    <p style="margin-top: 8px; font-size: 0.9rem; color: var(--text-secondary);">
                        Попробуйте изменить название или проверить орфографию
                    </p>
                </div>
            `;
            return;
        }


        const movies = data.Search || [];
        
        if (movies.length === 0) {
            console.warn('❌ Пустой результат поиска');
            showStatus('❌ Фильмы не найдены', 'error');
            moviesContainer.innerHTML = `
                <div class="no-results">
                    <span class="icon">🔍</span>
                    <p>Ничего не найдено</p>
                </div>
            `;
            return;
        }

        showStatus(`✅ Найдено: ${movies.length} фильм(ов)`, 'success');
        console.log(`✅ Найдено фильмов: ${movies.length}`);
        
        renderMovies(movies);

    } catch (error) {

        console.error('❌ Ошибка поиска фильмов:', error);
        showStatus('❌ Ошибка соединения. Проверьте интернет.', 'error');
        moviesContainer.innerHTML = `
            <div class="no-results">
                <span class="icon">⚠️</span>
                <p>Не удалось загрузить данные</p>
                <p style="margin-top: 8px; font-size: 0.9rem; color: #ff6b6b;">
                    ${error.message}
                </p>
            </div>
        `;
    } finally {

        setLoading(false);
        searchBtn.disabled = false;
    }
};


const renderMovies = (movies) => {
    moviesContainer.innerHTML = '';

    movies.forEach((movie, index) => {
        try {
            const card = document.createElement('article');
            card.className = 'movie-card';
            card.setAttribute('role', 'article');
            card.setAttribute('aria-label', `${movie.Title} (${movie.Year})`);
            card.style.animationDelay = `${index * 0.05}s`;
            const posterContainer = document.createElement('div');
            posterContainer.className = 'movie-poster';
            if (movie.Poster && movie.Poster !== 'N/A') {
                const img = document.createElement('img');
                img.src = movie.Poster;
                img.alt = `Постер фильма ${movie.Title}`;
                img.loading = 'lazy';
                img.onerror = () => {
                    img.style.display = 'none';
                    posterContainer.innerHTML = '<span class="placeholder">🎬</span>';
                };
                posterContainer.appendChild(img);
            } else {
                posterContainer.innerHTML = '<span class="placeholder">🎬</span>';
            }

            const info = document.createElement('div');
            info.className = 'movie-info';
            const title = document.createElement('h3');
            title.className = 'movie-title';
            title.textContent = movie.Title;
            const year = document.createElement('p');
            year.className = 'movie-year';
            year.textContent = movie.Year;
            const type = document.createElement('span');
            type.className = 'movie-type';
            type.textContent = movie.Type === 'movie' ? 'Фильм' : 
                              movie.Type === 'series' ? 'Сериал' : movie.Type;
            info.append(title, year, type);
            card.append(posterContainer, info);
            moviesContainer.appendChild(card);
        } catch (err) {
            console.error('❌ Ошибка при рендере карточки:', err, movie);
        }
    });
};
const showStatus = (message, type = '') => {
    searchStatus.textContent = message;
    searchStatus.className = 'status';
    if (type) {
        searchStatus.classList.add(type);
    }
};
const setLoading = (isLoading) => {
    if (isLoading) {
        loading.classList.add('active');
        moviesContainer.style.opacity = '0.5';
        moviesContainer.style.pointerEvents = 'none';
    } else {
        loading.classList.remove('active');
        moviesContainer.style.opacity = '1';
        moviesContainer.style.pointerEvents = 'auto';
    }
};
const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
        searchMovies();
    }
};
searchBtn.addEventListener('click', searchMovies);
searchInput.addEventListener('keypress', handleKeyPress);
searchInput.addEventListener('input', () => {
    if (searchInput.value.trim() === '') {
        showStatus('');
    }
});
document.addEventListener('DOMContentLoaded', () => {
console.log('🎬 Movie Finder запущен');
console.log('📡 API: https://imdb.iamidiotareyoutoo.com');
searchInput.focus();
 searchInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            searchInput.value = 'Inception';
            searchMovies();
        }
    });
});