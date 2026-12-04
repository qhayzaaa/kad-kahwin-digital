(() => {
  'use strict';

  const C = window.WEDDING;
  const TZ = 'Asia/Kuala_Lumpur';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const intro = $('#intro');
  const introOpen = $('#introOpen');
  let introPending = Boolean(intro && introOpen);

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
    time: fmt({ hour: 'numeric', minute: '2-digit', hour12: true }, start, 'ms-MY')
      .replace(/PG/gi, 'pagi').replace(/PTG/gi, 'petang').replace(/MLM/gi, 'malam').replace(/TGH/gi, 'tengah hari'),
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
        $('#familyInvitationTitle').focus({ preventScroll: true });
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
  $$('.reveal').forEach(el => io.observe(el));
  const sceneryObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (introPending) return;
      e.target.classList.toggle('in-view', e.isIntersecting);
      const readyToRead = e.target.id !== 'thanks' || reducedMotion.matches ||
        e.intersectionRatio == null || e.intersectionRatio >= .45;
      if (e.isIntersecting && readyToRead) e.target.classList.add('text-entered');
    });
  }, { threshold: [0.08, 0.45] });
  $$('.page').forEach(page => sceneryObserver.observe(page));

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
    if (C.supabaseUrl && C.supabaseAnonKey && window.supabase) {
      const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
      const check = ({ data, error }) => { if (error) throw error; return data; };
      return {
        addRsvp: row => sb.from('rsvp').insert(row).then(check),
        addWish: row => sb.from('ucapan').insert(row).then(check),
        listWishes: () => sb.from('ucapan')
          .select('nama, mesej, created_at')
          .order('created_at', { ascending: false })
          .limit(100)
          .then(check),
      };
    }

    console.info('Mod demo: RSVP & ucapan disimpan dalam browser ini sahaja. Isi supabaseUrl & supabaseAnonKey dalam js/config.js.');
    const read = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
    const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storan disekat */ } };
    const add = (k, row) => write(k, [{ ...row, created_at: new Date().toISOString() }, ...read(k)]);
    return {
      addRsvp: async row => add('demo_rsvp', row),
      addWish: async row => add('demo_ucapan', row),
      listWishes: async () => read('demo_ucapan'),
    };
  })();

  const say = (el, msg, isErr = false) => {
    el.textContent = msg;
    el.classList.toggle('err', isErr);
  };

  /* ---------- Borang RSVP ---------- */
  const rsvpForm = $('#rsvpForm');
  const paxField = $('#paxField');
  const togglePax = () => { paxField.hidden = rsvpForm.hadir.value !== '1'; };
  rsvpForm.addEventListener('change', togglePax);

  rsvpForm.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('.form-msg', rsvpForm);
    const btn = $('button', rsvpForm);
    const data = new FormData(rsvpForm);
    const nama = data.get('nama').trim();
    if (!nama) return say(msg, 'Sila isi nama anda.', true);

    const hadir = data.get('hadir') === '1';
    const row = {
      nama,
      telefon: data.get('telefon').trim() || null,
      hadir,
      bilangan: hadir ? Number(data.get('bilangan')) : 0,
    };

    btn.disabled = true;
    say(msg, 'Menghantar…');
    queueFit();
    try {
      await store.addRsvp(row);
      rsvpForm.reset();
      togglePax();
      say(msg, hadir ? 'Terima kasih! Kami nantikan kehadiran anda.' : 'Terima kasih atas makluman anda.');
    } catch (err) {
      console.error(err);
      say(msg, 'Maaf, gagal dihantar. Sila cuba lagi.', true);
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Ucapan ---------- */
  const wishList = $('#wishList');
  const renderWish = ({ nama, mesej, created_at }) => {
    const li = document.createElement('li');
    li.className = 'wish';
    const p = document.createElement('p');
    p.textContent = mesej;
    const footer = document.createElement('footer');
    const time = document.createElement('time');
    time.dateTime = created_at;
    time.textContent = new Date(created_at).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' });
    footer.append(`— ${nama} · `, time);
    li.append(p, footer);
    return li;
  };
  const loadWishes = async () => {
    try {
      const rows = await store.listWishes();
      wishList.replaceChildren(...rows.map(renderWish));
      queueFit();
      $('#wishEmpty').hidden = rows.length > 0;
    } catch (err) {
      console.error(err);
    }
  };
  loadWishes();

  const wishForm = $('#wishForm');
  wishForm.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('.form-msg', wishForm);
    const btn = $('button', wishForm);
    const data = new FormData(wishForm);
    const nama = data.get('nama').trim();
    const mesej = data.get('mesej').trim();
    if (!nama || !mesej) return say(msg, 'Sila isi nama dan ucapan.', true);

    btn.disabled = true;
    say(msg, 'Menghantar…');
    try {
      await store.addWish({ nama, mesej });
      wishForm.reset();
      say(msg, 'Terima kasih atas doa dan ucapan anda.');
      await loadWishes();
    } catch (err) {
      console.error(err);
      say(msg, 'Maaf, gagal dihantar. Sila cuba lagi.', true);
    } finally {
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
})();
