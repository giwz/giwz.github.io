document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  // A regra do mobile é definida no <head> do index.html (inclui o iPad nas duas posições)
  const mobileQuery = window.matchMedia(window.MOBILE_Q || '(orientation: portrait)');
  const isMobile = () => mobileQuery.matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 0. Movimento: curvas e tempos usados no site inteiro
  // =========================================================================
  const hasGsap = typeof gsap !== 'undefined' && typeof CustomEase !== 'undefined';
  const motion = hasGsap && !reducedMotion;
  const EASE = {};
  const TIME = {
    press: 0.12,    // apertar
    release: 0.28,  // soltar
    hover: 0.22,    // passar o mouse
    pill: 0.3,      // pílula das abas
    open: 0.52,     // capa que vira o projeto aberto
    close: 0.2      // saídas
  };

  if (hasGsap) {
    gsap.registerPlugin(CustomEase);
    EASE.land = CustomEase.create('land', '0.1,0.75,0.15,1');    // chega com velocidade e assenta
    EASE.heavy = CustomEase.create('heavy', '0.75,0,0.18,1');    // objeto grande mudando de lugar
    EASE.reveal = CustomEase.create('reveal', '0.22,1,0.36,1');  // resposta imediata
    EASE.leave = CustomEase.create('leave', '0.55,0,0.9,0.35');  // saída
    EASE.drop = CustomEase.create('drop', '0.34,1.3,0.64,1');    // objeto físico pousando
  }

  // =========================================================================
  // 1. Navegação: o endereço (#projetos, #projeto-x...) diz o que está aberto,
  //    então o botão Voltar e os links diretos funcionam
  // =========================================================================
  const overlay = $('#modal-overlay');
  const sections = $$('.modal-window');
  const chico = $('.item-chico video');
  const behindModal = $$('.desk-container, .help');
  const tabs = $$('.tabs [role="tab"]');
  const tabPill = $('.tab-pill');
  let openSection = null;   // janela aberta no desktop
  let opener = null;        // quem recebe o foco quando a janela fecha
  let flipFrom = null;      // capa clicada, de onde a imagem do projeto sai
  let goingBack = false;
  let firstRender = true;

  const idFromHash = () => decodeURIComponent(location.hash.slice(1));
  const sectionById = (id) => document.getElementById(`modal-${id}`);
  const projectById = (id) => (id.startsWith('projeto-') ? document.getElementById(id) : null);

  const go = (id) => {
    if (idFromHash() === id) return;
    history.pushState({ inSite: true }, '', `#${id}`);
    render();
  };

  // Volta um passo. Quem chegou direto por um link vai para o nível de cima
  const goBack = (fallback = '') => {
    if (goingBack) return;
    if (history.state?.inSite) {
      goingBack = true;
      history.back();
    } else {
      history.replaceState(null, '', fallback ? `#${fallback}` : location.pathname + location.search);
      render();
    }
  };

  window.addEventListener('popstate', () => {
    goingBack = false;
    render();
  });

  const scrollToContact = () => sectionById('contato').scrollIntoView({ behavior: motion ? 'smooth' : 'auto' });

  function render() {
    const id = idFromHash();
    const project = projectById(id);
    const sectionId = project ? project.dataset.section : id;
    const section = sectionId ? sectionById(sectionId) : null;

    if (!history.state?.lightbox) hideLightbox();
    if (isMobile()) {
      if (openSection) hideSection(false);
      if (section?.dataset.panel) selectTab(sectionId);
      if (id === 'contato' && firstRender) scrollToContact();
    } else if (section !== openSection) {
      if (openSection) hideSection(!section);
      if (section) showSection(section);
    }

    $$('.project-dialog[open]').forEach((d) => { if (d !== project) hideProject(d); });
    if (project && (!project.open || project.dataset.closing)) showProject(project);
    ventar();
    flipFrom = null;
    firstRender = false;
  }

  // Links internos (mesa, botões e cartões)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = link.getAttribute('href').slice(1);
    if (!sectionById(id) && !projectById(id)) return;
    e.preventDefault();
    if (id === 'contato' && isMobile()) {
      scrollToContact();
      return;
    }
    flipFrom = $('.project-cover img', link);
    if (link.classList.contains('interactive-item')) opener = link;
    if (link.classList.contains('case-prox')) { // troca de projeto sem empilhar: fechar leva sempre à lista
      history.replaceState(history.state, '', `#${id}`);
      render();
      return;
    }
    go(id);
  });

  // =========================================================================
  // 2. Desktop: janelas sobre a mesa
  // =========================================================================
  function showSection(section) {
    openSection = section;
    if (section.id === 'modal-ilustracoes') buildBento(); // só agora as artes começam a baixar
    sections.forEach((s) => s.classList.toggle('hidden', s !== section));
    overlay.classList.remove('hidden');
    root.classList.add('janela-aberta');
    chico.pause();
    behindModal.forEach((el) => { el.inert = true; });
    section.setAttribute('role', 'dialog');
    section.setAttribute('aria-modal', 'true');
    section.setAttribute('aria-labelledby', $('h2', section).id);
    section.scrollTop = 0;
    // O foco entra na janela: daqui o Tab só anda dentro dela
    $('.close-modal', section).focus({ preventScroll: true });
  }

  function hideSection(restoreFocus = true) {
    const id = openSection.id.replace('modal-', '');
    openSection.classList.add('hidden');
    overlay.classList.add('hidden');
    behindModal.forEach((el) => { el.inert = false; });
    root.classList.remove('janela-aberta');
    scrollBar.classList.remove('is-visible'); // a barra some junto com a janela
    if (!isMobile() && !reducedMotion) chico.play().catch(() => {});
    openSection.removeAttribute('role');
    openSection.removeAttribute('aria-modal');
    openSection = null;
    // ...e volta para o objeto da mesa que abriu a janela
    if (restoreFocus) (opener || $(`.interactive-item[href="#${id}"]`))?.focus({ preventScroll: true });
    opener = null;
  }

  $$('.close-modal').forEach((btn) => btn.addEventListener('click', () => goBack()));
  overlay.addEventListener('click', (e) => { if (e.target === overlay && openSection) goBack(); });

  // =========================================================================
  // 3. Mobile: abas e tema
  // =========================================================================
  function selectTab(id, animate = false) {
    const index = tabs.findIndex((t) => t.dataset.tab === id);
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      const panel = sectionById(tab.dataset.tab);
      panel.classList.toggle('is-tab-on', on);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
    });
    if (motion) gsap.to(tabPill, { xPercent: 100 * index, duration: animate ? TIME.pill : 0, ease: EASE.heavy, overwrite: true });
    else tabPill.style.transform = `translateX(${100 * index}%)`;
  }

  const chooseTab = (tab) => {
    selectTab(tab.dataset.tab, true);
    history.replaceState(history.state, '', `#${tab.dataset.tab}`);
    // Se a pessoa já tinha rolado, o novo conteúdo começa do começo, logo abaixo das abas
    const contentTop = overlay.getBoundingClientRect().top;
    const barBottom = $('.tabs').getBoundingClientRect().bottom;
    if (contentTop < barBottom) window.scrollBy(0, contentTop - barBottom - 20);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => chooseTab(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      chooseTab(next);
      next.focus({ preventScroll: true });
    });
  });

  const themeBtn = $('.theme-btn');
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-pressed', dark);
    $('meta[name="theme-color"]').content = dark ? '#1c1613' : '#faf4e5';
  };
  themeBtn.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    try { localStorage.setItem('tema', dark ? 'escuro' : 'claro'); } catch (_) {}
    syncTheme();
  });
  syncTheme();

  // =========================================================================
  // 4. Projeto aberto: a capa clicada se abre até tomar a tela (o que acontece
  //    lá dentro está no casos.js)
  // =========================================================================
  const casos = window.criarCasos({ motion, EASE });

  function showProject(dialog) {
    const cover = flipFrom?.parentElement.getBoundingClientRect();
    delete dialog.dataset.closing;
    if (hasGsap) {
      gsap.killTweensOf(dialog);
      gsap.set(dialog, { clearProps: 'opacity,clipPath' });
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    root.classList.add('scroll-lock');
    casos.abrir(dialog);
    if (!motion) return;
    if (cover) {
      const edges = [cover.top, innerWidth - cover.right, innerHeight - cover.bottom, cover.left]
        .map((v) => `${Math.max(v, 0)}px`).join(' ');
      gsap.fromTo(dialog, { clipPath: `inset(${edges} round 14px)` },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: TIME.open, ease: EASE.heavy, clearProps: 'clipPath' });
    } else {
      gsap.from(dialog, { opacity: 0, duration: 0.26, ease: EASE.reveal, clearProps: 'opacity' });
    }
  }

  function hideProject(dialog) {
    if (dialog.dataset.closing) return;
    const finish = () => {
      delete dialog.dataset.closing;
      casos.fechar(dialog);
      dialog.close(); // o navegador devolve o foco ao cartão
      if (hasGsap) gsap.set(dialog, { clearProps: 'opacity,clipPath' });
      if (!$('.project-dialog[open]')) root.classList.remove('scroll-lock');
      ventar();
    };
    if (!motion) {
      finish();
      return;
    }
    dialog.dataset.closing = 'true';
    gsap.to(dialog, { opacity: 0, duration: TIME.close, ease: EASE.leave, onComplete: finish });
  }

  $$('.project-dialog').forEach((dialog) => {
    const close = () => goBack(dialog.dataset.section);
    $$('.project-close, .case-voltar', dialog).forEach((btn) => btn.addEventListener('click', close));
    dialog.addEventListener('cancel', (e) => { // tecla Esc
      e.preventDefault();
      close();
    });
  });

  // =========================================================================
  // 5. Imagem em tela cheia (ilustrações)
  // =========================================================================
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxLink = $('#lightboxLink'); // só nas artes que têm projeto no Behance
  const lightboxExtras = ['#lightboxPrev', '#lightboxNext', '#lightboxCounter'].map((sel) => $(sel));
  let arts = [];
  let artIndex = 0;

  const showArt = (index, direction = 0) => {
    artIndex = (index + arts.length) % arts.length;
    const art = arts[artIndex];
    const full = art.dataset.full;
    lightboxImg.style.opacity = '0';
    // No celular a versão média (1400) é de sobra; telas grandes usam a de 2560
    lightboxImg.src = full ? (isMobile() ? full.replace('-2560', '-1400') : full) : (art.currentSrc || art.src);
    lightboxImg.alt = art.alt;
    lightboxLink.hidden = !art.dataset.behance;
    lightbox.classList.toggle('tem-link', !lightboxLink.hidden);
    if (art.dataset.behance) lightboxLink.href = art.dataset.behance;
    if (lightboxImg.complete && lightboxImg.naturalWidth) lightboxImg.style.opacity = '1';
    $('#lightboxCounter').textContent = `${artIndex + 1} / ${arts.length}`;
    if (direction && motion) gsap.fromTo(lightboxImg, { x: 40 * direction }, { x: 0, duration: 0.3, ease: EASE.land, overwrite: true });
  };
  lightboxImg.addEventListener('load', () => { lightboxImg.style.opacity = '1'; });

  function openLightbox(img, group) {
    arts = group;
    lightboxExtras.forEach((el) => { el.hidden = arts.length < 2; });
    showArt(Math.max(arts.indexOf(img), 0));
    lightbox.showModal();
    root.classList.add('scroll-lock');
    // Um passo no histórico: o Voltar do celular fecha a arte em vez de sair do site
    history.pushState({ inSite: true, lightbox: true }, '');
  }

  function hideLightbox() {
    if (!lightbox.open) return;
    lightbox.close();
    lightboxImg.removeAttribute('src');
    if (!$('.project-dialog[open]')) root.classList.remove('scroll-lock');
  }

  const stepArt = (direction) => { if (arts.length > 1) showArt(artIndex + direction, direction); };
  $('#closeLightbox').addEventListener('click', () => goBack());
  $('#lightboxPrev').addEventListener('click', () => stepArt(-1));
  $('#lightboxNext').addEventListener('click', () => stepArt(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) goBack(); });
  lightbox.addEventListener('cancel', (e) => { e.preventDefault(); goBack(); });
  lightbox.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') stepArt(1);
    else if (e.key === 'ArrowLeft') stepArt(-1);
  });

  let swipeStartX = null;
  lightbox.addEventListener('touchstart', (e) => {
    swipeStartX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    if (swipeStartX === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(dx) > 50) stepArt(dx < 0 ? 1 : -1);
  }, { passive: true });

  // =========================================================================
  // 6. Ilustrações: linhas ajustadas no mobile, grade bento no desktop
  // =========================================================================
  const artsGrid = $('.arts');
  const artImgs = $$('.art-img', artsGrid);
  let bento = null;

  artsGrid.addEventListener('click', (e) => {
    const art = e.target.closest('.art');
    if (art) openLightbox($('img', art), artImgs);
  });

  $('.arts-more').addEventListener('click', (e) => {
    artsGrid.classList.add('is-open');
    e.currentTarget.remove();
    const added = $$('.art', artsGrid).slice(7);
    added[0].focus({ preventScroll: true });
    if (motion) {
      added.forEach((el, i) => gsap.from(el, {
        y: 24, opacity: 0, duration: 0.4, ease: EASE.land, delay: [0, 0.05, 0.12, 0.2][Math.min(i, 3)],
        clearProps: 'transform,opacity'
      }));
    }
  });

  // Processo em loop sobre a arte final. Com o mouse ou o foco em cima aparece a arte pronta
  const contarProcesso = (bloco, arte, tempo) => {
    const total = Number(arte.dataset.processo);
    const nome = arte.dataset.full.match(/([^/]+)-2560/)[1];
    let passos = [];
    let atual = -1; // -1 é a arte final
    let relogio = 0;
    let visivel = false;
    const mostrar = (i) => {
      passos.forEach((passo, n) => {
        passo.classList.toggle('is-saindo', i < 0 && n === atual);
        passo.classList.toggle('is-on', n <= i);
      });
      atual = i;
    };
    const seguir = () => {
      clearTimeout(relogio);
      if (!visivel || !passos.length) return;
      relogio = setTimeout(() => {
        mostrar(atual + 1 < total ? atual + 1 : -1);
        seguir();
      }, atual < 0 ? tempo * 2.4 : tempo);
    };
    const pronta = () => { clearTimeout(relogio); mostrar(-1); };
    const emFoco = () => bloco.matches(':hover, :focus-visible');
    ['pointerenter', 'focus', 'click'].forEach((tipo) => bloco.addEventListener(tipo, pronta));
    ['pointerleave', 'blur'].forEach((tipo) => bloco.addEventListener(tipo, seguir));
    new IntersectionObserver(async ([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !passos.length) {
        // Primeiro as artes da tela, depois as etapas: quem só rola não baixa o que não vai ver
        await arte.decode().catch(() => {});
        await new Promise((r) => setTimeout(r, 900));
      }
      if (visivel && !passos.length) { // só baixa as etapas quando a arte aparece na tela
        const novos = Array.from({ length: total }, (_, i) => {
          const passo = new Image();
          passo.src = `desenhos/processo/${nome}-${i + 1}.webp`;
          passo.alt = '';
          passo.className = 'art-passo';
          return passo;
        });
        await Promise.all(novos.map((passo) => passo.decode().catch(() => {})));
        if (!passos.length) {
          passos = novos;
          bloco.append(...passos);
        }
      }
      if (visivel && !emFoco()) seguir();
      else clearTimeout(relogio);
    }, { threshold: 0.3 }).observe(bloco);
  };
  const ligarProcessos = (blocos) => {
    if (!motion) return;
    blocos.filter((bloco) => $('[data-processo]', bloco))
      .forEach((bloco, i) => contarProcesso(bloco, $('[data-processo]', bloco), [950, 1120, 1030][i % 3]));
  };
  ligarProcessos($$('.art', artsGrid));

  // Passar o mouse na mesa digital já adianta as artes
  $('.interactive-item[href="#ilustracoes"]').addEventListener('pointerenter', () => { if (!isMobile()) buildBento(); }, { once: true });

  // Cada bloco tem a largura proporcional à arte (--a) e cada linha a altura que a soma pede (--g)
  const buildBento = () => {
    if (bento) return;
    bento = document.createElement('div');
    bento.className = 'bento-gallery';
    let index = 0;
    let heightSum = 0;
    [4, 4, 3, 3, 2].forEach((count) => {
      const row = document.createElement('div');
      row.className = 'bento-row';
      const fila = artImgs.slice(index, index + count);
      const aspectSum = fila.reduce((soma, art) => soma + (Number(art.dataset.aspect) || 1), 0);
      fila.forEach((src) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'bento-tile';
        tile.setAttribute('aria-label', `Ampliar a ilustração ${src.alt}`);
        const aspect = Number(src.dataset.aspect) || 1;
        tile.style.setProperty('--a', aspect);
        // O tamanho vem antes do endereço: um clone direto baixaria também a versão grande.
        // A largura é a real da arte na linha, com folga para o crescer do mouse
        const img = new Image();
        img.sizes = `${Math.round((720 * 1.3 * aspect) / aspectSum)}px`;
        ['class', 'alt', 'width', 'height', 'data-full', 'data-aspect', 'data-processo', 'data-behance', 'srcset', 'src']
          .forEach((nome) => { if (src.hasAttribute(nome)) img.setAttribute(nome, src.getAttribute(nome)); });
        tile.addEventListener('click', () => openLightbox(src, artImgs));
        tile.appendChild(img);
        row.appendChild(tile);
      });
      row.style.setProperty('--g', (1 / aspectSum).toFixed(4));
      heightSum += 1 / aspectSum;
      bento.appendChild(row);
      index += count;
    });
    bento.style.setProperty('--bento-ratio', (1 / heightSum).toFixed(4));
    artsGrid.after(bento);
    ligarProcessos($$('.bento-tile', bento));
  };

  // =========================================================================
  // 7. Desktop: abertura no escuro, ajuda e o Chico
  // =========================================================================
  const deskItems = $$('.desk-container a.interactive-item');
  const intro = $('.intro');
  let labelTimers = [];

  // Acende os objetos em sequência, mostrando o nome de cada um
  const showLabels = () => {
    labelTimers.forEach(clearTimeout);
    labelTimers = [];
    deskItems.forEach((item, i) => {
      const start = [0, 130, 300, 420, 620][i] || 0;
      labelTimers.push(
        setTimeout(() => item.classList.add('is-lit'), start),
        setTimeout(() => item.classList.remove('is-lit'), start + 2600)
      );
    });
  };

  const closeIntro = () => {
    if (!root.classList.contains('intro-on') || intro.dataset.leaving) return;
    intro.dataset.leaving = 'true';
    const done = () => {
      root.classList.remove('intro-on');
      behindModal.forEach((el) => { el.inert = false; });
      showLabels();
    };
    if (!motion) {
      done();
      return;
    }
    // A lâmpada falha uma vez antes de pegar, e então a luz toma a mesa
    gsap.timeline({ onComplete: done })
      .to('.intro-note', { opacity: 0, y: -10, duration: 0.18, ease: EASE.leave }, 0)
      .to('.intro-dark', { opacity: 0.6, duration: 0.07, ease: 'none' }, 0.2)
      .to('.intro-dark', { opacity: 0.92, duration: 0.12, ease: 'none' }, 0.29)
      .to('.intro-dark', { opacity: 0, duration: 0.75, ease: EASE.reveal }, 0.5);
  };

  if (root.classList.contains('intro-on') && !isMobile()) {
    behindModal.forEach((el) => { el.inert = true; });
    $('.intro-btn').focus({ preventScroll: true });
  }
  intro.addEventListener('click', closeIntro);

  // Vento na sombra das folhas e na plantinha: só com a mesa à vista
  const ventar = window.criarVento({
    ativo: () => !isMobile() && !openSection && !$('dialog[open]'),
    parado: reducedMotion
  });

  const helpBtn = $('.help-btn');
  const helpPanel = $('.help-panel');
  const toggleHelp = (open) => {
    if (open === (helpBtn.getAttribute('aria-expanded') === 'true')) return;
    helpBtn.setAttribute('aria-expanded', open);
    if (!motion) {
      helpPanel.hidden = !open;
    } else if (open) {
      helpPanel.hidden = false;
      gsap.fromTo(helpPanel, { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: EASE.reveal, overwrite: true });
    } else {
      gsap.to(helpPanel, { scale: 0.97, opacity: 0, duration: 0.14, ease: EASE.leave, overwrite: true, onComplete: () => { helpPanel.hidden = true; } });
    }
  };
  helpBtn.addEventListener('click', () => toggleHelp(helpBtn.getAttribute('aria-expanded') !== 'true'));
  $('.help-show').addEventListener('click', () => {
    toggleHelp(false);
    showLabels();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.help')) toggleHelp(false); });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('dialog[open]')) return; // os <dialog> cuidam do próprio Esc
    if (root.classList.contains('intro-on')) closeIntro();
    else if (helpBtn.getAttribute('aria-expanded') === 'true') {
      toggleHelp(false);
      helpBtn.focus();
    } else if (openSection) goBack();
  });

  // =========================================================================
  // 8. Botões e áreas clicáveis (GSAP)
  // =========================================================================
  const PRESSABLE = '.btn, .icon-btn, .help-btn, .project-close, .lightbox-nav, .close-modal, .close-lightbox, .tabs button';
  const ZOOMABLE = '.project-card, .art'; // superfícies largas: a imagem cresce dentro da moldura

  if (motion) {
    // Apertar responde na hora; soltar devolve o botão ao lugar
    let pressed = null;
    const release = () => {
      if (!pressed) return;
      gsap.to(pressed, { scale: 1, duration: TIME.release, ease: EASE.drop, overwrite: 'auto' });
      pressed = null;
    };
    document.addEventListener('pointerdown', (e) => {
      pressed = e.target.closest(PRESSABLE);
      if (pressed) gsap.to(pressed, { scale: 0.96, duration: TIME.press, ease: EASE.reveal, overwrite: 'auto' });
    });
    ['pointerup', 'pointercancel', 'dragend'].forEach((type) => document.addEventListener(type, release));

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const onHover = (selector, enter, leave) => {
        ['pointerover', 'pointerout'].forEach((type) => document.addEventListener(type, (e) => {
          const el = e.target.closest?.(selector);
          if (el && !el.contains(e.relatedTarget)) (type === 'pointerover' ? enter : leave)(el);
        }));
      };
      onHover('.btn, .help-btn',
        (el) => gsap.to(el, { y: -2, duration: TIME.hover, ease: EASE.reveal, overwrite: 'auto' }),
        (el) => gsap.to(el, { y: 0, scale: 1, duration: TIME.hover, ease: EASE.reveal, overwrite: 'auto' }));
      onHover('.icon-btn',
        (el) => gsap.to($('.icon', el), { rotation: -8, scale: 1.12, duration: TIME.hover, ease: EASE.drop, overwrite: 'auto' }),
        (el) => gsap.to($('.icon', el), { rotation: 0, scale: 1, duration: TIME.hover, ease: EASE.reveal, overwrite: 'auto' }));
      onHover(ZOOMABLE,
        (el) => gsap.to($('img', el), { scale: 1.05, duration: 0.45, ease: EASE.reveal, overwrite: 'auto' }),
        (el) => gsap.to($('img', el), { scale: 1, duration: 0.35, ease: EASE.reveal, overwrite: 'auto' }));
    }
  }

  // =========================================================================
  // 9. Troca entre mobile e desktop (janela redimensionada, tela girada)
  // =========================================================================
  const applyMode = () => {
    if (isMobile()) {
      root.classList.remove('intro-on');
      behindModal.forEach((el) => { el.inert = false; });
      chico.pause();
      selectTab(tabs.find((t) => t.getAttribute('aria-selected') === 'true').dataset.tab);
    } else {
      sections.forEach((s) => {
        s.removeAttribute('role');
        if (s !== openSection) s.classList.add('hidden');
      });
      chico.poster = chico.dataset.poster;
      if (!reducedMotion && !openSection) chico.play().catch(() => {});
    }
    render();
  };
  mobileQuery.addEventListener('change', applyMode);

  // =========================================================================
  // 10. Barra de rolagem das janelas do desktop
  // =========================================================================
  const scrollBar = $('#scroll-progress');
  const scrollFill = $('span', scrollBar);
  let scrollFrame = null;

  const updateScrollBar = () => {
    scrollFrame = null;
    const scroller = isMobile() ? null : openSection;
    const max = scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
    scrollBar.classList.toggle('is-visible', max > 1);
    if (max <= 1) return;
    const box = scroller.getBoundingClientRect();
    scrollBar.style.top = `${box.top + 24}px`;
    scrollBar.style.left = `${box.right - 14}px`;
    scrollBar.style.height = `${box.height - 48}px`;
    scrollFill.style.transform = `scaleY(${Math.min(scroller.scrollTop / max, 1)})`;
  };
  const requestScrollBar = () => { if (scrollFrame === null) scrollFrame = requestAnimationFrame(updateScrollBar); };
  scrollBar.classList.add('is-vertical');
  document.addEventListener('scroll', requestScrollBar, { capture: true, passive: true });
  let descanso = 0;
  document.addEventListener('scroll', () => {
    if (!descanso) root.classList.add('rolando');
    clearTimeout(descanso);
    descanso = setTimeout(() => { descanso = 0; root.classList.remove('rolando'); }, 160);
  }, { capture: true, passive: true });
  window.addEventListener('resize', requestScrollBar);
  const contentResize = new ResizeObserver(requestScrollBar);
  $$('.modal-content').forEach((el) => contentResize.observe(el));

  applyMode();

  // =========================================================================
  // 11. Formulário de contato: envia por trás (sem sair do site) e mostra o resultado ali mesmo
  // =========================================================================
  const contactForm = $('.contact-form');
  const submitBtn = $('.submit-btn', contactForm);
  const status = $('.form-status', contactForm);
  const idleLabel = submitBtn.textContent;

  const showStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
    status.hidden = false;
  };

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn.disabled) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';
    status.hidden = true;

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(contactForm)
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Falha no envio');

      contactForm.reset();
      showStatus('Cartinha enviada! 💌 Em breve eu respondo.');
    } catch (_) {
      showStatus('Ops, não consegui enviar. Tente de novo ou me escreva por e-mail.', true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = idleLabel;
    }
  });
});
