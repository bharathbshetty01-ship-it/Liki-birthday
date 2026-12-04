(() => {
  const C = window.BIRTHDAY_CONTENT;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 'login', openedLetter = false, modalReturn = null;
  const screens = $$('.screen');
  const video = $('#surprise-video');
  const player = $('#video-player');
  const playButton = $('#video-play');
  const skipBack = $('#video-skip-back');
  const skipForward = $('#video-skip-forward');
  const playOverlay = $('#play-overlay');
  const progress = $('#video-progress');
  const currentTime = $('#video-current-time');
  const duration = $('#video-duration');
  const muteButton = $('#video-mute');
  const volume = $('#video-volume');
  const speed = $('#video-speed');
  const fullscreenButton = $('#video-fullscreen');
  let controlsTimer;

  // Keep the final-page copy editable from content.js, while retaining HTML fallbacks.
  $('#end-title').textContent = C.finalTexts?.title || $('#end-title').textContent;
  $('.final-title').textContent = C.finalTexts?.birthday || $('.final-title').textContent;
  $('.final-body').textContent = C.finalTexts?.body || $('.final-body').textContent;
  $('#love-you').childNodes[0].nodeValue = `${C.finalTexts?.love || 'Love You'} `;

  // This is only a playful birthday gate, never real security.
  const normalizeName = v => v.toLowerCase().replace(/\s|\u00a0/g, '').trim();
  const normalizeDate = v => v.replace(/\D/g, '');
  function burst(amount = 36) {
    if (reduced) return;
    const holder = $('#confetti');
    for (let i = 0; i < amount; i++) {
      const bit = document.createElement('i'); bit.className = 'confetti-bit';
      bit.style.left = `${45 + Math.random() * 10}%`; bit.style.top = `${35 + Math.random() * 15}%`;
      bit.style.background = ['#f48fb1','#f6c667','#e1c9f5','#d81b60','#ffd6c9'][i % 5];
      bit.style.setProperty('--x', `${(Math.random() - .5) * innerWidth}px`); bit.style.setProperty('--y', `${100 + Math.random() * innerHeight * .55}px`);
      holder.append(bit); setTimeout(() => bit.remove(), 1900);
    }
  }
  function showScreen(id) {
    if (id !== 'login' && sessionStorage.getItem('birthday-auth') !== 'true') { id = 'login'; }
    if (current === 'page2' && id !== 'page2') video.pause();
    screens.forEach(s => s.classList.toggle('active', s.id === id)); current = id; window.scrollTo(0, 0);
    if (id === 'page1') setTimeout(() => burst(), 300);
    if (id === 'page2') startVideo();
    if (id === 'page4') setTimeout(() => burst(70), 950);
  }
  $('#login-form').addEventListener('submit', e => {
    e.preventDefault(); const card = $('.login-card'), error = $('#login-error');
    const ok = C.loginNames.includes(normalizeName($('#name').value)) && C.loginDates.includes(normalizeDate($('#date').value));
    if (!ok) { error.textContent = "Hmm, that doesn't look right. Try again, love 💕"; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); return; }
    error.textContent = ''; sessionStorage.setItem('birthday-auth', 'true'); burst(45); setTimeout(() => showScreen('page1'), reduced ? 0 : 450);
  });

  const envelope = $('#envelope');
  new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { envelope.classList.remove('pop'); void envelope.offsetWidth; envelope.classList.add('pop'); } }), { threshold: .45 }).observe(envelope);
  envelope.addEventListener('click', () => { envelope.classList.add('open'); openLetter(); });
  envelope.addEventListener('pointerenter', () => envelope.classList.add('pop'));
  $('#surprise-btn').addEventListener('click', () => showScreen('page2'));

  const modal = $('#modal'), modalContent = $('#modal-content');
  function openModal(html) { modalReturn = window.scrollY; modalContent.innerHTML = html; modal.classList.add('show'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open'); $('.modal-close').focus(); }
  function closeModal() { if (!modal.classList.contains('show')) return; modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); modalContent.innerHTML = ''; window.scrollTo(0, modalReturn || 0); if (current === 'page1' && !openedLetter) { openedLetter = true; const button = $('#surprise-btn'); button.classList.remove('hidden'); setTimeout(() => button.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }), 120); } }
  function openLetter() { openModal(`<article class="letter-sheet">${escapeHtml(C.letterText)}</article>`); }
  function escapeHtml(text) { const d = document.createElement('div'); d.textContent = text; return d.innerHTML; }
  $('.modal-close').addEventListener('click', closeModal); $('.modal-backdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  video.src = C.videoSrc;
  let fallbackShown = false;
  const formatTime = seconds => {
    if (!Number.isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };
  function showControls() {
    player.classList.remove('controls-hidden');
    clearTimeout(controlsTimer);
    controlsTimer = setTimeout(() => {
      if (!video.paused && !video.ended) player.classList.add('controls-hidden');
    }, 3000);
  }
  function updatePlayState() {
    const playing = !video.paused && !video.ended;
    playButton.textContent = playing ? '❚❚' : '▶';
    playButton.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    player.classList.toggle('playing', playing);
  }
  function updateProgress() {
    const percent = video.duration ? (video.currentTime / video.duration) * 100 : 0;
    progress.value = percent;
    progress.style.setProperty('--progress', `${percent}%`);
    currentTime.textContent = formatTime(video.currentTime);
    duration.textContent = formatTime(video.duration);
  }
  function updateVolume() {
    const muted = video.muted || video.volume === 0;
    muteButton.textContent = muted ? '🔇' : '🔊';
    muteButton.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    volume.value = muted ? 0 : video.volume;
  }
  function revealVideoNext() { $('#video-next').classList.remove('hidden'); setTimeout(() => $('#video-next').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'end' }), 100); }
  function hideFallback() { fallbackShown = false; video.style.display = ''; $('#video-fallback').hidden = true; }
  function showFallback() { if (video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) { hideFallback(); return; } if (fallbackShown) return; fallbackShown = true; video.style.display = 'none'; $('#video-fallback').hidden = false; $('#play-overlay').hidden = true; }
  function startVideo() { if (fallbackShown) return; const play = video.play(); if (play) play.catch(() => { playOverlay.hidden = false; }); }
  ['pointermove', 'pointerdown', 'touchstart', 'keydown'].forEach(eventName => player.addEventListener(eventName, showControls, { passive: eventName !== 'keydown' }));
  showControls();
  video.addEventListener('error', showFallback); video.addEventListener('loadedmetadata', () => { hideFallback(); updateProgress(); }); video.addEventListener('canplay', hideFallback); video.addEventListener('timeupdate', updateProgress); video.addEventListener('play', () => { updatePlayState(); showControls(); }); video.addEventListener('pause', () => { updatePlayState(); showControls(); }); video.addEventListener('volumechange', updateVolume); video.addEventListener('ended', () => { updatePlayState(); showControls(); revealVideoNext(); });
  playButton.addEventListener('click', () => { if (video.paused) video.play().catch(() => { playOverlay.hidden = false; }); else video.pause(); });
  skipBack.addEventListener('click', () => { video.currentTime = Math.max(0, video.currentTime - 10); });
  skipForward.addEventListener('click', () => { video.currentTime = Math.min(video.duration || video.currentTime + 10, video.currentTime + 10); });
  playOverlay.addEventListener('click', () => { video.play().then(() => { playOverlay.hidden = true; }).catch(showFallback); });
  progress.addEventListener('input', () => { if (video.duration) video.currentTime = (progress.value / 100) * video.duration; });
  muteButton.addEventListener('click', () => { video.muted = !video.muted; if (!video.muted && video.volume === 0) video.volume = 0.8; updateVolume(); });
  volume.addEventListener('input', () => { video.volume = Number(volume.value); video.muted = video.volume === 0; });
  speed.addEventListener('change', () => { video.playbackRate = Number(speed.value); });
  fullscreenButton.addEventListener('click', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    } else if (player.requestFullscreen) {
      player.requestFullscreen();
    } else if (player.webkitRequestFullscreen) {
      player.webkitRequestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  });
  $('#fallback-continue').addEventListener('click', revealVideoNext);
  $('#unmute-btn').addEventListener('click', () => { video.muted = false; video.play(); $('#unmute-btn').hidden = true; });
  $('#to-gallery').addEventListener('click', () => showScreen('page3'));

  const gallery = $('#polaroid-gallery');
  C.polaroids.forEach((p, i) => {
    const figure = document.createElement('figure'); figure.className = 'polaroid'; figure.style.setProperty('--rotation', `${[-5,3,-2,6,-4,2][i % 6]}deg`);
    figure.innerHTML = `<img loading="lazy" src="${p.image}" alt="${escapeHtml(p.caption)}"><figcaption>${escapeHtml(p.caption)}</figcaption>`;
    const image = $('img', figure); image.addEventListener('error', () => { image.src = `assets/images/photo${(i % 6) + 1}.svg`; });
    figure.addEventListener('click', () => {
      openModal(`<img class="lightbox-photo" src="${p.image}" alt="${escapeHtml(p.caption)}"><p class="lightbox-message">${escapeHtml(p.message)}</p>`);
      const fullImage = $('.lightbox-photo');
      fullImage.addEventListener('error', () => { fullImage.src = `assets/images/photo${(i % 6) + 1}.svg`; }, { once: true });
    }); gallery.append(figure);
  });
  const cardObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); cardObserver.unobserve(entry.target); } }), { threshold: .1 }); $$('.polaroid').forEach(card => cardObserver.observe(card));
  $('#love-btn').addEventListener('click', () => { burst(65); setTimeout(() => showScreen('page4'), reduced ? 0 : 450); });
  $('#love-you').addEventListener('click', () => burst(65));
  $('#rewind-btn').addEventListener('click', () => {
    sessionStorage.removeItem('birthday-auth');
    $('#login-form').reset();
    envelope.classList.remove('open');
    openedLetter = false;
    $('#surprise-btn').classList.add('hidden');
    showScreen('login');
  });
  showScreen('login');
})();
