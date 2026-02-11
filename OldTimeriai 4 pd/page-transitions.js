// ============================================
// OLDTIMERIAI - JavaScript 
// ============================================

'use strict';

console.log('🚀 Script starting...');

// ============================================
// SETTINGS FUNCTIONS (Nustatymai)
// ============================================

function getDefaultSettings() {
  return {
    theme: 'dark',
    headingColor: '#eab308',
    headingSize: 100
  };
}

function loadSettings() {
  const saved = localStorage.getItem('oldtimeriai-settings');
  return saved ? JSON.parse(saved) : getDefaultSettings();
}

function saveSettingsToStorage(settings) {
  localStorage.setItem('oldtimeriai-settings', JSON.stringify(settings));
}

function adjustBrightness(hex, percent) {
  hex = hex.replace('#', '');
  const num = parseInt(hex, 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, (num >> 8 & 0x00FF) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000FF) + amt));
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    document.body.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.body.removeAttribute('data-theme');
  }
  console.log(' Theme applied:', theme);
}

function applyHeadingColor(color) {
  document.documentElement.style.setProperty('--akcentas', color);
  document.documentElement.style.setProperty('--akcentas2', adjustBrightness(color, 20));
}

function applyHeadingSize(size) {
  const scale = size / 100;
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6, .card-title');
  headings.forEach(h => {
    const baseSize = h.tagName === 'H1' ? 2.5 : 
                     h.tagName === 'H2' ? 2 : 
                     h.tagName === 'H3' ? 1.75 : 1.5;
    h.style.fontSize = (baseSize * scale) + 'rem';
  });
}

function applySettings() {
  const settings = loadSettings();
  applyTheme(settings.theme);
  applyHeadingColor(settings.headingColor);
  applyHeadingSize(settings.headingSize);
  console.log(' Settings applied:', settings);
}

function loadSettingsToForm() {
  const settings = loadSettings();
  const themeSelect = document.getElementById('theme');
  const headingColorInput = document.getElementById('heading-color');
  const headingSizeInput = document.getElementById('heading-size');
  const sizeLabel = document.getElementById('size-value');
  const colorPreview = document.getElementById('color-preview');
  
  if (themeSelect) themeSelect.value = settings.theme;
  if (headingColorInput) headingColorInput.value = settings.headingColor;
  if (colorPreview) colorPreview.textContent = settings.headingColor;
  if (headingSizeInput) {
    headingSizeInput.value = settings.headingSize;
    if (sizeLabel) sizeLabel.textContent = settings.headingSize + '%';
  }
  console.log(' Settings loaded to form');
}

function saveSettings() {
  const themeSelect = document.getElementById('theme');
  const headingColorInput = document.getElementById('heading-color');
  const headingSizeInput = document.getElementById('heading-size');
  
  const settings = {
    theme: themeSelect?.value || 'dark',
    headingColor: headingColorInput?.value || '#eab308',
    headingSize: parseInt(headingSizeInput?.value) || 100
  };
  
  saveSettingsToStorage(settings);
  applySettings();
  console.log(' Settings saved:', settings);
}

function resetSettings() {
  const defaults = getDefaultSettings();
  saveSettingsToStorage(defaults);
  console.log(' Settings reset');
}

// ============================================
// GAME FUNCTIONS (Žaidimas)
// ============================================

const gameData = [
  { name: 'Mercedes-Benz 300SL', year: 1954, hint: 'Gullwing durys, "Krėsliukas"' },
  { name: 'Porsche 911', year: 1964, hint: 'Ikoniškas vokiškas sportas' },
  { name: 'Ford Mustang', year: 1964, hint: 'Amerikietiškas muscle car' },
  { name: 'Volkswagen Beetle', year: 1938, hint: 'Liaudies automobilis' },
  { name: 'Jaguar E-Type', year: 1961, hint: 'Gražiausias pasaulyje (Enzo Ferrari)' },
  { name: 'Ferrari 250 GTO', year: 1962, hint: 'Brangiausias klasikinis automobilis' },
  { name: 'Chevrolet Corvette', year: 1953, hint: 'Amerikietiškas sportinis' },
  { name: 'Mini Cooper', year: 1959, hint: 'Britų kompaktinis ikona' },
  { name: 'BMW 2002', year: 1968, hint: 'Kompaktinis vokiškas' },
  { name: 'Alfa Romeo Spider', year: 1966, hint: 'Italų kabrioletas' }
];

