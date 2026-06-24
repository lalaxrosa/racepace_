/**
 * Racepace - Core Application JavaScript
 * Shared utility functions, unit system handling, theme switching, and calculator logic.
 */

// Global state
const state = {
  unit: 'km', // 'km' or 'mile'
  theme: 'light', // 'light' or 'dark'
};

// Conversions
const MILE_TO_KM = 1.609344;
const KM_TO_MILE = 0.62137119;

/**
 * Convert distance value based on active unit
 */
function toKm(val, fromUnit) {
  if (fromUnit === 'mile') {
    return val * MILE_TO_KM;
  }
  return val;
}

function fromKm(val, toUnit) {
  if (toUnit === 'mile') {
    return val * KM_TO_MILE;
  }
  return val;
}

/**
 * Format total seconds to HH:mm:ss or mm:ss
 */
function formatSecondsToHMS(totalSeconds) {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '00:00';
  
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.round(totalSeconds % 60);
  
  const mStr = String(m).padStart(2, '0');
  const sStr = String(s).padStart(2, '0');
  
  if (h > 0) {
    const hStr = String(h);
    return `${hStr}:${mStr}:${sStr}`;
  }
  return `${mStr}:${sStr}`;
}

/**
 * Format total seconds to Korean text e.g., "53분 20초" or "1시간 4분 12초"
 */
function formatSecondsToKorean(totalSeconds) {
  if (isNaN(totalSeconds) || totalSeconds <= 0) return '0초';
  
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.round(totalSeconds % 60);
  
  let result = [];
  if (h > 0) result.push(`${h}시간`);
  if (m > 0) result.push(`${m}분`);
  if (s > 0 || result.length === 0) result.push(`${s}초`);
  
  return result.join(' ');
}

/**
 * Parse time inputs (H, M, S) to seconds
 */
function parseTimeToSeconds(h, m, s) {
  const hours = parseInt(h) || 0;
  const minutes = parseInt(m) || 0;
  const seconds = parseInt(s) || 0;
  return (hours * 3600) + (minutes * 60) + seconds;
}

/**
 * Convert pace (seconds per unit) to pace string M'S"
 */
function formatPace(paceSeconds) {
  if (isNaN(paceSeconds) || paceSeconds === Infinity || paceSeconds <= 0) return `--'--"`;
  const m = Math.floor(paceSeconds / 60);
  const s = Math.round(paceSeconds % 60);
  
  // Handle case where seconds round up to 60
  if (s === 60) {
    return `${m + 1}'00"`;
  }
  return `${m}'${String(s).padStart(2, '0')}"`;
}

/**
 * Convert pace string (M'S" or M:S) to seconds
 */
function parsePaceToSeconds(minutes, seconds) {
  const m = parseInt(minutes) || 0;
  const s = parseInt(seconds) || 0;
  return (m * 60) + s;
}

/**
 * Convert Speed (km/h or mph) to Pace (seconds per km or mile)
 */
function speedToPaceSeconds(speed) {
  if (!speed || speed <= 0) return 0;
  return 3600 / speed;
}

/**
 * Convert Pace (seconds per unit) to Speed (unit/h)
 */
function paceSecondsToSpeed(paceSec) {
  if (!paceSec || paceSec <= 0) return 0;
  return 3600 / paceSec;
}

// Global settings toggle setup
function initCommonSettings() {
  // Load settings
  state.unit = localStorage.getItem('racepace_unit') || 'km';
  state.theme = localStorage.getItem('racepace_theme') || 'light';
  
  // Apply theme
  if (state.theme === 'dark') {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }
  
  // Update theme toggle buttons (if exist)
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      if (document.body.classList.contains('dark-mode')) {
        document.body.classList.remove('dark-mode');
        state.theme = 'light';
      } else {
        document.body.classList.add('dark-mode');
        state.theme = 'dark';
      }
      localStorage.setItem('racepace_theme', state.theme);
    });
  }
  
  // Set active unit btn
  updateUnitUI();
  
  // Bind unit buttons
  const unitKmBtn = document.getElementById('unit-km');
  const unitMileBtn = document.getElementById('unit-mile');
  
  if (unitKmBtn && unitMileBtn) {
    unitKmBtn.addEventListener('click', () => {
      setUnit('km');
    });
    unitMileBtn.addEventListener('click', () => {
      setUnit('mile');
    });
  }
}

