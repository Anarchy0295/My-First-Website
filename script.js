// Shared interactive lightning, plus homepage-only interactive controls.
(() => {
  const body = document.body;
  const welcomeMessage = document.querySelector('#welcome-message');
  const welcomeButton = document.querySelector('#welcome-button');
  const favoriteInput = document.querySelector('#favorite-input');
  const livePreview = document.querySelector('#live-preview');
  const interestForm = document.querySelector('#interest-form');
  const interestInput = document.querySelector('#interest-input');
  const interestList = document.querySelector('#interest-list');

  // Add a homepage weather box. Open-Meteo provides location search and weather without an API key.
  if (welcomeMessage) {
    const weatherStyle = document.createElement('style');
    weatherStyle.textContent = `
      .weather-card {
        grid-column: 2;
        grid-row: 3;
        width: 100%;
        margin: 0;
      }
      .weather-form { display: grid; gap: var(--space-1); }
      .weather-form .input-row { align-items: stretch; }
      .weather-form input { flex: 1; }
      .weather-result {
        min-height: 1.75em;
        margin: var(--space-2) 0 0;
        color: var(--muted);
      }
      .weather-form button:disabled { cursor: wait; opacity: 0.7; }
      @media (max-width: 700px) {
        .weather-card { grid-column: 1; grid-row: auto; }
        .weather-form .input-row { flex-direction: column; }
      }
    `;
    document.head.appendChild(weatherStyle);

    const weatherCard = document.createElement('section');
    weatherCard.className = 'card interactive-card weather-card';
    weatherCard.setAttribute('aria-labelledby', 'weather-heading');

    const weatherHeading = document.createElement('h2');
    weatherHeading.id = 'weather-heading';
    weatherHeading.textContent = 'Weather';

    const weatherForm = document.createElement('form');
    weatherForm.className = 'weather-form';

    const cityLabel = document.createElement('label');
    cityLabel.htmlFor = 'weather-city';
    cityLabel.textContent = 'Check the current weather for a city:';

    const inputRow = document.createElement('div');
    inputRow.className = 'input-row';

    const cityInput = document.createElement('input');
    cityInput.id = 'weather-city';
    cityInput.type = 'search';
    cityInput.placeholder = 'Enter a city';
    cityInput.autocomplete = 'off';
    cityInput.required = true;

    const weatherButton = document.createElement('button');
    weatherButton.type = 'submit';
    weatherButton.textContent = 'Get weather';

    const weatherResult = document.createElement('p');
    weatherResult.className = 'weather-result';
    weatherResult.setAttribute('aria-live', 'polite');
    weatherResult.textContent = 'Enter a city to see the temperature in °C and °F.';

    inputRow.append(cityInput, weatherButton);
    weatherForm.append(cityLabel, inputRow);
    weatherCard.append(weatherHeading, weatherForm, weatherResult);
    document.querySelector('main')?.appendChild(weatherCard);

    const weatherDescriptions = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle',
      55: 'Dense drizzle', 56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      66: 'Light freezing rain', 67: 'Heavy freezing rain', 71: 'Slight snow',
      73: 'Moderate snow', 75: 'Heavy snow', 77: 'Snow grains',
      80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
      85: 'Slight snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
    };

    weatherForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const city = cityInput.value.trim();
      if (!city) return;

      weatherButton.disabled = true;
      weatherResult.textContent = 'Loading weather…';
      try {
        const geocodingUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
        geocodingUrl.search = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' });
        const locationResponse = await fetch(geocodingUrl);
        if (!locationResponse.ok) throw new Error('Could not search for that city. Try again.');
        const locationData = await locationResponse.json();
        const location = locationData.results?.[0];
        if (!location) throw new Error('City not found. Check the spelling and try again.');

        const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
        forecastUrl.search = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
          current: 'temperature_2m,weather_code',
          temperature_unit: 'celsius'
        });
        const weatherResponse = await fetch(forecastUrl);
        if (!weatherResponse.ok) throw new Error('Weather data is unavailable right now. Try again.');
        const weatherData = await weatherResponse.json();
        const current = weatherData.current;
        const celsius = current?.temperature_2m;
        if (typeof celsius !== 'number') throw new Error('Weather data is unavailable right now. Try again.');

        const fahrenheit = (celsius * 9 / 5) + 32;
        const description = weatherDescriptions[current.weather_code] || 'Current conditions';
        const place = [location.name, location.country].filter(Boolean).join(', ');
        weatherResult.textContent = `${place}: ${description} — ${Math.round(celsius)} °C / ${Math.round(fahrenheit)} °F`;
      } catch (error) {
        weatherResult.textContent = error.message || 'Unable to load weather. Please try again.';
      } finally {
        weatherButton.disabled = false;
      }
    });
  }

  const welcomeMessages = [
    'Thanks for visiting! Take a look around and explore the projects page.',
    'Fun fact: this page now uses JavaScript to respond to your clicks and typing.',
    'Gaming, cybersecurity, and learning new things are some of my favorite topics.'
  ];
  let welcomeMessageIndex = 0;

  if (welcomeButton && welcomeMessage) {
    welcomeButton.addEventListener('click', () => {
      welcomeMessage.textContent = welcomeMessages[welcomeMessageIndex];
      welcomeMessageIndex = (welcomeMessageIndex + 1) % welcomeMessages.length;
    });
  }

  if (favoriteInput && livePreview) {
    favoriteInput.addEventListener('input', () => {
      const typedText = favoriteInput.value.trim();
      livePreview.textContent = typedText || 'Your words will appear here, with a live style change.';
      livePreview.classList.toggle('has-input', typedText.length > 0);
    });
  }

  if (interestForm && interestInput && interestList) {
    interestForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const interest = interestInput.value.trim();

      if (!interest) {
        interestInput.focus();
        return;
      }

      const item = document.createElement('li');
      const label = document.createElement('span');
      const removeButton = document.createElement('button');

      label.textContent = interest;
      removeButton.type = 'button';
      removeButton.className = 'remove-interest';
      removeButton.textContent = 'Remove';
      removeButton.setAttribute('aria-label', `Remove ${interest}`);
      item.appendChild(label);
      item.appendChild(removeButton);
      interestList.appendChild(item);
      interestInput.value = '';
      interestInput.focus();
    });

    interestList.addEventListener('click', (event) => {
      if (event.target.matches('.remove-interest')) {
        event.target.closest('li').remove();
      }
    });
  }

  // Create a short, quiet thunder rumble with Web Audio after each user click.
  let thunderAudioContext;
  let thunderNoiseBuffer;
  const playThunder = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      thunderAudioContext ||= new AudioContext();
      const audio = thunderAudioContext;
      if (audio.state === 'suspended') void audio.resume();

      if (!thunderNoiseBuffer) {
        const bufferLength = Math.floor(audio.sampleRate * 1.2);
        thunderNoiseBuffer = audio.createBuffer(1, bufferLength, audio.sampleRate);
        const samples = thunderNoiseBuffer.getChannelData(0);
        for (let index = 0; index < bufferLength; index += 1) {
          samples[index] = (Math.random() * 2 - 1) * (1 - index / bufferLength);
        }
      }

      const now = audio.currentTime;
      const noise = audio.createBufferSource();
      const lowPass = audio.createBiquadFilter();
      const rumbleGain = audio.createGain();
      noise.buffer = thunderNoiseBuffer;
      lowPass.type = 'lowpass';
      lowPass.frequency.setValueAtTime(170 + Math.random() * 90, now);
      rumbleGain.gain.setValueAtTime(0.0001, now);
      rumbleGain.gain.exponentialRampToValueAtTime(0.16, now + 0.035);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      noise.connect(lowPass);
      lowPass.connect(rumbleGain);
      rumbleGain.connect(audio.destination);
      noise.start(now);
      noise.stop(now + 1.1);

      const bass = audio.createOscillator();
      const bassGain = audio.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(58, now);
      bass.frequency.exponentialRampToValueAtTime(32, now + 0.8);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      bass.connect(bassGain);
      bassGain.connect(audio.destination);
      bass.start(now);
      bass.stop(now + 0.9);
    } catch {
      // Sound is optional; unsupported or blocked audio should not affect the page.
    }
  };
  document.addEventListener('click', playThunder);

  // Add brief, branching bolts wherever the visitor clicks or taps.
  const lightningStyle = document.createElement('style');
  lightningStyle.textContent = `
    .interactive-lightning {
      position: fixed;
      z-index: 1;
      width: 150px;
      height: 240px;
      overflow: visible;
      pointer-events: none;
      transform: translate(-50%, -50%);
      animation: interactive-lightning-fade 700ms ease-out forwards;
    }
    .interactive-lightning path {
      fill: none;
      stroke: #bafaff;
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
      filter: drop-shadow(0 0 4px #20dfff) drop-shadow(0 0 11px #20dfff);
    }
    .interactive-lightning .lightning-branch {
      stroke: #ff9aef;
      stroke-width: 2;
      filter: drop-shadow(0 0 5px #ff2bd6);
    }
    @keyframes interactive-lightning-fade {
      0% { opacity: 0; }
      8%, 22% { opacity: 1; }
      35%, 48% { opacity: 0.18; }
      58% { opacity: 0.85; }
      100% { opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .interactive-lightning { animation-duration: 250ms; }
    }
  `;
  document.head.appendChild(lightningStyle);

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const makeBoltPath = (startX, endX, endY, steps) => {
    const points = [`M ${startX} 0`];
    for (let step = 1; step <= steps; step += 1) {
      const y = (endY / steps) * step;
      const x = step === steps ? endX : startX + (endX - startX) * (step / steps) + (Math.random() - 0.5) * 44;
      points.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  const createLightning = (x, y) => {
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.setAttribute('viewBox', '0 0 150 240');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('interactive-lightning');
    svg.style.left = `${x}px`;
    svg.style.top = `${y}px`;

    const mainBolt = document.createElementNS(svgNamespace, 'path');
    const startX = 52 + Math.random() * 46;
    const endX = 45 + Math.random() * 60;
    mainBolt.setAttribute('d', makeBoltPath(startX, endX, 220, 7));
    svg.appendChild(mainBolt);

    for (let branch = 0; branch < 2; branch += 1) {
      const branchPath = document.createElementNS(svgNamespace, 'path');
      const branchY = 60 + Math.random() * 120;
      const branchX = 45 + Math.random() * 60;
      const direction = branch === 0 ? -1 : 1;
      branchPath.classList.add('lightning-branch');
      branchPath.setAttribute('d', `M ${branchX} ${branchY} L ${branchX + direction * 24} ${branchY + 18} L ${branchX + direction * 38} ${branchY + 44}`);
      svg.appendChild(branchPath);
    }

    body.appendChild(svg);
    window.setTimeout(() => svg.remove(), 750);
  };

  const triggerStrike = (event) => {
    const x = event?.clientX ?? Math.random() * window.innerWidth;
    const y = event?.clientY ?? Math.random() * window.innerHeight;
    body.style.setProperty('--mouse-x', `${((x / window.innerWidth) * 100).toFixed(2)}%`);
    body.style.setProperty('--mouse-y', `${((y / window.innerHeight) * 100).toFixed(2)}%`);
    body.style.setProperty('--storm-intensity', (0.55 + Math.random() * 0.45).toFixed(2));
    body.classList.remove('storm-strike');
    void body.offsetWidth;
    body.classList.add('storm-strike');
    window.setTimeout(() => body.classList.remove('storm-strike'), 420);
    if (event) createLightning(x, y);
  };

  window.addEventListener('pointerdown', triggerStrike, { passive: true });

  // Keep the ambient storm subtle, and honor reduced-motion preferences.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const scheduleStrike = () => {
      window.setTimeout(() => {
        triggerStrike();
        if (Math.random() < 0.35) {
          window.setTimeout(() => triggerStrike(), 140 + Math.random() * 180);
        }
        scheduleStrike();
      }, 1600 + Math.random() * 3000);
    };
    scheduleStrike();
  }
})();