let currentCar = null;
let attempts = 0;
let score = 0;
let difficulty = 'medium';

function showElement(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('d-none');
}

function hideElement(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('d-none');
}

function updateYearRange() {
  const rangeText = document.getElementById('year-range');
  if (!rangeText || !currentCar) return;
  
  if (difficulty === 'easy') {
    rangeText.textContent = `${currentCar.year - 10} - ${currentCar.year + 10}`;
  } else if (difficulty === 'medium') {
    rangeText.textContent = '1930 - 2000';
  } else {
    rangeText.textContent = '1900 - 2020';
  }
}

function showDifficultyChangeAlert() {
  const alert = document.getElementById('difficulty-change-alert');
  const text = document.getElementById('difficulty-change-text');
  
  if (!alert || !text) return;
  
  const labels = {
    'easy': ' Lengvas (±10 metų)',
    'medium': ' Vidutinis (1930-2000)',
    'hard': ' Sunkus (1900-2020)'
  };
  
  text.textContent = `Naujas sunkumas: ${labels[difficulty]}`;
  alert.classList.remove('d-none');
  alert.classList.add('show');
  
  // Auto-hide po 3 sekundžių
  setTimeout(() => {
    alert.classList.remove('show');
    setTimeout(() => {
      alert.classList.add('d-none');
    }, 150);
  }, 3000);
}

function updatePointsDisplay() {
  const pointsSpan = document.getElementById('current-points');
  if (pointsSpan) pointsSpan.textContent = score;
}

function startNewGame() {
  console.log(' Starting new game...');
  currentCar = gameData[Math.floor(Math.random() * gameData.length)];
  attempts = 0;
  score = 0;
  
  hideElement('game-start');
  hideElement('game-result');
  showElement('game-area');
  
  document.getElementById('car-name').textContent = currentCar.name;
  document.getElementById('hint-text').textContent = currentCar.hint;
  document.getElementById('attempts-count').textContent = '0';
  document.getElementById('guess-history').innerHTML = '';
  document.getElementById('year-guess').value = '';
  document.getElementById('year-guess').focus();
  
  // Sinchronizuoti sunkumą su in-game select
  const ingameSelect = document.getElementById('difficulty-ingame');
  if (ingameSelect) ingameSelect.value = difficulty;
  
  updateYearRange();
  updatePointsDisplay();
  
  console.log(' Game started:', currentCar.name);
}

function submitGuess() {
  const guessInput = document.getElementById('year-guess');
  const guess = parseInt(guessInput.value);
  
  if (!guess || guess < 1900 || guess > 2020) {
    alert(' Prašome įvesti galiojančius metus (1900-2020)');
    return;
  }
  
  attempts++;
  document.getElementById('attempts-count').textContent = attempts;
  
  const difference = Math.abs(guess - currentCar.year);
  let feedback = '';
  
  if (guess === currentCar.year) {
    const points = calculateScore();
    score += points;
    updatePointsDisplay();
    feedback = ` TEISINGAI! ${currentCar.name} pagamintas ${currentCar.year} metais! (+${points} tšk.)`;
    addToHistory(guess, feedback, 'success');
    endGame(true);
  } else {
    if (guess < currentCar.year) {
      feedback = difference <= 5 ? ' Labai arti! Bet per anksti...' : 
                 difference <= 10 ? ' Vėliau! Bet šilta...' : ' Daug vėliau!';
    } else {
      feedback = difference <= 5 ? ' Labai arti! Bet per vėlu...' : 
                 difference <= 10 ? ' Anksčiau! Bet šilta...' : ' Daug anksčiau!';
    }
    addToHistory(guess, feedback, 'warning');
  }
  
  guessInput.value = '';
  guessInput.focus();
}

function calculateScore() {
  const baseScore = 100;
  const difficultyMultiplier = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 1.5 : 2;
  const attemptsPenalty = (attempts - 1) * 10;
  return Math.max(10, Math.round((baseScore - attemptsPenalty) * difficultyMultiplier));
}

function addToHistory(guess, feedback, type) {
  const historyDiv = document.getElementById('guess-history');
  const entry = document.createElement('div');
  entry.className = `alert alert-${type} py-2 mb-2`;
  entry.innerHTML = `<strong>${guess}</strong> - ${feedback}`;
  historyDiv.insertBefore(entry, historyDiv.firstChild);
}

