(() => {
  'use strict';

  const C = window.WEDDING;
  const TZ = 'Asia/Kuala_Lumpur';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const intro = $('#intro');
  const introOpen = $('#introOpen');
  let introPending = Boolean(intro && introOpen);
  // Preloaded artwork is shown only after decoding, so Safari cannot paint half a frame.
  if (introPending) {
    const showIntroArtwork = source => {
      clearTimeout(artworkTimeout);
      if (source) intro.style.setProperty('--intro-art-image', `url("${source}")`);
      document.documentElement.classList.remove('intro-art-pending');
    };
    // Keep the card usable if an image request stalls; a late image still appears in full.
    const artworkTimeout = setTimeout(() => showIntroArtwork(), 8000);
    const decodeArtwork = source => new Promise((resolve, reject) => {
      const image = new Image();
      image.fetchPriority = 'high';
      image.decoding = 'async';
      image.onload = () => {
        const decoded = image.decode ? image.decode() : Promise.resolve();
        decoded.then(() => resolve(image.src), reject);
      };
      image.onerror = reject;
      image.src = source;
    });
    decodeArtwork('assets/ivory-embossed-intro.webp')
      .catch(() => decodeArtwork('assets/ivory-embossed-frame-hd.png'))
      .then(showIntroArtwork, () => showIntroArtwork());
  } else {
    document.documentElement.classList.remove('intro-art-pending');
  }
  // Compact sections may already intersect behind the intro. Observe them only
  // after opening so their original entrance animation is not skipped.
  const deferredTextReveals = [];
  const observeTextWhenOpen = (observer, target) => {
    if (introPending) deferredTextReveals.push({ observer, target });
    else observer.observe(target);
  };

  /* Bingkai bunga timbul; teks dan borang kekal sebagai kandungan sebenar. */
  $$('.page').forEach(page => {
    const scene = document.createElement('div');
    scene.className = 'floral-scene';
    scene.setAttribute('aria-hidden', 'true');
    page.prepend(scene);
  });

  /* ---------- Isi teks dari config ---------- */
  // Accept either 24-hour HH:MM or the am/pm form used in the settings.
  const normalizeTime = value => {
    const match = String(value).trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
    if (!match) throw new Error('Format masa tidak sah: ' + value);
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    if (minute > 59 || (match[3] ? hour < 1 || hour > 12 : hour > 23)) {
      throw new Error('Masa di luar julat: ' + value);
    }
    if (match[3]) hour = hour % 12 + (match[3].toLowerCase() === 'pm' ? 12 : 0);
    return String(hour).padStart(2, '0') + ':' + match[2];
  };
  const start = new Date(C.date + 'T' + normalizeTime(C.startTime) + ':00+08:00');
  const end = new Date(C.date + 'T' + normalizeTime(C.endTime) + ':00+08:00');
  // "11:00am" -> "11.00 pagi", "02:00pm" -> "2.00 petang".
  const malayTime = value => {
    const [h, m] = normalizeTime(value).split(':').map(Number);
    const period = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam';
    return `${h % 12 || 12}.${String(m).padStart(2, '0')} ${period}`;
  };
  const [yy, mm, dd] = C.date.split('-');
  const fmt = (opts, d = start, locale = C.locale) =>
    new Intl.DateTimeFormat(locale, { timeZone: TZ, ...opts }).format(d);

  const text = {
    groom: C.groom,
    groomInitial: C.groomInitial || Array.from(C.groom.trim())[0],
    brideInitial: C.brideInitial || Array.from(C.bride.trim())[0],
    bride: C.bride,
    fatherName: C.fatherName || "Nama Bapa",
    motherName: C.motherName || "Nama Ibu",
    dateDots: `${dd} • ${mm} • ${yy}`,
    coastMonth: fmt({ month: "long" }, start, "en-US"),
    coastDay: dd.replace(/^0/, ""),
    coastYear: yy,
    coverDate: fmt({ weekday: "long", day: "numeric", month: "long" }),
    dateLong: fmt({ day: 'numeric', month: 'long', year: 'numeric' }, start, 'ms-MY'),
    dayName: fmt({ weekday: 'long' }, start, 'ms-MY'),
    time: malayTime(C.startTime),
    timeEnd: `sehingga ${malayTime(C.endTime)}`,
    eventTitle: C.eventTitle,
    eventSubtitle: C.eventSubtitle,
    venueName: C.venueName,
    venueAddress: C.venueAddress,
    rsvpDeadline: fmt({ day: 'numeric', month: 'long', year: 'numeric' },
      new Date(`${C.rsvpDeadline}T00:00:00+08:00`), 'ms-MY'),
  };
  $$('[data-k]').forEach(el => {
    const v = text[el.dataset.k];
    if (v != null) el.textContent = v;
  });
  document.title = `${C.groom} & ${C.bride} · Jemputan Perkahwinan`;

  /* ---------- Pautan peta, kalendar & nombor telefon ---------- */
  const q = encodeURIComponent(C.mapsQuery || `${C.venueName}, ${C.venueAddress}`);
  $('#mapsLink').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  $('#wazeLink').href = `https://waze.com/ul?q=${q}&navigate=yes`;

  const gcal = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  $('#calLink').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE',
    text: `Majlis Perkahwinan ${C.groom} & ${C.bride}`,
    dates: `${gcal(start)}/${gcal(end)}`,
    location: `${C.venueName}, ${C.venueAddress}`,
    details: location.href.split('?')[0],
  });

  const contacts = $('#contacts');
  C.contacts.forEach(({ name, phone }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `https://wa.me/${phone.replace(/\D/g, '')}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = phone;
    li.append(a);
    if (name) {
      const small = document.createElement('small');
      small.textContent = ` (${name})`;
      li.append(small);
    }
    contacts.append(li);
  });

  /* ---------- Muzik ---------- */
  const audio = $('#bgm');
  const musicBtn = $('#musicBtn');
  const musicPrompt = $('#musicPrompt');
  let musicPending = Boolean(C.music);
  const startEvents = ['click', 'pointerup', 'touchend', 'keydown'];
  const setPlaying = playing => {
    musicBtn.classList.toggle('playing', playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
  };
  const removeStartListeners = () => {
    startEvents.forEach(type => window.removeEventListener(type, retryMusic, true));
  };
  const requestMusic = () => {
    // play() mesti dipanggil terus dalam sentuhan pengguna, sebelum sebarang await.
    return audio.play().then(() => {
      musicPending = false;
      musicPrompt.hidden = true;
      setPlaying(true);
      removeStartListeners();
    }).catch(error => {
      if (musicPending) {
        musicPrompt.hidden = false;
        musicPrompt.textContent = error.name === 'NotSupportedError'
          ? 'Lagu tidak dapat dimuatkan. Cuba semula'
          : '♫ Mainkan lagu';
      }
    });
  };
  function retryMusic(event) {
    if (!musicPending || introPending) return;
    if (event.target && event.target.closest && event.target.closest('#musicBtn, #musicPrompt')) return;
    requestMusic();
  }
  audio.addEventListener('play', () => {
    musicPending = false;
    musicPrompt.hidden = true;
    setPlaying(true);
    removeStartListeners();
  });
  audio.addEventListener('pause', () => setPlaying(false));
  musicBtn.addEventListener('click', () => {
    if (audio.paused) {
      musicPending = true;
      requestMusic();
    } else {
      musicPending = false;
      audio.pause();
    }
  });
  musicPrompt.addEventListener('click', () => {
    musicPending = true;
    requestMusic();
  });
  if (C.music) {
    audio.src = C.music;
    audio.autoplay = !introPending;
    audio.preload = 'auto';
    audio.muted = false;
    audio.volume = 1;
    // Retry once the media is ready, including slow mobile connections.
    audio.addEventListener('loadeddata', () => {
      if (!introPending && musicPending && audio.paused) requestMusic();
    });
    // A restored tab may have had its pending playback suspended.
    window.addEventListener('pageshow', event => {
      if (!introPending && event.persisted && musicPending && audio.paused) requestMusic();
    });
    audio.addEventListener('error', () => {
      if (musicPending) {
        musicPrompt.textContent = 'Lagu tidak dapat dimuatkan. Cuba semula';
        musicPrompt.hidden = false;
      }
    });
    startEvents.forEach(type => window.addEventListener(type, retryMusic, {capture: true, passive: true}));
    if (!introPending) requestMusic();
  } else {
    musicBtn.hidden = true;
    musicPrompt.hidden = true;
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (introPending) {
    introOpen.addEventListener('click', () => {
      if (introOpen.disabled) return;
      introOpen.disabled = true;
      // Start sound in the actual BUKA click so mobile playback is permitted.
      if (C.music) {
        audio.autoplay = true;
        musicPending = true;
        requestMusic();
      }
      $('#invitation').scrollIntoView({ block: 'start', behavior: 'instant' });
      document.body.classList.add('intro-opening');
      setTimeout(() => {
        introPending = false;
        intro.hidden = true;
        document.body.classList.remove('intro-pending');
        document.body.classList.remove('intro-opening');
        $('#cardContent').inert = false;
        $('#invitation').classList.add('text-entered');
        $('#invitation').classList.add('in-view');
        deferredTextReveals.splice(0).forEach(({ observer, target }) => observer.observe(target));
        $('#familyInvitationTitle').focus({ preventScroll: true });
        autoScroll?.start();
      }, reducedMotion.matches ? 0 : 1200);
    });
  }

  /* Menu muncul semasa scroll dan hilang selepas pengguna berhenti. */
  let navigationTimer;
  const showNavigation = () => {
    if (introPending || document.body.classList.contains('locked') || document.body.classList.contains('opening')) return;
    document.body.classList.add('navigation-visible');
    clearTimeout(navigationTimer);
    navigationTimer = setTimeout(() => {
      document.body.classList.remove('navigation-visible');
    }, 2200);
  };
  window.addEventListener('scroll', showNavigation, { passive: true, capture: true });
  const bottomNav = document.querySelector('.bottom-nav');
  if (bottomNav) {
    bottomNav.addEventListener('pointerdown', showNavigation);
    bottomNav.addEventListener('focusin', showNavigation);
  }

  const autoScroll = window.createWeddingAutoScroll?.({
    pages: $$('#cardContent > section.page'),
    onMove: showNavigation,
    reducedMotion,
    disabled: new URLSearchParams(location.search).has('p'),
  });

  /* Teks muncul berperingkat sekali sahaja pada lawatan pertama setiap halaman. */
  const textCandidates = $$('.page .page-content :is(h1,h2,h3,p,span,i,b,small,a,button,legend,label)');
  const textSet = new Set(textCandidates.filter(el =>
    [...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())
  ));
  const pageDelays = new Map();
  textSet.forEach(el => {
    let parent = el.parentElement;
    while (parent && !parent.classList.contains('page-content')) {
      if (textSet.has(parent)) return;
      parent = parent.parentElement;
    }
    const page = el.closest('.page');
    const index = pageDelays.get(page) || 0;
    el.classList.add('text-reveal');
    el.style.setProperty('--text-delay', (el.dataset.videoDelay ?? Math.min(index * 125, 1900)) + 'ms');
    pageDelays.set(page, index + 1);
  });
  // iOS Safari can keep a blurred layer after a filter animation; drop the animation once it ends.
  $$('#invitation :is(.video-reference-line, .video-reference-monogram)').forEach(el => {
    el.addEventListener('animationend', () => el.classList.add('text-settled'));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (reducedMotion.matches || e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: [0, 0.12], rootMargin: '0px 0px -24px 0px' });
  $$('.reveal').forEach(el => observeTextWhenOpen(io, el));
  const sceneryObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (introPending) return;
      e.target.classList.toggle('in-view', e.isIntersecting);
      const readyToRead = e.target.id !== 'thanks' || reducedMotion.matches ||
        e.intersectionRatio == null || e.intersectionRatio >= .45;
      if (e.isIntersecting && readyToRead) e.target.classList.add('text-entered');
    });
  }, { threshold: [0.08, 0.45] });
  $$('.page').forEach(page => observeTextWhenOpen(sceneryObserver, page));

  /* Muka 2-4: setiap bahagian muncul satu per satu (kabur ke jelas) seperti muka 1, selepas di-scroll. */
  const seqItems = {
    names: page => $$('.family-copy > *', page),
    details: page => {
      const card = $('.paper-card', page);
      return [...card.children].flatMap(el => el.matches('.timeline') ? [el, ...el.children] : [el]);
    },
    rsvp: page => {
      const card = $('.paper-card', page);
      return [...card.children].flatMap(el => el.matches('form') ? [...el.children] : [el])
        .filter(el => !el.matches('.form-msg'));
    },
  };
  const seqObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (introPending || !(reducedMotion.matches || e.intersectionRatio >= .45)) return;
      e.target.classList.add('seq-entered');
      seqObserver.unobserve(e.target);
    });
  }, { threshold: [0, .45] });
  Object.entries(seqItems).forEach(([id, pick]) => {
    const page = document.getElementById(id);
    if (!page || typeof page.querySelectorAll !== 'function') return;
    // Matikan kesan lama (seluruh kad / teks naik) supaya tidak bertindih dengan kesan baru.
    $$('.reveal', page).forEach(el => el.classList.remove('reveal'));
    $$('.text-reveal', page).forEach(el => el.classList.remove('text-reveal'));
    let step = 0;
    pick(page).forEach(el => {
      if (getComputedStyle(el).display === 'none' || el.hidden) return;
      // Garis tegak timeline muncul bersama butiran pertama.
      const sameAsNext = el.matches('.timeline');
      el.classList.add('seq-item');
      el.style.setProperty('--seq-delay', `${150 + step * 220}ms`);
      el.addEventListener('animationend', ev => { if (ev.target === el) el.classList.add('seq-done'); });
      if (!sameAsNext) step += 1;
    });
    page.classList.add('seq-page');
    observeTextWhenOpen(seqObserver, page);
  });

  /* ---------- Zarah bercahaya (page 2) ---------- */
  const particles = $('#names .particles');
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.style.setProperty('--x', `${Math.random() * 100}%`);
    p.style.setProperty('--s', `${3 + Math.random() * 5}px`);
    p.style.setProperty('--t', `${9 + Math.random() * 9}s`);
    p.style.setProperty('--dl', `${-Math.random() * 18}s`);
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 80}px`);
    particles.append(p);
  }

  /* Fit each content group inside the phone frame; measure after fonts load. */
  const fitPages = () => {
    $$('.page-content').forEach(content => {
      const page = content.parentElement;
      if (!page.clientHeight) return;
      content.style.zoom = '1';
      content.style.width = '100%';
      const spacing = getComputedStyle(page);
      const available = page.clientHeight - parseFloat(spacing.paddingTop) - parseFloat(spacing.paddingBottom);
      const naturalHeight = content.offsetHeight;
      if (naturalHeight > 0 && available > 0) {
        const scale = Math.min(1, available / naturalHeight);
        content.style.zoom = String(scale);

      }
    });
  };
  let fitFrame;
  const queueFit = () => {
    cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(fitPages);
  };
  window.addEventListener('resize', queueFit);
  window.addEventListener('orientationchange', queueFit);
  window.addEventListener('load', queueFit);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', queueFit);
  if (document.fonts) document.fonts.ready.then(queueFit);
  if (window.ResizeObserver) {
    const contentResize = new ResizeObserver(queueFit);
    $$('.page-content').forEach(content => contentResize.observe(content));
  }
  queueFit();

  /* ---------- Kiraan detik ---------- */
  const cd = Object.fromEntries($$('[data-cd]').map(el => [el.dataset.cd, el]));
  const tick = () => {
    let s = Math.max(0, Math.floor((start - Date.now()) / 1000));
    if (!s) {
      $('#countdown').hidden = true;
      $('#countdownDone').hidden = false;
      clearInterval(timer);
      return;
    }
    cd.d.textContent = Math.floor(s / 86400); s %= 86400;
    cd.h.textContent = Math.floor(s / 3600); s %= 3600;
    cd.m.textContent = Math.floor(s / 60);
    cd.s.textContent = s % 60;
  };
  const timer = setInterval(tick, 1000);
  tick();

  /* ---------- Simpanan data: Supabase, atau localStorage (mod demo) ---------- */
  const store = (() => {
    if (C.supabaseUrl && C.supabaseAnonKey) {
      // A configured live card must not report a local demo save as delivered.
      if (!window.supabase) {
        const unavailable = async () => { throw new Error('Sambungan Supabase belum tersedia.'); };
        return { addRsvp: unavailable, addWish: unavailable };
      }
      const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
      const check = ({ data, error }) => { if (error) throw error; return data; };
      return {
        addRsvp: row => sb.from('rsvp').insert(row).then(check),
        addWish: row => sb.from('ucapan').insert(row).then(check),
      };
    }

    console.info('Mod demo: RSVP & ucapan disimpan dalam browser ini sahaja. Isi supabaseUrl & supabaseAnonKey dalam js/config.js.');
    const read = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
    const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storan disekat */ } };
    const add = (k, row) => write(k, [{ ...row, created_at: new Date().toISOString() }, ...read(k)]);
    return {
      addRsvp: async row => add('demo_rsvp', row),
      addWish: async row => add('demo_ucapan', row),
    };
  })();

  const say = (el, msg, isErr = false) => {
    el.textContent = msg;
    el.classList.toggle('err', isErr);
  };

  /* ---------- Borang RSVP ---------- */
  /* ---------- Popup keputusan RSVP: berjaya, gagal atau ucapan tertangguh ---------- */
  const rsvpPopup = $('#rsvpPopup');
  const rsvpPopupClose = $('#rsvpPopupClose');
  const rsvpPopupRetry = $('#rsvpPopupRetry');
  const cardContent = $('#cardContent');
  let popupReturnFocus = null;
  let popupWasInert = false;
  let popupCloseTimer;
  let pendingWish = null;
  let popupRetryMode = null;
  const closeRsvpPopup = (immediate = false) => {
    if (rsvpPopup.hidden) return;
    clearTimeout(popupCloseTimer);
    rsvpPopup.classList.remove('is-open');
    const finish = () => {
      rsvpPopup.hidden = true;
      cardContent.inert = popupWasInert;
      document.body.classList.remove('rsvp-popup-open');
      popupReturnFocus?.focus({ preventScroll: true });
    };
    if (immediate || reducedMotion.matches) finish();
    else popupCloseTimer = setTimeout(finish, 350);
  };
  const openRsvpPopup = ({ nama, hadir, bilangan, wishFailed = false, status = 'success', message }) => {
    clearTimeout(popupCloseTimer);
    const state = status === 'error' ? 'error' : wishFailed ? 'partial' : 'success';
    rsvpPopup.dataset.state = state;
    popupRetryMode = state === 'error' ? 'rsvp' : state === 'partial' ? 'wish' : null;
    $('#rsvpPopupStatus').textContent = state === 'error' ? 'Penghantaran belum disahkan'
      : state === 'partial' ? 'RSVP diterima · Ucapan tertangguh' : 'RSVP diterima';
    $('#rsvpPopupTitle').textContent = state === 'error' ? 'Belum Berjaya' : 'Terima Kasih';
    $('#rsvpPopupName').textContent = nama;
    $('#rsvpPopupMsg').textContent = message || (state === 'error'
      ? 'Kami belum dapat mengesahkan penghantaran RSVP anda. Sila semak sambungan internet dan cuba sekali lagi.'
      : hadir
        ? `${bilangan > 1 ? `Kehadiran untuk ${bilangan} orang` : 'Kehadiran anda'} telah kami terima. Kami nantikan kedatangan anda pada ${text.dateLong}.`
        : 'Makluman anda telah kami terima. Doa dan ingatan anda amat kami hargai.');
    const note = $('#rsvpPopupNote');
    note.hidden = state === 'success';
    note.textContent = state === 'error' ? 'Maklumat anda masih ada dalam borang.'
      : state === 'partial' ? 'Ucapan anda belum berjaya dihantar. Cuba lagi untuk menghantar ucapan sahaja; RSVP anda sudah disimpan.' : '';
    rsvpPopupRetry.hidden = state === 'success';
    rsvpPopupRetry.disabled = false;
    rsvpPopupRetry.textContent = state === 'partial' ? 'Hantar semula ucapan' : 'Cuba lagi';
    rsvpPopupClose.textContent = state === 'success' ? 'Kembali ke kad' : 'Tutup';
    if (rsvpPopup.hidden) {
      popupReturnFocus = document.activeElement;
      popupWasInert = cardContent.inert;
    }
    cardContent.inert = true;
    document.body.classList.add('rsvp-popup-open');
    rsvpPopup.hidden = false;
    requestAnimationFrame(() => {
      if (rsvpPopup.hidden) return;
      rsvpPopup.classList.add('is-open');
      (rsvpPopupRetry.hidden ? rsvpPopupClose : rsvpPopupRetry).focus({ preventScroll: true });
    });
  };
  rsvpPopupClose.addEventListener('click', () => closeRsvpPopup());
  rsvpPopup.addEventListener('click', e => { if (e.target === rsvpPopup) closeRsvpPopup(); });
  rsvpPopup.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeRsvpPopup();
    if (e.key === 'Tab') {
      const buttons = [...rsvpPopup.querySelectorAll('button')].filter(button => !button.hidden && !button.disabled);
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (!first) { e.preventDefault(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  rsvpPopupRetry.addEventListener('click', async () => {
    if (rsvpPopupRetry.disabled) return;
    if (popupRetryMode === 'rsvp') {
      closeRsvpPopup(true);
      rsvpForm.requestSubmit();
      return;
    }
    if (popupRetryMode !== 'wish' || !pendingWish) return;
    rsvpPopupRetry.disabled = true;
    rsvpPopupRetry.textContent = 'Menghantar…';
    try {
      await store.addWish(pendingWish);
      const nama = pendingWish.nama;
      pendingWish = null;
      openRsvpPopup({ nama, message: 'Ucapan anda telah berjaya dihantar. Terima kasih atas doa dan ingatan anda.' });
      $('#rsvpPopupStatus').textContent = 'Ucapan diterima';
    } catch (err) {
      console.error(err);
      openRsvpPopup({ nama: pendingWish.nama, wishFailed: true,
        message: 'RSVP anda sudah disimpan. Ucapan masih belum dapat dihantar; sila semak sambungan internet dan cuba lagi.' });
    }
  });

  const rsvpForm = $('#rsvpForm');
  const paxField = $('#paxField');
  const paxSelect = paxField.querySelector('select');
  const rsvpPage = $('#rsvp');
  // Keep the keyboard layout steady while moving between fields and attendance.
  rsvpForm.addEventListener('focusin', event => {
    if (event.target.matches('.field input, .field textarea, .field select')) {
      rsvpPage.classList.add('is-editing');
    }
  });
  rsvpForm.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!rsvpForm.contains(document.activeElement)) {
        rsvpPage.classList.remove('is-editing');
        queueFit();
      }
    }, 0);
  });
  const togglePax = () => {
    const wasHidden = paxField.hidden;
    const attending = rsvpForm.hadir.value === '1';
    paxField.hidden = !attending;
    paxSelect.disabled = !attending;
    // Keep the first scroll reveal; skip replay only when attendance restores the field.
    if (wasHidden && attending) paxField.classList.add('seq-done');
    queueFit();
  };
  rsvpForm.addEventListener('change', togglePax);
  togglePax();

  let rsvpSubmitting = false;
  rsvpForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const msg = $('.form-msg', rsvpForm);
    const btn = $('button', rsvpForm);
    const data = new FormData(rsvpForm);
    const nama = data.get('nama').trim();
    if (!nama) return say(msg, 'Sila isi nama anda.', true);

    const hadir = data.get('hadir') === '1';
    if (hadir && Number(data.get('bilangan')) < 1) return say(msg, 'Sila pilih bilangan orang.', true);
    const ucapan = (data.get('ucapan') || '').trim();
    const row = {
      nama,
      hadir,
      bilangan: hadir ? Number(data.get('bilangan')) : 0,
    };

    rsvpSubmitting = true;
    btn.disabled = true;
    say(msg, 'Menghantar…');
    queueFit();
    try {
      await store.addRsvp(row);
      rsvpForm.reset();
      togglePax();
      say(msg, '');
      // Ucapan disimpan dalam jadual 'ucapan' (lihat di Supabase dashboard).
      let wishFailed = false;
      pendingWish = null;
      if (ucapan) {
        try {
          await store.addWish({ nama: nama.slice(0, 60), mesej: ucapan });
        } catch (wishErr) {
          console.error(wishErr);
          wishFailed = true;
          pendingWish = { nama: nama.slice(0, 60), mesej: ucapan };
        }
      }
      openRsvpPopup({ nama, hadir, bilangan: row.bilangan, wishFailed });
    } catch (err) {
      console.error(err);
      say(msg, 'Penghantaran belum dapat disahkan. Sila cuba lagi.', true);
      openRsvpPopup({ nama, status: 'error' });
    } finally {
      rsvpSubmitting = false;
      btn.disabled = false;
    }
  });

  /* ---------- Pratonton satu page: index.html?p=details ---------- */
  const only = new URLSearchParams(location.search).get('p');
  if (only && document.getElementById(only)) {
    document.body.classList.remove('locked');
    $$('.page').forEach(s => { s.hidden = s.id !== only; });
    $$('.reveal').forEach(el => el.classList.add('in'));
  }
  if (!introPending) autoScroll?.start();
})();
