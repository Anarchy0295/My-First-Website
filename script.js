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
