// Keep the interactive features on the homepage in one external script.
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

  // Preserve the existing pointer-reactive neon storm effect.
  const updateMouse = (event) => {
    const x = ((event.clientX / window.innerWidth) * 100).toFixed(2);
    const y = ((event.clientY / window.innerHeight) * 100).toFixed(2);
    body.style.setProperty('--mouse-x', `${x}%`);
    body.style.setProperty('--mouse-y', `${y}%`);
  };

  const triggerStrike = () => {
    const intensity = (0.35 + Math.random() * 0.65).toFixed(2);
    body.style.setProperty('--storm-intensity', intensity);
    body.classList.remove('storm-strike');
    void body.offsetWidth;
    body.classList.add('storm-strike');
    setTimeout(() => body.classList.remove('storm-strike'), 260 + Math.random() * 220);
  };

  const scheduleStrike = () => {
    const delay = 1100 + Math.random() * 3500;
    setTimeout(() => {
      triggerStrike();
      scheduleStrike();
    }, delay);
  };

  window.addEventListener('pointermove', updateMouse, { passive: true });
  window.addEventListener('pointerdown', triggerStrike, { passive: true });
  scheduleStrike();
  triggerStrike();
})();
