(function () {
      // --- Snowfall Engine (HTML5 Canvas) ---
      const canvas = document.getElementById('snow-canvas');
      const ctx = canvas.getContext('2d');
      let width = 0;
      let height = 0;
      let flakes = [];
      let snowModeIndex = 1; // 0: Light, 1: Medium, 2: Blizzard
      const snowModes = [
        { label: 'Сніг: Легкий', count: 55, speedMul: 0.7 },
        { label: 'Сніг: Середній', count: 115, speedMul: 1.0 },
        { label: 'Сніг: Завірюха', count: 210, speedMul: 1.55 }
      ];
      let windOffset = 0;

      function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function createFlake(randomY) {
        const isCrystal = Math.random() < 0.28;
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -20,
          r: isCrystal ? 5 + Math.random() * 7 : 1.5 + Math.random() * 3.5,
          speedY: (0.6 + Math.random() * 1.4),
          drift: (Math.random() - 0.5) * 0.6,
          phase: Math.random() * Math.PI * 2,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.02,
          alpha: 0.35 + Math.random() * 0.6,
          isCrystal: isCrystal,
          goldTint: Math.random() < 0.14
        };
      }

      function syncFlakeCount() {
        const target = snowModes[snowModeIndex].count;
        while (flakes.length < target) {
          flakes.push(createFlake(true));
        }
        if (flakes.length > target) {
          flakes.length = target;
        }
      }

      function drawCrystal(x, y, radius, angle, alpha, goldTint) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.strokeStyle = goldTint
          ? 'rgba(255, 231, 160, ' + alpha + ')'
          : 'rgba(235, 245, 255, ' + alpha + ')';
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';

        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -radius);
          ctx.moveTo(0, -radius * 0.55);
          ctx.lineTo(-radius * 0.25, -radius * 0.78);
          ctx.moveTo(0, -radius * 0.55);
          ctx.lineTo(radius * 0.25, -radius * 0.78);
          ctx.stroke();
        }
        ctx.restore();
      }

      function renderSnow() {
        ctx.clearRect(0, 0, width, height);
        const speedMul = snowModes[snowModeIndex].speedMul;
        windOffset += 0.008;

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speedY * speedMul;
          f.x += Math.sin(windOffset + f.phase) * 0.65 + f.drift;
          f.angle += f.spin;

          if (f.y > height + 20) {
            f.y = -20;
            f.x = Math.random() * width;
          }
          if (f.x > width + 20) f.x = -20;
          if (f.x < -20) f.x = width + 20;

          if (f.isCrystal) {
            drawCrystal(f.x, f.y, f.r, f.angle, f.alpha, f.goldTint);
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = f.goldTint
              ? 'rgba(255, 231, 160, ' + f.alpha + ')'
              : 'rgba(240, 248, 255, ' + f.alpha + ')';
            ctx.fill();
          }
        }
        requestAnimationFrame(renderSnow);
      }

      window.addEventListener('resize', resizeCanvas);
      resizeCanvas();
      syncFlakeCount();
      renderSnow();

      // --- Gentle Web Audio Winter Chime ---
      let audioCtx = null;
      let musicPlaying = false;
      let musicTimer = null;
      const melodyNotes = [
        523.25, 659.25, 783.99, 659.25,
        587.33, 698.46, 880.00, 698.46,
        523.25, 659.25, 783.99, 1046.50,
        783.99, 659.25, 587.33, 523.25
      ];
      let noteStep = 0;

      function playChimeNote(freq) {
        if (!audioCtx) {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (!AudioContextClass) return;
          audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 1.45);
      }

      function toggleMusic(forceStart) {
        const soundBtn = document.getElementById('sound-btn');
        const soundIcon = document.getElementById('sound-icon');
        const soundLabel = document.getElementById('sound-label');

        if (forceStart === true && musicPlaying) return;
        musicPlaying = forceStart === true ? true : !musicPlaying;

        if (musicPlaying) {
          soundBtn.classList.add('active');
          soundIcon.textContent = '🎵';
          soundLabel.textContent = 'Музика: Увімк';
          playChimeNote(melodyNotes[noteStep % melodyNotes.length]);
          noteStep++;
          clearInterval(musicTimer);
          musicTimer = setInterval(function () {
            if (!musicPlaying) return;
            playChimeNote(melodyNotes[noteStep % melodyNotes.length]);
            noteStep++;
          }, 680);
        } else {
          soundBtn.classList.remove('active');
          soundIcon.textContent = '🔇';
          soundLabel.textContent = 'Музика: Вимк';
          clearInterval(musicTimer);
        }
      }

      // --- Toast Helper ---
      function showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(function () {
          toast.classList.remove('show');
        }, 2600);
      }

      // --- Sparkle Burst ---
      function fireSparkles() {
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 75,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#f5c451', '#ffe7a0', '#ffffff', '#9ad1ff']
          });
        }
      }

      // --- UI Controls ---
      const coverCard = document.getElementById('cover-card');
      const greetingCard = document.getElementById('greeting-card');
      const openBtn = document.getElementById('open-card-btn');
      const closeBtn = document.getElementById('close-card-btn');
      const snowModeBtn = document.getElementById('snow-mode-btn');
      const snowModeLabel = document.getElementById('snow-mode-label');
      const soundBtn = document.getElementById('sound-btn');
      const confettiBtn = document.getElementById('confetti-btn');

      openBtn.addEventListener('click', function () {
        coverCard.classList.add('hidden');
        greetingCard.classList.remove('hidden');
        fireSparkles();
        toggleMusic(true);
      });

      closeBtn.addEventListener('click', function () {
        greetingCard.classList.add('hidden');
        coverCard.classList.remove('hidden');
      });

      snowModeBtn.addEventListener('click', function () {
        snowModeIndex = (snowModeIndex + 1) % snowModes.length;
        snowModeLabel.textContent = snowModes[snowModeIndex].label;
        syncFlakeCount();
        showToast('Режим змінено: ' + snowModes[snowModeIndex].label);
      });

      soundBtn.addEventListener('click', function () {
        toggleMusic();
      });

      confettiBtn.addEventListener('click', function () {
        fireSparkles();
        playChimeNote(1046.5);
        showToast('Святковий салют для мами! ✨');
      });

      // --- Photo Gallery Lightbox ---
      const galleryGrid = document.getElementById('gallery-grid');
      const photoCards = Array.from(document.querySelectorAll('.photo-card'));
      const lightbox = document.getElementById('photo-lightbox');
      const lightboxImg = document.getElementById('lightbox-img');
      const lightboxCaption = document.getElementById('lightbox-caption');
      const lightboxClose = document.getElementById('lightbox-close');
      const lightboxPrev = document.getElementById('lightbox-prev');
      const lightboxNext = document.getElementById('lightbox-next');
      let currentPhotoIndex = 0;

      function openLightbox(index) {
        if (!photoCards.length) return;
        currentPhotoIndex = (index + photoCards.length) % photoCards.length;
        const card = photoCards[currentPhotoIndex];
        const img = card.querySelector('img');
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = card.getAttribute('data-caption') || '';
        lightbox.classList.remove('hidden');
      }

      function closeLightbox() {
        lightbox.classList.add('hidden');
      }

      if (galleryGrid) {
        galleryGrid.addEventListener('click', function (e) {
          const card = e.target.closest('.photo-card');
          if (!card) return;
          const idx = parseInt(card.getAttribute('data-index') || '0', 10);
          openLightbox(idx);
        });
      }

      lightboxClose.addEventListener('click', closeLightbox);
      lightboxPrev.addEventListener('click', function () {
        openLightbox(currentPhotoIndex - 1);
      });
      lightboxNext.addEventListener('click', function () {
        openLightbox(currentPhotoIndex + 1);
      });

      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) {
          closeLightbox();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (lightbox.classList.contains('hidden')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') openLightbox(currentPhotoIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(currentPhotoIndex + 1);
      });

      // --- Interactive Wish Tiles ---
      const wishesGrid = document.getElementById('wishes-grid');
      wishesGrid.addEventListener('click', function (e) {
        const tile = e.target.closest('.wish-tile');
        if (!tile) return;
        const wasOpened = tile.classList.contains('opened');
        tile.classList.toggle('opened');
        if (!wasOpened) {
          playChimeNote(783.99);
        }
      });

      // --- Signature Customization Modal ---
      const editModal = document.getElementById('edit-modal');
      const editSignBtn = document.getElementById('edit-sign-btn');
      const cancelModalBtn = document.getElementById('cancel-modal-btn');
      const saveModalBtn = document.getElementById('save-modal-btn');
      const momNameInput = document.getElementById('mom-name-input');
      const signatureInput = document.getElementById('signature-input');
      const cardHeading = document.getElementById('card-heading');
      const cardSignature = document.getElementById('card-signature');

      try {
        const savedHeading = localStorage.getItem('mykolai_heading');
        const savedSign = localStorage.getItem('mykolai_signature');
        if (savedHeading) {
          cardHeading.textContent = savedHeading;
          momNameInput.value = savedHeading;
        }
        if (savedSign) {
          cardSignature.textContent = savedSign;
          signatureInput.value = savedSign;
        }
      } catch (err) {
        // Ignore storage errors in restricted environments
      }

      editSignBtn.addEventListener('click', function () {
        editModal.classList.remove('hidden');
      });

      cancelModalBtn.addEventListener('click', function () {
        editModal.classList.add('hidden');
      });

      editModal.addEventListener('click', function (e) {
        if (e.target === editModal) {
          editModal.classList.add('hidden');
        }
      });

      saveModalBtn.addEventListener('click', function () {
        const newHeading = momNameInput.value.trim() || 'Люба матусю, з Днем Святого Миколая!';
        const newSign = signatureInput.value.trim() || "З любов'ю, твоя дитина ❤️";
        cardHeading.textContent = newHeading;
        cardSignature.textContent = newSign;
        try {
          localStorage.setItem('mykolai_heading', newHeading);
          localStorage.setItem('mykolai_signature', newSign);
        } catch (err) {
          // Ignore storage errors
        }
        editModal.classList.add('hidden');
        showToast('Підпис оновлено ✨');
      });
    })();
