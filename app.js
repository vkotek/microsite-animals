// ============================================================================
// BEZ OBALU — Interaktivní logika české mobilní osvětové stránky
// Bez externích závislostí, progresivní fallbacky dle Modern Web Guidance
// ============================================================================

const csNum = new Intl.NumberFormat('cs-CZ');

function pluralCs(n, one, few, many) {
  const abs = Math.abs(Math.round(n));
  if (abs === 1) return one;
  if (abs >= 2 && abs <= 4) return few;
  return many;
}

// ----------------------------------------------------------------------------
// 1. Živé počítadlo porážek (FAO ~86,3 mld./rok; ČSÚ ~126,66 mil./rok)
//    Pozastavuje se při skrytí panelu pro úsporu baterie mobilu
// ----------------------------------------------------------------------------
(() => {
  const timerEl = document.getElementById('session-timer');
  const globalEl = document.getElementById('live-global');
  const czEl = document.getElementById('live-cz');
  if (!timerEl || !globalEl || !czEl) return;

  const GLOBAL_PER_SEC = 86_300_000_000 / 31_536_000; // ~2 736,5 / s
  const CZ_PER_SEC = 126_660_000 / 31_536_000; // ~4,016 / s

  let elapsedMs = 0;
  let lastTick = performance.now();
  let intervalId = null;

  function render() {
    const secs = elapsedMs / 1000;
    const mins = Math.floor(secs / 60);
    const remSecs = Math.floor(secs % 60);
    timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
    globalEl.textContent = csNum.format(Math.floor(secs * GLOBAL_PER_SEC));
    czEl.textContent = csNum.format(Math.floor(secs * CZ_PER_SEC));
  }

  function start() {
    if (intervalId !== null) return;
    lastTick = performance.now();
    intervalId = window.setInterval(() => {
      const now = performance.now();
      elapsedMs += now - lastTick;
      lastTick = now;
      render();
    }, 250);
  }

  function stop() {
    if (intervalId === null) return;
    window.clearInterval(intervalId);
    intervalId = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  render();
  start();
})();

// ----------------------------------------------------------------------------
// 2. Osobní kalkulačka dopadu (zvířata, voda, CO2e, zemědělská půda)
//    Konzervativní koeficienty vycházející z Poore & Nemecek (Science 2018),
//    Water Footprint Network a struktury české spotřeby masa (ČSÚ 2024).
// ----------------------------------------------------------------------------
(() => {
  const meatRange = document.getElementById('meat-range');
  const dairyRange = document.getElementById('dairy-range');
  const meatOut = document.getElementById('meat-output');
  const dairyOut = document.getElementById('dairy-output');
  const resAnimals = document.getElementById('res-animals');
  const resWater = document.getElementById('res-water');
  const resWaterNote = document.getElementById('res-water-note');
  const resCo2 = document.getElementById('res-co2');
  const resCo2Note = document.getElementById('res-co2-note');
  const resLand = document.getElementById('res-land');
  const resLandNote = document.getElementById('res-land-note');
  if (!meatRange || !dairyRange) return;

  const presetBtns = document.querySelectorAll('.mini-pill[data-meat]');
  const horizonBtns = document.querySelectorAll('.horizon-btn[data-years]');
  let years = 1;

  // Průměrné ušetřené hodnoty na 1 porci oproti rostlinné alternativě:
  // Maso (mix dle ČR: ~51 % vepřové, ~36 % drůbež, ~11 % hovězí + ryby, ~150 g porce)
  const MEAT_ANIMALS_PER_SERVING = 0.064; // ~33 suchozemských + vodních zvířat při 10 porcích/týden za rok
  const DAIRY_ANIMALS_PER_SERVING = 0.004; // podíl nosnic, kohoutků, dojnic a telat

  const MEAT_WATER_L = 620;   // L čisté úspory vody / porci
  const DAIRY_WATER_L = 120;  // L čisté úspory vody / porci

  const MEAT_CO2_KG = 1.85;   // kg CO2e úspory / porci
  const DAIRY_CO2_KG = 0.35;  // kg CO2e úspory / porci

  const MEAT_LAND_M2 = 3.9;   // m2 zemědělské půdy / porci (roční ekvivalent)
  const DAIRY_LAND_M2 = 0.8;  // m2 zemědělské půdy / porci

  function formatWater(liters) {
    if (liters >= 1_000_000) {
      return `${(liters / 1_000_000).toFixed(2).replace('.', ',')} mil. L`;
    }
    return `${csNum.format(Math.round(liters))} L`;
  }

  function formatCo2(kg) {
    if (kg >= 1000) {
      return `${(kg / 1000).toFixed(2).replace('.', ',')} t`;
    }
    return `${csNum.format(Math.round(kg))} kg`;
  }

  function formatLand(m2) {
    if (m2 >= 10_000) {
      return `${(m2 / 10_000).toFixed(2).replace('.', ',')} ha`;
    }
    return `${csNum.format(Math.round(m2))} m²`;
  }

  function update() {
    const meatPerWeek = Number(meatRange.value);
    const dairyPerWeek = Number(dairyRange.value);

    meatOut.textContent = `${meatPerWeek} ${pluralCs(meatPerWeek, 'porce', 'porce', 'porcí')}`;
    dairyOut.textContent = `${dairyPerWeek} ${pluralCs(dairyPerWeek, 'porce', 'porce', 'porcí')}`;

    const totalWeeks = 52 * years;
    const totalMeat = meatPerWeek * totalWeeks;
    const totalDairy = dairyPerWeek * totalWeeks;

    const animalsSaved = Math.max(1, Math.round(totalMeat * MEAT_ANIMALS_PER_SERVING + totalDairy * DAIRY_ANIMALS_PER_SERVING));
    const waterSaved = totalMeat * MEAT_WATER_L + totalDairy * DAIRY_WATER_L;
    const co2Saved = totalMeat * MEAT_CO2_KG + totalDairy * DAIRY_CO2_KG;
    const landSaved = totalMeat * MEAT_LAND_M2 + totalDairy * DAIRY_LAND_M2;

    const baths = Math.round(waterSaved / 150);
    const carKm = Math.round(co2Saved / 0.17); // ~170 g CO2 / km průměrné osobní auto
    const courts = Math.max(1, Math.round(landSaved / 260)); // 1 tenisový kurt ≈ 260 m²

    resAnimals.textContent = `~${csNum.format(animalsSaved)} ${pluralCs(animalsSaved, 'zvíře', 'zvířata', 'zvířat')}`;
    resWater.textContent = formatWater(waterSaved);
    resWaterNote.textContent = `Zhruba ${csNum.format(baths)} plných van vody`;

    resCo2.textContent = formatCo2(co2Saved);
    resCo2Note.textContent = `Jako ujet ${csNum.format(carKm)} km osobním autem`;

    resLand.textContent = formatLand(landSaved);
    resLandNote.textContent = `Plocha asi ${csNum.format(courts)} ${pluralCs(courts, 'tenisového kurtu', 'tenisových kurtů', 'tenisových kurtů')}`;

    presetBtns.forEach((btn) => {
      const active = Number(btn.dataset.meat) === meatPerWeek && Number(btn.dataset.dairy) === dairyPerWeek;
      btn.classList.toggle('is-active', active);
    });
  }

  meatRange.addEventListener('input', update);
  dairyRange.addEventListener('input', update);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      meatRange.value = btn.dataset.meat;
      dairyRange.value = btn.dataset.dairy;
      update();
    });
  });

  horizonBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      years = Number(btn.dataset.years);
      horizonBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      update();
    });
  });

  update();
})();

