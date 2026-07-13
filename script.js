// ============================================================
// FRONTEFIN BEATZ — interactividad de la interfaz
// Nota: no hay archivos de audio reales conectados todavía.
// Busca los comentarios "TODO" para saber qué conectar.
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Menú lateral en móvil ---------- */
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const hamburgerBtn = document.getElementById('hamburgerBtn');

  function openSidebar(){
    sidebar.classList.add('is-open');
    overlay.classList.add('is-visible');
  }
  function closeSidebar(){
    sidebar.classList.remove('is-open');
    overlay.classList.remove('is-visible');
  }
  hamburgerBtn?.addEventListener('click', openSidebar);
  overlay?.addEventListener('click', closeSidebar);

  /* ---------- Botón Follow ---------- */
  const followBtn = document.getElementById('followBtn');
  const followLabel = document.getElementById('followLabel');
  const followIcon = document.getElementById('followIcon');
  let isFollowing = false;

  followBtn?.addEventListener('click', () => {
    isFollowing = !isFollowing;
    followBtn.classList.toggle('is-following', isFollowing);
    followLabel.textContent = isFollowing ? 'Following' : 'Follow';
    followIcon.innerHTML = isFollowing
      ? '<polyline points="20 6 9 17 4 12"></polyline>'
      : '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>';
  });

  /* ---------- Botón Message ---------- */
  // TODO: cambia esto por tu número real de WhatsApp, ej:
  // window.open('https://wa.me/58XXXXXXXXXX', '_blank')
  document.getElementById('messageBtn')?.addEventListener('click', () => {
    showToast('💬 Conecta aquí tu WhatsApp o formulario de contacto');
  });

  /* ---------- Favoritos (corazones) ---------- */
  function toggleHeart(btn){
    btn.classList.toggle('fav-btn--active');
  }
  document.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleHeart(btn);
    });
  });
  document.getElementById('playerFavBtn')?.addEventListener('click', () => {
    const svg = document.querySelector('#playerFavBtn svg');
    const active = svg.style.fill === 'var(--favorite-red)' || svg.getAttribute('data-active') === 'true';
    svg.style.fill = active ? 'none' : 'var(--favorite-red)';
    svg.style.stroke = active ? 'currentColor' : 'var(--favorite-red)';
    svg.setAttribute('data-active', active ? 'false' : 'true');
  });

  /* ---------- Reproductor ---------- */
  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const playerTitle = document.getElementById('playerTitle');
  const playerSub = document.getElementById('playerSub');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const timeCurrent = document.getElementById('timeCurrent');
  const timeTotal = document.getElementById('timeTotal');
  const allOverlays = document.querySelectorAll('.play-overlay');

  let isPlaying = false;
  let progressPct = 0;
  let progressTimer = null;
  const TRACK_LENGTH_SEC = 150; // 2:30 — solo para simular el avance visual

  function formatTime(totalSeconds){
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function setPlayIcon(playing){
    playIcon.innerHTML = playing
      ? '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
      : '<polygon points="7,4 20,12 7,20"></polygon>';
  }

  function play(){
    isPlaying = true;
    setPlayIcon(true);
    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      progressPct += 100 / TRACK_LENGTH_SEC;
      if (progressPct >= 100){ progressPct = 0; }
      updateProgressUI();
    }, 1000);
  }

  function pause(){
    isPlaying = false;
    setPlayIcon(false);
    clearInterval(progressTimer);
  }

  function updateProgressUI(){
    progressFill.style.width = progressPct + '%';
    timeCurrent.textContent = formatTime((progressPct / 100) * TRACK_LENGTH_SEC);
  }

  playBtn?.addEventListener('click', () => {
    isPlaying ? pause() : play();
    syncCardOverlays();
  });

  function syncCardOverlays(activeOverlay){
    allOverlays.forEach(ov => ov.classList.remove('is-playing'));
    if (isPlaying && activeOverlay) activeOverlay.classList.add('is-playing');
  }

  // Cualquier tarjeta puede convertirse en la pista actual del reproductor
  document.querySelectorAll('.track-card').forEach(card => {
    const overlay = card.querySelector('.play-overlay');
    const cover = card.querySelector('.card-cover');

    function activateThisTrack(){
      playerTitle.textContent = card.dataset.title;
      playerSub.textContent = card.dataset.sub;
      progressPct = 0;
      updateProgressUI();
      timeTotal.textContent = '2:30';
      play();
      syncCardOverlays(overlay);
    }

    overlay?.addEventListener('click', (e) => {
      e.stopPropagation();
      activateThisTrack();
    });
    cover?.addEventListener('click', activateThisTrack);
  });

  // Scrubbing manual de la barra de progreso
  progressTrack?.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    progressPct = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    updateProgressUI();
  });

  /* ---------- Loop toggle (solo visual) ---------- */
  document.getElementById('loopBtn')?.addEventListener('click', function(){
    this.classList.toggle('is-active');
  });

  /* ---------- Carrusel de tarjetas ---------- */
  document.querySelectorAll('.carousel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const grid = document.getElementById(btn.dataset.target);
      const dir = parseInt(btn.dataset.dir, 10);
      const cardWidth = grid.querySelector('.track-card')?.offsetWidth || 220;
      grid.scrollBy({ left: dir * (cardWidth + 22), behavior: 'smooth' });
    });
  });

  /* ---------- Botones de precio → aquí va tu pasarela de pago ---------- */
  // TODO: conecta Stripe/PayPal/WhatsApp en este listener.
  document.querySelectorAll('.btn-price').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast(`🛒 Aquí se conecta tu pasarela de pago o link de licencia ($${btn.dataset.price})`);
    });
  });

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(message){
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

});
