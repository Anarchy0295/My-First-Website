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
      .weather-card { grid-column: 2; grid-row: 3; width: 100%; margin: 0; }
      .weather-form { display: grid; gap: var(--space-1); }
      .weather-form .input-row { align-items: stretch; }
      .weather-form input { flex: 1; }
      .weather-result { min-height: 1.75em; margin: var(--space-2) 0 0; color: var(--muted); }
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
    weatherCard.innerHTML = `
      <h2 id="weather-heading">Weather</h2>
      <form class="weather-form">
        <label for="weather-city">Check the current weather for a city:</label>
        <div class="input-row">
          <input id="weather-city" type="search" placeholder="Enter a city" autocomplete="off" required>
          <button type="submit">Get weather</button>
        </div>
      </form>
      <p class="weather-result" aria-live="polite">Enter a city to see the temperature in °C and °F.</p>
    `;
    document.querySelector('main')?.appendChild(weatherCard);

    const weatherForm = weatherCard.querySelector('.weather-form');
    const cityInput = weatherCard.querySelector('#weather-city');
    const weatherButton = weatherCard.querySelector('button');
    const weatherResult = weatherCard.querySelector('.weather-result');
    const weatherDescriptions = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle',
      55: 'Dense drizzle', 56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain', 66: 'Light freezing rain',
      67: 'Heavy freezing rain', 71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
      77: 'Snow grains', 80: 'Slight rain showers', 81: 'Moderate rain showers',
      82: 'Violent rain showers', 85: 'Slight snow showers', 86: 'Heavy snow showers',
      95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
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
        const location = (await locationResponse.json()).results?.[0];
        if (!location) throw new Error('City not found. Check the spelling and try again.');

        const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
        forecastUrl.search = new URLSearchParams({
          latitude: String(location.latitude), longitude: String(location.longitude),
          current: 'temperature_2m,weather_code', temperature_unit: 'celsius'
        });
        const weatherResponse = await fetch(forecastUrl);
        if (!weatherResponse.ok) throw new Error('Weather data is unavailable right now. Try again.');
        const current = (await weatherResponse.json()).current;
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
      if (!interest) { interestInput.focus(); return; }
      const item = document.createElement('li');
      const label = document.createElement('span');
      const removeButton = document.createElement('button');
      label.textContent = interest;
      removeButton.type = 'button';
      removeButton.className = 'remove-interest';
      removeButton.textContent = 'Remove';
      removeButton.setAttribute('aria-label', `Remove ${interest}`);
      item.append(label, removeButton);
      interestList.appendChild(item);
      interestInput.value = '';
      interestInput.focus();
    });
    interestList.addEventListener('click', (event) => {
      if (event.target.matches('.remove-interest')) event.target.closest('li').remove();
    });
  }

  // Build a more natural thunder sound from a sharp crack, rolling filtered noise,
  // and several delayed low-frequency rumbles.
  let thunderAudioContext;
  let thunderNoiseBuffer;
  const playThunder = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      thunderAudioContext ||= new AudioContext();
      const audio = thunderAudioContext;
      if (audio.state === 'suspended') void audio.resume();

      const now = audio.currentTime;
      const master = audio.createGain();
      const compressor = audio.createDynamicsCompressor();
      master.gain.value = 0.42;
      compressor.threshold.value = -24;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.8;
      master.connect(compressor);
      compressor.connect(audio.destination);

      if (!thunderNoiseBuffer) {
        const duration = 2.8;
        const length = Math.floor(audio.sampleRate * duration);
        thunderNoiseBuffer = audio.createBuffer(1, length, audio.sampleRate);
        const samples = thunderNoiseBuffer.getChannelData(0);
        for (let index = 0; index < length; index += 1) {
          const time = index / audio.sampleRate;
          const fade = Math.exp(-time * 0.72);
          samples[index] = (Math.random() * 2 - 1) * fade;
        }
      }

      // Bright initial crack, like nearby lightning.
      const crack = audio.createBufferSource();
      const crackFilter = audio.createBiquadFilter();
      const crackGain = audio.createGain();
      crack.buffer = thunderNoiseBuffer;
      crackFilter.type = 'bandpass';
      crackFilter.frequency.setValueAtTime(1900 + Math.random() * 700, now);
      crackFilter.Q.value = 0.55;
      crackGain.gain.setValueAtTime(0.0001, now);
      crackGain.gain.exponentialRampToValueAtTime(0.48, now + 0.008);
      crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      crack.connect(crackFilter).connect(crackGain).connect(master);
      crack.start(now);
      crack.stop(now + 0.3);

      // Long, low rolling body of thunder.
      const rumble = audio.createBufferSource();
      const rumbleFilter = audio.createBiquadFilter();
      const rumbleGain = audio.createGain();
      rumble.buffer = thunderNoiseBuffer;
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(130 + Math.random() * 70, now + 0.08);
      rumbleFilter.frequency.exponentialRampToValueAtTime(55, now + 2.3);
      rumbleGain.gain.setValueAtTime(0.0001, now + 0.08);
      rumbleGain.gain.exponentialRampToValueAtTime(0.22, now + 0.2);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.65);
      rumble.connect(rumbleFilter).connect(rumbleGain).connect(master);
      rumble.start(now + 0.08);
      rumble.stop(now + 2.75);

      // Uneven delayed booms make the decay feel less synthetic.
      [0.18, 0.46, 0.82].forEach((delay, index) => {
        const boom = audio.createOscillator();
        const boomGain = audio.createGain();
        boom.type = 'sine';
        boom.frequency.setValueAtTime(72 - index * 9, now + delay);
        boom.frequency.exponentialRampToValueAtTime(34, now + delay + 0.7);
        boomGain.gain.setValueAtTime(0.0001, now + delay);
        boomGain.gain.exponentialRampToValueAtTime(0.08 / (index + 1), now + delay + 0.04);
        boomGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.85);
        boom.connect(boomGain).connect(master);
        boom.start(now + delay);
        boom.stop(now + delay + 0.9);
      });
    } catch {
      // Sound is optional; unsupported or blocked audio should not affect the page.
    }
  };
  document.addEventListener('click', playThunder);

  // Add brief, branching bolts wherever the visitor clicks or taps.
  const lightningStyle = document.createElement('style');
  lightningStyle.textContent = `
    .interactive-lightning {
      position: fixed; z-index: 1; width: 150px; height: 240px; overflow: visible;
      pointer-events: none; transform: translate(-50%, -50%);
      animation: interactive-lightning-fade 700ms ease-out forwards;
    }
    .interactive-lightning path {
      fill: none; stroke: #bafaff; stroke-width: 3; stroke-linecap: round;
      stroke-linejoin: round; filter: drop-shadow(0 0 4px #20dfff) drop-shadow(0 0 11px #20dfff);
    }
    .interactive-lightning .lightning-branch {
      stroke: #ff9aef; stroke-width: 2; filter: drop-shadow(0 0 5px #ff2bd6);
    }
    @keyframes interactive-lightning-fade {
      0% { opacity: 0; } 8%, 22% { opacity: 1; } 35%, 48% { opacity: 0.18; }
      58% { opacity: 0.85; } 100% { opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) { .interactive-lightning { animation-duration: 250ms; } }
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

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const scheduleStrike = () => {
      window.setTimeout(() => {
        triggerStrike();
        if (Math.random() < 0.35) window.setTimeout(() => triggerStrike(), 140 + Math.random() * 180);
        scheduleStrike();
      }, 1600 + Math.random() * 3000);
    };
    scheduleStrike();
  }
})();