// ----------------------------------------------------------------------------
// 3. Akordeon „Rozbalit / Sbalit vše“ & Invoker Commands fallback
// ----------------------------------------------------------------------------
(() => {
  function toggleAccordion(accordion, sourceBtn) {
    const expand = sourceBtn.getAttribute('aria-expanded') !== 'true';
    for (const details of accordion.querySelectorAll(':scope > details')) {
      details.open = expand;
    }
    sourceBtn.setAttribute('aria-expanded', String(expand));
  }

  document.addEventListener(
    'command',
    (event) => {
      if (event.command !== '--toggle-all') return;
      toggleAccordion(event.target, event.source);
    },
    { capture: true }
  );

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('[data-toggle-all]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.toggleAll);
        if (target) toggleAccordion(target, btn);
      });
    });

    document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dialog = document.getElementById(btn.dataset.openDialog);
        if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
          dialog.showModal();
        }
      });
    });
  }

  document.addEventListener(
    'toggle',
    (event) => {
      if (!event.target.matches('.accordion > details')) return;
      const accordion = event.target.parentElement;
      const button = accordion.querySelector('[data-toggle-all]');
      if (!button) return;
      const items = accordion.querySelectorAll(':scope > details');
      const allOpen = Array.prototype.every.call(items, (d) => d.open);
      button.setAttribute('aria-expanded', String(allOpen));
    },
    { capture: true }
  );
})();