function setUnit(newUnit) {
  if (state.unit === newUnit) return;
  state.unit = newUnit;
  localStorage.setItem('racepace_unit', state.unit);
  updateUnitUI();
  
  // Dispatch event for subpages to re-calculate if necessary
  window.dispatchEvent(new CustomEvent('unitchange', { detail: { unit: newUnit } }));
}

function updateUnitUI() {
  const unitKmBtn = document.getElementById('unit-km');
  const unitMileBtn = document.getElementById('unit-mile');
  
  if (unitKmBtn && unitMileBtn) {
    if (state.unit === 'km') {
      unitKmBtn.classList.add('active');
      unitMileBtn.classList.remove('active');
    } else {
      unitMileBtn.classList.add('active');
      unitKmBtn.classList.remove('active');
    }
  }
  
  // Update unit labels on the page
  const distanceLabels = document.querySelectorAll('.label-unit-dist');
  distanceLabels.forEach(el => {
    el.textContent = state.unit === 'km' ? 'km' : 'mile';
  });
  
  const paceLabels = document.querySelectorAll('.label-unit-pace');
  paceLabels.forEach(el => {
    el.textContent = state.unit === 'km' ? '분/km' : '분/mi';
  });

  const speedLabels = document.querySelectorAll('.label-unit-speed');
  speedLabels.forEach(el => {
    el.textContent = state.unit === 'km' ? 'km/h' : 'mph';
  });
}

// Validator helpers
function showError(inputId, message) {
  const inputEl = document.getElementById(inputId);
  const errorEl = document.getElementById(inputId + '-error');
  if (inputEl) {
    inputEl.style.borderColor = '#E53E3E';
    inputEl.focus();
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'flex';
  }
}

function clearErrors() {
  const errors = document.querySelectorAll('.error-msg');
  errors.forEach(el => {
    el.style.display = 'none';
  });
  const inputs = document.querySelectorAll('.form-input');
  inputs.forEach(el => {
    el.style.borderColor = '';
  });
}

// Page-specific Initializations
document.addEventListener('DOMContentLoaded', () => {
  initCommonSettings();

  // Dashboard Tabs handler (if tabs exist)
  const tabButtons = document.querySelectorAll('.tab-btn');
  if (tabButtons.length > 0) {
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        const targetTab = btn.dataset.tab;
        const targetContent = document.getElementById(`tab-${targetTab}`);
        if (targetContent) {
          targetContent.classList.add('active');
        }
      });
    });
  }
  
  // Detect active page based on elements or url path
  const path = window.location.pathname;
  
  // 1. Pace Calculator Page
  if (document.getElementById('form-pace')) {
    initPaceCalculator();
  }
  
  // 2. Time Calculator Page
  else if (document.getElementById('form-time')) {
    initTimeCalculator();
  }
  
  // 3. Distance Calculator Page
  else if (document.getElementById('form-distance')) {
    initDistanceCalculator();
  }
  
  // 4. Treadmill Converter Page
  else if (document.getElementById('form-treadmill')) {
    initTreadmillConverter();
  }
  
  // 5. Goal Time to Pace Page
  else if (document.getElementById('form-marathon-pace')) {
    initMarathonPaceCalculator();
  }
  
  // 6. Pace to Finish Time Page
  else if (document.getElementById('form-finish-time')) {
    initFinishTimeCalculator();
  }
  
  // 7. Split Time Page
  else if (document.getElementById('form-split-time')) {
    initSplitTimeCalculator();
  }
  
  // 8. Checkpoint Predictor Page
  else if (document.getElementById('form-checkpoint')) {
    initCheckpointPredictor();
  }
});

// Implement individual calculator hooks