function endGame(won) {
  hideElement('game-area');
  showElement('game-result');
  
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');
  const resultStats = document.getElementById('result-stats');
  
  if (won) {
    resultTitle.textContent = ' SVEIKINAME!';
    resultTitle.className = 'display-4 text-warning mb-4';
    resultText.textContent = `Atspėjote ${currentCar.name} gamybos metus per ${attempts} ${attempts === 1 ? 'bandymą' : 'bandymus'}!`;
    resultStats.innerHTML = `
      <p class="fs-5"><strong>Uždirbta taškų:</strong> <span class="text-warning">${score}</span></p>
      <p class="fs-5"><strong>Sunkumas:</strong> ${getDifficultyLabel()}</p>
    `;
    saveHighScore();
  }
  
  loadHighScores();
  console.log(' Game ended');
}

function getDifficultyLabel() {
  return difficulty === 'easy' ? ' Lengvas' : difficulty === 'medium' ? ' Vidutinis' : ' Sunkus';
}

function saveHighScore() {
  const highScores = JSON.parse(localStorage.getItem('oldtimeriai-highscores') || '[]');
  highScores.push({
    score: score,
    attempts: attempts,
    car: currentCar.name,
    difficulty: difficulty,
    date: new Date().toLocaleDateString('lt-LT')
  });
  highScores.sort((a, b) => b.score - a.score);
  localStorage.setItem('oldtimeriai-highscores', JSON.stringify(highScores.slice(0, 10)));
  console.log(' High score saved');
}

function loadHighScores() {
  const highScores = JSON.parse(localStorage.getItem('oldtimeriai-highscores') || '[]');
  const tableBody = document.getElementById('highscore-list');
  if (!tableBody) return;
  
  if (highScores.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Dar nėra rezultatų</td></tr>';
    return;
  }
  
  tableBody.innerHTML = highScores.slice(0, 10).map((entry, index) => `
    <tr>
      <td>${index + 1}</td>
      <td><strong class="text-warning">${entry.score}</strong></td>
      <td>${entry.attempts}</td>
      <td>${entry.car}</td>
      <td>${entry.difficulty === 'easy' ? ' Lengvas' : entry.difficulty === 'medium' ? ' Vidutinis' : ' Sunkus'}</td>
    </tr>
  `).join('');
}

// ============================================
// GALLERY FILTER
// ============================================

function initGalleryFilter() {
  const searchInput = document.getElementById('gallery-search-bar');
  const yearFilter = document.getElementById('year-filter');
  const filterButton = document.getElementById('filter-button');
  
  if (!searchInput || !yearFilter) return;
  
  console.log(' Gallery filter initialized');
  
  const normalize = (s) => (s || '').toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  
  function filterCars() {
    const query = normalize(searchInput.value);
    const selectedYear = yearFilter.value || '';
    const carItems = document.querySelectorAll('.car-item');
    
    let shown = 0;
    carItems.forEach(item => {
      const title = normalize(item.querySelector('.card-title')?.textContent);
      const description = normalize(item.querySelector('.card-text')?.textContent);
      const itemYear = item.getAttribute('data-year') || '';
      
      const matchesText = !query || title.includes(query) || description.includes(query);
      const matchesYear = !selectedYear || (itemYear === selectedYear);
      const matches = matchesText && matchesYear;
      
      item.style.display = matches ? 'block' : 'none';
      if (matches) shown++;
    });
  }
  
  filterButton.addEventListener('click', filterCars);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); filterCars(); }
  });
  yearFilter.addEventListener('change', filterCars);
  
  let filterTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(filterTimeout);
    filterTimeout = setTimeout(filterCars, 300);
  });
}

// ============================================
// FORM VALIDATION
// ============================================

function initFormValidation() {
  const form = document.getElementById('order-form');
  if (!form) return;
  
  console.log(' Form validation initialized');
  
  const checkboxes = form.querySelectorAll('input[name="paslauga"]');
  
  const validateCheckboxes = () => {
    const checked = Array.from(checkboxes).some(cb => cb.checked);
    checkboxes.forEach(cb => {
      cb.setCustomValidity(checked ? '' : 'Pasirinkite bent vieną paslaugą');
    });
  };
  
  checkboxes.forEach(cb => cb.addEventListener('change', validateCheckboxes));
  
  form.addEventListener('submit', (event) => {
    validateCheckboxes();
    if (!form.checkValidity()) {
      event.preventDefault();
      event.stopPropagation();
    } else {
      event.preventDefault();
      alert('✅ Ačiū! Jūsų užsakymas sėkmingai pateiktas.');
      form.reset();
    }
    form.classList.add('was-validated');
  });
}