// ----------------------------------------------------------------------------
// 4. Fallback pro <dialog closedby="any"> & reset returnValue
// ----------------------------------------------------------------------------
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) dialog.close();
    });
  }
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });
}

// ----------------------------------------------------------------------------
// 5. Aktivní položka spodní mobilní navigace
// ----------------------------------------------------------------------------
(() => {
  const navItems = document.querySelectorAll('.bottom-nav__item[data-nav]');
  const sections = ['cisla', 'kalkulacka', 'dopady', 'zmena']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (!navItems.length || !sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeId = entry.target.id;
        navItems.forEach((item) => {
          const isCurrent = item.dataset.nav === activeId;
          item.classList.toggle('is-active', isCurrent);
          if (isCurrent) item.setAttribute('aria-current', 'true');
          else item.removeAttribute('aria-current');
        });
      }
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  sections.forEach((sec) => observer.observe(sec));
})();

// ----------------------------------------------------------------------------
// 6. Nativní sdílení (Web Share API + kopírování odkazu)
// ----------------------------------------------------------------------------
(() => {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function handleShare() {
    const shareData = {
      title: 'BEZ OBALU — Co ve skutečnosti stojí za jedním jídlem',
      text: '86+ miliard zvířat ročně. 83 % zemědělské půdy pro 18 % kalorií. Podívej se na tvrdá čísla a kalkulačku dopadu:',
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Odkaz zkopírován do schránky');
        return;
      } catch {
        // pokračuj na záložní zprávu
      }
    }

    showToast('Zkopíruj URL z adresního řádku a pošli dál');
  }

  document.getElementById('share-btn')?.addEventListener('click', handleShare);
  document.getElementById('share-btn-bottom')?.addEventListener('click', handleShare);
})();

// ----------------------------------------------------------------------------
// 7. Fallbacky pro Scroll-Driven animace (jen při absenci podpory)
// ----------------------------------------------------------------------------
(() => {
  const prefersNoReducedMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  if (!CSS.supports('animation-timeline', 'scroll()') && prefersNoReducedMotion) {
    const progress = document.getElementById('scroll-progress');
    if (progress) {
      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        progress.style.transform = `scaleX(${pct})`;
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }
  }

  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)') && prefersNoReducedMotion) {
    const targets = document.querySelectorAll('.reveal');
    if (targets.length && 'IntersectionObserver' in window) {
      targets.forEach((el) => el.classList.add('js-reveal-ready'));
      const io = new IntersectionObserver(
        (entries, obs) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.08 }
      );
      targets.forEach((el) => io.observe(el));
    }
  }
})();