// 1. Pace Calculator
function initPaceCalculator() {
  const form = document.getElementById('form-pace');
  const calcBtn = document.getElementById('btn-calc');
  const resultSection = document.getElementById('result-section');
  
  const calculate = () => {
    clearErrors();
    const distanceVal = parseFloat(document.getElementById('distance').value);
    const h = document.getElementById('time-h').value;
    const m = document.getElementById('time-m').value;
    const s = document.getElementById('time-s').value;
    
    if (isNaN(distanceVal) || distanceVal <= 0) {
      showError('distance', '거리 값을 0보다 큰 숫자로 입력하세요.');
      return;
    }
    
    const totalSeconds = parseTimeToSeconds(h, m, s);
    if (totalSeconds <= 0) {
      showError('time-m', '시간을 입력해 주세요.');
      return;
    }
    
    // Pace: seconds per unit
    const paceSec = totalSeconds / distanceVal;
    // Speed: unit per hour
    const speedVal = distanceVal / (totalSeconds / 3600);
    
    document.getElementById('res-pace').textContent = formatPace(paceSec);
    document.getElementById('res-speed').textContent = speedVal.toFixed(2);
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 2. Time Calculator
function initTimeCalculator() {
  const form = document.getElementById('form-time');
  const resultSection = document.getElementById('result-section');
  
  const calculate = () => {
    clearErrors();
    const distanceVal = parseFloat(document.getElementById('distance').value);
    const paceMin = document.getElementById('pace-m').value;
    const paceSec = document.getElementById('pace-s').value;
    
    if (isNaN(distanceVal) || distanceVal <= 0) {
      showError('distance', '거리 값을 0보다 큰 숫자로 입력하세요.');
      return;
    }
    
    const paceSeconds = parsePaceToSeconds(paceMin, paceSec);
    if (paceSeconds <= 0) {
      showError('pace-m', '페이스를 입력해 주세요.');
      return;
    }
    
    const totalSeconds = distanceVal * paceSeconds;
    
    document.getElementById('res-time').textContent = formatSecondsToHMS(totalSeconds);
    document.getElementById('res-time-kr').textContent = formatSecondsToKorean(totalSeconds);
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 3. Distance Calculator
function initDistanceCalculator() {
  const form = document.getElementById('form-distance');
  const resultSection = document.getElementById('result-section');
  
  const calculate = () => {
    clearErrors();
    const h = document.getElementById('time-h').value;
    const m = document.getElementById('time-m').value;
    const s = document.getElementById('time-s').value;
    const paceMin = document.getElementById('pace-m').value;
    const paceSec = document.getElementById('pace-s').value;
    
    const totalSeconds = parseTimeToSeconds(h, m, s);
    if (totalSeconds <= 0) {
      showError('time-m', '시간을 입력해 주세요.');
      return;
    }
    
    const paceSeconds = parsePaceToSeconds(paceMin, paceSec);
    if (paceSeconds <= 0) {
      showError('pace-m', '페이스를 입력해 주세요.');
      return;
    }
    
    const distanceVal = totalSeconds / paceSeconds;
    
    document.getElementById('res-distance').textContent = distanceVal.toFixed(2);
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 4. Treadmill Converter
function initTreadmillConverter() {
  const form = document.getElementById('form-treadmill');
  const resultSection = document.getElementById('result-section');
  
  const calculate = () => {
    clearErrors();
    const mode = document.querySelector('input[name="treadmill-mode"]:checked').value;
    
    if (mode === 'speed-to-pace') {
      const speedVal = parseFloat(document.getElementById('input-speed').value);
      if (isNaN(speedVal) || speedVal <= 0) {
        showError('input-speed', '속도 값을 0보다 큰 숫자로 입력하세요.');
        return;
      }
      
      const paceSec = speedToPaceSeconds(speedVal);
      
      document.getElementById('res-heading').textContent = '변환된 페이스';
      document.getElementById('res-val').innerHTML = `${formatPace(paceSec)} <small class="label-unit-pace">${state.unit === 'km' ? '분/km' : '분/mi'}</small>`;
    } else {
      const paceMin = document.getElementById('pace-m').value;
      const paceSec = document.getElementById('pace-s').value;
      
      const paceSeconds = parsePaceToSeconds(paceMin, paceSec);
      if (paceSeconds <= 0) {
        showError('pace-m', '페이스를 입력해 주세요.');
        return;
      }
      
      const speedVal = paceSecondsToSpeed(paceSeconds);
      
      document.getElementById('res-heading').textContent = '변환된 속도';
      document.getElementById('res-val').innerHTML = `${speedVal.toFixed(2)} <small class="label-unit-speed">${state.unit === 'km' ? 'km/h' : 'mph'}</small>`;
    }
    
    resultSection.style.display = 'block';
  };
  
  // Handle layout switch based on chosen mode
  const modeInputs = document.querySelectorAll('input[name="treadmill-mode"]');
  const groupSpeed = document.getElementById('group-speed');
  const groupPace = document.getElementById('group-pace');
  
  modeInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      if (e.target.value === 'speed-to-pace') {
        groupSpeed.style.display = 'block';
        groupPace.style.display = 'none';
      } else {
        groupSpeed.style.display = 'none';
        groupPace.style.display = 'grid';
      }
      resultSection.style.display = 'none';
    });
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 5. Goal Time to Pace (Marathon)
function initMarathonPaceCalculator() {
  const form = document.getElementById('form-marathon-pace');
  const resultSection = document.getElementById('result-section');
  const presetBtns = document.querySelectorAll('.preset-btn');
  const distanceInput = document.getElementById('distance');
  
  // Standard km constants
  const kmDistances = {
    '5k': 5.0,
    '10k': 10.0,
    'half': 21.0975,
    'full': 42.195
  };
  
  const updateDistancePresets = () => {
    presetBtns.forEach(btn => {
      const type = btn.dataset.dist;
      const kmDist = kmDistances[type];
      const displayDist = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      btn.textContent = `${type.toUpperCase()} (${displayDist.toFixed(2)}${state.unit === 'km' ? 'k' : 'm'})`;
    });
  };
  
  // Set initial preset text
  updateDistancePresets();
  
  presetBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const type = btn.dataset.dist;
      const kmDist = kmDistances[type];
      const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      distanceInput.value = val.toFixed(4);
    });
  });
  
  const calculate = () => {
    clearErrors();
    const distanceVal = parseFloat(distanceInput.value);
    const h = document.getElementById('time-h').value;
    const m = document.getElementById('time-m').value;
    const s = document.getElementById('time-s').value;
    
    if (isNaN(distanceVal) || distanceVal <= 0) {
      showError('distance', '거리 값을 0보다 큰 숫자로 입력하세요.');
      return;
    }
    
    const totalSeconds = parseTimeToSeconds(h, m, s);
    if (totalSeconds <= 0) {
      showError('time-m', '목표 시간을 입력해 주세요.');
      return;
    }
    
    const paceSec = totalSeconds / distanceVal;
    const speedVal = distanceVal / (totalSeconds / 3600);
    
    document.getElementById('res-pace').textContent = formatPace(paceSec);
    document.getElementById('res-speed').textContent = speedVal.toFixed(2);
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    // If unit changed, convert the distance in the input field to match unit
    const currentDist = parseFloat(distanceInput.value);
    if (!isNaN(currentDist) && currentDist > 0) {
      if (state.unit === 'km') {
        // Was mile, convert to km
        distanceInput.value = toKm(currentDist, 'mile').toFixed(4);
      } else {
        // Was km, convert to mile
        distanceInput.value = fromKm(currentDist, 'mile').toFixed(4);
      }
    }
    updateDistancePresets();
    
    // Find if a preset button was active, toggle unit value
    const activeBtn = document.querySelector('.preset-btn.active');
    if (activeBtn) {
      const type = activeBtn.dataset.dist;
      const kmDist = kmDistances[type];
      const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      distanceInput.value = val.toFixed(4);
    }
    
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 6. Pace to Finish Time
function initFinishTimeCalculator() {
  const form = document.getElementById('form-finish-time');
  const resultSection = document.getElementById('result-section');
  
  const calculate = () => {
    clearErrors();
    const paceMin = document.getElementById('pace-m').value;
    const paceSec = document.getElementById('pace-s').value;
    
    const paceSeconds = parsePaceToSeconds(paceMin, paceSec);
    if (paceSeconds <= 0) {
      showError('pace-m', '페이스를 입력해 주세요.');
      return;
    }
    
    // Distances in km
    const targets = [
      { id: 'res-5k', km: 5.0 },
      { id: 'res-10k', km: 10.0 },
      { id: 'res-half', km: 21.0975 },
      { id: 'res-full', km: 42.195 }
    ];
    
    targets.forEach(target => {
      // Calculate based on the unit of pace entered
      // paceSeconds is seconds per unit (km or mile)
      let distInActiveUnit = target.km;
      if (state.unit === 'mile') {
        distInActiveUnit = fromKm(target.km, 'mile');
      }
      
      const totalTimeSec = distInActiveUnit * paceSeconds;
      document.getElementById(target.id).textContent = formatSecondsToHMS(totalTimeSec);
    });
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 7. Split Time Calculator
function initSplitTimeCalculator() {
  const form = document.getElementById('form-split-time');
  const resultSection = document.getElementById('result-section');
  const presetBtns = document.querySelectorAll('.preset-btn');
  const distanceInput = document.getElementById('distance');
  const splitTableBody = document.querySelector('#split-table tbody');
  
  const kmDistances = {
    '5k': 5.0,
    '10k': 10.0,
    'half': 21.0975,
    'full': 42.195
  };
  
  const updateDistancePresets = () => {
    presetBtns.forEach(btn => {
      const type = btn.dataset.dist;
      const kmDist = kmDistances[type];
      const displayDist = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      btn.textContent = `${type.toUpperCase()} (${displayDist.toFixed(2)}${state.unit === 'km' ? 'k' : 'm'})`;
    });
  };
  
  updateDistancePresets();
  
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const type = btn.dataset.dist;
      const kmDist = kmDistances[type];
      const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      distanceInput.value = val.toFixed(4);
    });
  });
  
  const calculate = () => {
    clearErrors();
    const distanceVal = parseFloat(distanceInput.value);
    const h = document.getElementById('time-h').value;
    const m = document.getElementById('time-m').value;
    const s = document.getElementById('time-s').value;
    
    if (isNaN(distanceVal) || distanceVal <= 0) {
      showError('distance', '거리 값을 0보다 큰 숫자로 입력하세요.');
      return;
    }
    
    const totalSeconds = parseTimeToSeconds(h, m, s);
    if (totalSeconds <= 0) {
      showError('time-m', '목표 시간을 입력해 주세요.');
      return;
    }
    
    const paceSec = totalSeconds / distanceVal;
    document.getElementById('res-pace').textContent = formatPace(paceSec);
    
    // Clear splits table
    splitTableBody.innerHTML = '';
    
    // Build splits based on unit
    const splits = [];
    
    if (state.unit === 'km') {
      // 5km splits
      let currentKm = 5;
      while (currentKm < distanceVal) {
        splits.push({ label: `${currentKm} km`, dist: currentKm });
        currentKm += 5;
      }
      // Check if Half Marathon fits inside
      const halfKm = 21.0975;
      if (distanceVal > halfKm) {
        splits.push({ label: 'Half (21.1K)', dist: halfKm });
      }
      
      // Sort splits by distance
      splits.sort((a, b) => a.dist - b.dist);
      
      // Finish
      splits.push({ label: `Finish (${distanceVal.toFixed(2)} km)`, dist: distanceVal });
    } else {
      // Mile splits
      let currentMile = 1;
      // Define common increments: 1, 2, 3, 4, 5, 10, 15, 20, 25, Half (13.11), Finish
      const halfMile = fromKm(21.0975, 'mile');
      
      // We will output intervals: 1, 2, 3, 4, 5 miles, then every 5 miles or just every mile if short
      const step = distanceVal <= 10 ? 1 : (distanceVal <= 20 ? 2 : 5);
      
      // If it's a marathon distance or custom, we output 1, 2, 3, 4, 5, then step. Let's make it standard:
      // Let's generate intervals:
      let milePoints = [];
      if (distanceVal <= 10) {
        for (let i = 1; i < distanceVal; i++) milePoints.push(i);
      } else {
        // Output 5, 10, 15, 20, 25 etc., but also Half marathon
        let m = 5;
        while (m < distanceVal) {
          milePoints.push(m);
          m += 5;
        }
      }
      
      if (distanceVal > halfMile) {
        milePoints.push(halfMile);
      }
      
      // Filter unique, sort
      milePoints = [...new Set(milePoints)].sort((a, b) => a - b);
      
      milePoints.forEach(pt => {
        const label = pt === halfMile ? 'Half (13.11 mi)' : `${pt} mile`;
        splits.push({ label, dist: pt });
      });
      
      // Finish
      splits.push({ label: `Finish (${distanceVal.toFixed(2)} mile)`, dist: distanceVal });
    }
    
    // Sort final splits
    splits.sort((a, b) => a.dist - b.dist);
    
    // Generate HTML
    splits.forEach(split => {
      const splitTimeSec = split.dist * paceSec;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${split.label}</strong></td>
        <td>${formatSecondsToHMS(splitTimeSec)}</td>
      `;
      splitTableBody.appendChild(row);
    });
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    const currentDist = parseFloat(distanceInput.value);
    if (!isNaN(currentDist) && currentDist > 0) {
      if (state.unit === 'km') {
        distanceInput.value = toKm(currentDist, 'mile').toFixed(4);
      } else {
        distanceInput.value = fromKm(currentDist, 'mile').toFixed(4);
      }
    }
    updateDistancePresets();
    
    const activeBtn = document.querySelector('.preset-btn.active');
    if (activeBtn) {
      const type = activeBtn.dataset.dist;
      const kmDist = kmDistances[type];
      const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      distanceInput.value = val.toFixed(4);
    }
    
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}

// 8. Checkpoint Predictor
function initCheckpointPredictor() {
  const form = document.getElementById('form-checkpoint');
  const resultSection = document.getElementById('result-section');
  const totalPresetBtns = document.querySelectorAll('.preset-btn-total');
  const currentPresetBtns = document.querySelectorAll('.preset-btn-current');
  
  const totalDistanceInput = document.getElementById('total-distance');
  const currentDistanceInput = document.getElementById('current-distance');
  
  const kmDistances = {
    '5k': 5.0,
    '10k': 10.0,
    'half': 21.0975,
    'full': 42.195
  };
  
  const updatePresets = () => {
    const update = (btns) => {
      btns.forEach(btn => {
        const type = btn.dataset.dist;
        const kmDist = kmDistances[type];
        const displayDist = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
        btn.textContent = `${type.toUpperCase()} (${displayDist.toFixed(2)}${state.unit === 'km' ? 'k' : 'm'})`;
      });
    };
    update(totalPresetBtns);
    update(currentPresetBtns);
  };
  
  updatePresets();
  
  // Total Distance presets
  totalPresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      totalPresetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const type = btn.dataset.dist;
      const kmDist = kmDistances[type];
      const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      totalDistanceInput.value = val.toFixed(4);
    });
  });
  
  // Current Distance presets
  currentPresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentPresetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const type = btn.dataset.dist;
      const kmDist = kmDistances[type];
      const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
      currentDistanceInput.value = val.toFixed(4);
    });
  });
  
  const calculate = () => {
    clearErrors();
    const totalDist = parseFloat(totalDistanceInput.value);
    const currentDist = parseFloat(currentDistanceInput.value);
    const h = document.getElementById('time-h').value;
    const m = document.getElementById('time-m').value;
    const s = document.getElementById('time-s').value;
    
    if (isNaN(totalDist) || totalDist <= 0) {
      showError('total-distance', '전체 목표 거리를 0보다 큰 숫자로 입력하세요.');
      return;
    }
    
    if (isNaN(currentDist) || currentDist <= 0) {
      showError('current-distance', '현재 누적 거리를 0보다 큰 숫자로 입력하세요.');
      return;
    }
    
    if (currentDist > totalDist) {
      showError('current-distance', '현재 누적 거리는 전체 목표 거리보다 작아야 합니다.');
      return;
    }
    
    const elapsedSeconds = parseTimeToSeconds(h, m, s);
    if (elapsedSeconds <= 0) {
      showError('time-m', '현재 누적 경과 시간을 입력해 주세요.');
      return;
    }
    
    // Pace: seconds per unit
    const currentPaceSec = elapsedSeconds / currentDist;
    const currentSpeedVal = currentDist / (elapsedSeconds / 3600);
    const remainingDist = totalDist - currentDist;
    
    // Prediction
    const predictedTotalSeconds = totalDist * currentPaceSec;
    
    document.getElementById('res-pace').textContent = formatPace(currentPaceSec);
    document.getElementById('res-remain-dist').textContent = `${remainingDist.toFixed(2)} ${state.unit === 'km' ? 'km' : 'mile'}`;
    document.getElementById('res-predicted-time').textContent = formatSecondsToHMS(predictedTotalSeconds);
    document.getElementById('res-predicted-time-kr').textContent = formatSecondsToKorean(predictedTotalSeconds);
    document.getElementById('res-speed').textContent = currentSpeedVal.toFixed(2);
    
    resultSection.style.display = 'block';
  };
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });
  
  window.addEventListener('unitchange', () => {
    // Convert inputs
    const convertInputVal = (inputEl) => {
      const v = parseFloat(inputEl.value);
      if (!isNaN(v) && v > 0) {
        if (state.unit === 'km') {
          inputEl.value = toKm(v, 'mile').toFixed(4);
        } else {
          inputEl.value = fromKm(v, 'mile').toFixed(4);
        }
      }
    };
    convertInputVal(totalDistanceInput);
    convertInputVal(currentDistanceInput);
    
    updatePresets();
    
    // Reset active presets to match converted values
    const resetActive = (btns, inputEl) => {
      const activeBtn = Array.from(btns).find(b => b.classList.contains('active'));
      if (activeBtn) {
        const type = activeBtn.dataset.dist;
        const kmDist = kmDistances[type];
        const val = state.unit === 'km' ? kmDist : fromKm(kmDist, 'mile');
        inputEl.value = val.toFixed(4);
      }
    };
    resetActive(totalPresetBtns, totalDistanceInput);
    resetActive(currentPresetBtns, currentDistanceInput);
    
    if (resultSection.style.display === 'block') {
      calculate();
    }
  });
}