// ============================================
// NEWSLETTER
// ============================================

function initNewsletter() {
  const newsletterForm = document.getElementById('newsletter-form');
  if (!newsletterForm) return;
  
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('sidebar-email');
    const email = emailInput.value.trim();
    
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert(' Ačiū! Jūs prisijungėte prie naujienlaiškio.');
      emailInput.value = '';
    } else {
      alert('⚠️ Prašome įvesti galiojantį el. pašto adresą.');
    }
  });
}

// ============================================
// ANIMATIONS
// ============================================

function initAnimations() {
  const faders = document.querySelectorAll('.fade-in');
  const checkFaders = () => {
    faders.forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight - 50) {
        el.classList.add('visible');
      }
    });
  };
  window.addEventListener('scroll', checkFaders);
  window.addEventListener('load', checkFaders);
  checkFaders();
  
  // Smooth scroll
  document.querySelectorAll('a[href="#virsus"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  console.log(' DOM loaded');
  
  // Apply settings on all pages
  applySettings();
  
  // Initialize settings page
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    console.log(' Initializing settings page...');
    loadSettingsToForm();
    
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveSettings();
      alert(' Nustatymai sėkmingai išsaugoti!');
    });
    
    const resetBtn = document.getElementById('reset-settings');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm(' Ar tikrai norite atstatyti numatytuosius nustatymus?')) {
          resetSettings();
          loadSettingsToForm();
          applySettings();
          alert(' Nustatymai atstatyti!');
        }
      });
    }
    
    // Real-time preview
    const themeSelect = document.getElementById('theme');
    const headingColorInput = document.getElementById('heading-color');
    const headingSizeInput = document.getElementById('heading-size');
    
    if (themeSelect) {
      themeSelect.addEventListener('change', () => applyTheme(themeSelect.value));
    }
    
    if (headingColorInput) {
      headingColorInput.addEventListener('input', () => {
        document.getElementById('color-preview').textContent = headingColorInput.value;
        applyHeadingColor(headingColorInput.value);
      });
    }
    
    if (headingSizeInput) {
      headingSizeInput.addEventListener('input', () => {
        document.getElementById('size-value').textContent = headingSizeInput.value + '%';
        applyHeadingSize(headingSizeInput.value);
      });
    }
  }
  
  // Initialize game page
  const gameContainer = document.getElementById('game-container');
  if (gameContainer) {
    console.log(' Initializing game page...');
    loadHighScores();
    
    const startBtn = document.getElementById('start-game');
    const guessBtn = document.getElementById('submit-guess');
    const newGameBtn = document.getElementById('new-game');
    const difficultySelect = document.getElementById('difficulty');
    const difficultyIngameSelect = document.getElementById('difficulty-ingame');
    const guessInput = document.getElementById('year-guess');
    
    if (startBtn) {
      startBtn.addEventListener('click', startNewGame);
    }
    
    if (guessBtn) {
      guessBtn.addEventListener('click', submitGuess);
    }
    
    if (newGameBtn) {
      newGameBtn.addEventListener('click', startNewGame);
    }
    
    // Sunkumo keitimas PRIEŠ žaidimą
    if (difficultySelect) {
      difficultySelect.addEventListener('change', (e) => {
        difficulty = e.target.value;
        console.log(' Difficulty changed (pre-game):', difficulty);
      });
    }
    
    // Sunkumo keitimas ŽAIDIMO METU
    if (difficultyIngameSelect) {
      difficultyIngameSelect.addEventListener('change', (e) => {
        difficulty = e.target.value;
        updateYearRange();
        showDifficultyChangeAlert();
        console.log(' Difficulty changed (in-game):', difficulty);
      });
    }
    
    if (guessInput) {
      guessInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') submitGuess();
      });
    }
  }
  
  // Initialize other features
  initGalleryFilter();
  initFormValidation();
  initNewsletter();
  initAnimations();
});