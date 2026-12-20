// Projetos abertos: protótipos clicáveis e peças em loop (logo, símbolo e cartaz).
// O script.js cuida de abrir, fechar e do botão Voltar; aqui fica só o que acontece dentro.
window.criarCasos = ({ motion, EASE }) => {
  const $ = (sel, el) => el.querySelector(sel);
  const $$ = (sel, el) => Array.from(el.querySelectorAll(sel));

  // =========================================================================
  // 1. Protótipos: cada tela diz onde clicar [x, y, largura, altura em %, destino, nome].
  //    O primeiro ponto de cada tela é o caminho principal e pisca
  // =========================================================================
  const FLUXOS = {
    mario: {
      base: 'projetos/mario/tela-', tamanho: [900, 1201], inicio: 'inicio',
      telas: {
        inicio: { dica: 'Clique em qualquer lugar para começar', para: [[0, 0, 100, 100, 'narrativa1', 'Começar']] },
        narrativa1: { dica: 'A história, em quadrinhos', para: [[0, 0, 100, 100, 'narrativa2', 'Continuar a história']] },
        narrativa2: { dica: 'Algo está vindo do céu', para: [[0, 0, 100, 100, 'narrativa3', 'Continuar a história']] },
        narrativa3: { dica: 'Bowser chegou', para: [[0, 0, 100, 100, 'narrativa4', 'Continuar a história']] },
        narrativa4: { dica: 'E levou o castelo inteiro', para: [[0, 0, 100, 100, 'conta', 'Continuar a história']] },
        conta: { dica: 'Escolha como entrar (não cria conta nenhuma)', para: [[24, 62, 52, 23, 'observatorio', 'Criar conta no jogo']] },
        observatorio: { dica: 'Escolha o domo verde', para: [[20, 48, 17, 11, 'domo', 'Domo Terrace']] },
        domo: { dica: 'Domo selecionado, agora observe', para: [[33, 74, 34, 10, 'terrace', 'Observar'], [40, 86, 20, 5, 'observatorio', 'Selecionar outro']] },
        terrace: { dica: 'Veja as galáxias deste domo', para: [[35, 78, 33, 9, 'mapa', 'Observar'], [42, 89, 19, 5, 'observatorio', 'Selecionar outro']] },
        mapa: { dica: 'Siga o caminho até a Honeyhive', para: [[24, 57, 18, 19, 'honeyhive', 'Honeyhive Galaxy'], [43, 89, 19, 6, 'terrace', 'Voltar']] },
        honeyhive: { dica: 'O cometa roxo traz um desafio extra', para: [[33, 78, 34, 10, 'carregando', 'Ir até esta galáxia'], [40, 89, 21, 5, 'mapa', 'Voltar']] },
        carregando: { dica: 'Carregando fase...', depois: 'fase', para: [] },
        fase: { dica: 'Abra os objetivos da fase', para: [[2, 9, 26, 7, 'objetivos', 'Objetivos'], [80, 80, 17, 13, 'pulo', 'Pular']] },
        objetivos: { dica: 'Agora aperte o botão de pular', para: [[80, 80, 17, 13, 'pulo', 'Pular'], [2, 9, 26, 28, 'fase', 'Fechar objetivos']] },
        pulo: { dica: 'O jogo ensina o pulo. Feche para seguir', para: [[77, 14, 10, 8, 'bomba', 'Fechar']] },
        bomba: { dica: 'E o pulo bomba', para: [[77, 14, 10, 8, 'estrela', 'Fechar']] },
        estrela: { dica: 'Power Star coletada!', para: [[33, 80, 34, 11, 'mapa', 'Continuar exploração']] }
      }
    },
    'harkey-desktop': {
      base: 'projetos/harkey/d-', tamanho: [1500, 718], inicio: 'inicio',
      telas: {
        inicio: { dica: 'Comece criando um projeto', para: [[0.8, 14, 16, 8, 'criar1', 'Criar projeto']] },
        criar1: { dica: 'Clique no nome para preencher', para: [[23.5, 30, 27, 9, 'criar2', 'Preencher os dados']] },
        criar2: { dica: 'Tudo pronto, crie o projeto', para: [[62.8, 75.5, 13.6, 10, 'inicio2', 'Criar projeto']] },
        inicio2: { dica: 'O projeto ORBI apareceu. Abra', para: [[55, 26, 16.5, 23, 'projeto', 'Abrir o projeto ORBI']] },
        projeto: { dica: 'Abra o primeiro arquivo para revisar', para: [[18.5, 57, 14.5, 22, 'documento', 'Abrir o arquivo']] },
        documento: { dica: 'Leu? Aprove no canto esquerdo', para: [[15.9, 11, 3.8, 8, 'aprovar', 'Aprovar arquivo']] },
        aprovar: { dica: 'Confirme a aprovação', para: [[50, 47, 12, 10, 'aprovado', 'Sim, aprovar'], [39, 47, 10, 10, 'documento', 'Não, voltar']] },
        aprovado: { dica: 'Arquivo aprovado', para: [[39.7, 49, 21.4, 10, 'projeto2', 'Entendido']] },
        projeto2: { arquivo: 'projeto', dica: 'Trabalho feito, abra as opções do projeto', para: [[63.5, 11.5, 12, 8, 'opcoes', 'Opções do projeto']] },
        opcoes: { dica: 'Finalize o projeto', para: [[24.5, 53.5, 51.5, 10, 'finalizar', 'Finalizar projeto'], [74, 28, 4, 8, 'projeto2', 'Fechar']] },
        finalizar: { dica: 'Só confirmar', para: [[50.5, 48, 11.3, 11, 'finalizado', 'Sim, finalizar'], [39, 48, 10, 11, 'projeto2', 'Não, voltar']] },
        finalizado: { dica: 'Projeto finalizado', para: [[38.4, 50, 24, 10, 'arquivado', 'Entendido']] },
        arquivado: { dica: 'Fim do fluxo. O projeto está em Arquivados', para: [] }
      }
    },
    'harkey-celular': {
      base: 'projetos/harkey/m-', tamanho: [620, 1342], inicio: 'login',
      telas: {
        login: { dica: 'Toque para preencher', para: [[10, 57, 78, 14, 'login2', 'Preencher usuário e senha']] },
        login2: { dica: 'Entre na Harkey', para: [[10, 75, 78, 9, 'inicio', 'Entrar']] },
        inicio: { dica: 'Abra o projeto ORBI', para: [[4.5, 26, 60, 19, 'pasta', 'Abrir o projeto ORBI']] },
        pasta: { dica: 'Abra o logo.png', para: [[9, 70, 37.5, 14.5, 'arquivo', 'Abrir logo.png']] },
        arquivo: { dica: 'No celular, é acompanhar e aprovar', para: [[76, 75.5, 12, 7, 'aprovar', 'Aprovar arquivo']] },
        aprovar: { dica: 'Confirme a aprovação', para: [[50, 49.5, 34, 7.5, 'sucesso', 'Sim, aprovar'], [14, 49.5, 32, 7.5, 'arquivo', 'Não, voltar']] },
        sucesso: { dica: 'Aprovado, mesmo longe do computador', para: [[15, 51, 70, 8, 'inicio', 'Entendido']] }
      }
    }
  };

  function montarProto(el) {
    const { base, tamanho, inicio, telas } = FLUXOS[el.dataset.fluxo];
    const tela = $('.proto-tela', el);
    const dica = $('.proto-dica', el);
    const volta = $('.proto-volta', el);
    const recomeca = $('.proto-inicio', el);
    const arquivo = (id) => `${base}${telas[id].arquivo || id}.webp`;
    let caminho = [];
    let espera = 0;
    tela.style.aspectRatio = `${tamanho[0]} / ${tamanho[1]}`;

    const ir = (id, focar) => {
      clearTimeout(espera);
      caminho.push(id);
      const { para, depois } = telas[id];
      const antiga = tela.lastElementChild;
      const nova = document.createElement('div');
      nova.className = 'proto-quadro';
      const img = new Image(...tamanho);
      img.src = arquivo(id);
      img.alt = telas[id].dica;
      nova.append(img, ...para.map(([x, y, w, h, destino, nome], i) => {
        const ponto = document.createElement('button');
        ponto.type = 'button';
        ponto.className = i ? 'ponto' : 'ponto is-principal';
        ponto.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
        ponto.setAttribute('aria-label', nome);
        ponto.addEventListener('click', () => ir(destino, true));
        return ponto;
      }));
      if (antiga) antiga.inert = true;
      tela.append(nova);
      // A tela nova cobre a antiga, que só sai depois (nunca aparece um vazio)
      if (antiga && motion) {
        gsap.fromTo(nova, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: EASE.reveal, clearProps: 'opacity', onComplete: () => antiga.remove() });
      } else antiga?.remove();
      dica.textContent = telas[id].dica;
      volta.disabled = caminho.length < 2;
      recomeca.classList.toggle('is-fim', !para.length && !depois);
      if (focar) ($('.ponto', nova) || recomeca).focus({ preventScroll: true });
      if (depois) espera = setTimeout(() => ir(depois, true), 2200);
      para.forEach(([, , , , destino]) => { new Image().src = arquivo(destino); });
    };
    volta.addEventListener('click', () => {
      caminho.pop();
      let id = caminho.pop();
      while (telas[id].depois && caminho.length) id = caminho.pop(); // não volta para o "carregando"
      ir(id);
    });
    recomeca.addEventListener('click', () => { caminho = []; ir(inicio); });
    ir(inicio);
    return () => clearTimeout(espera);
  }

  // =========================================================================
  // 2. Peças em loop: só andam visíveis, param com o mouse em cima e o clique pausa ou continua
  // =========================================================================
  function pausavel(botao, tocar, parar) {
    let visivel = false;
    let mouse = false;
    let pausado = false;
    const acertar = () => (visivel && !mouse && !pausado ? tocar() : parar());
    botao.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouse = true; acertar(); } });
    botao.addEventListener('pointerleave', () => { mouse = false; acertar(); });
    botao.addEventListener('click', () => {
      pausado = !pausado;
      botao.setAttribute('aria-pressed', pausado);
      acertar();
    });
    const olho = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; acertar(); }, { threshold: 0.25 });
    return {
      ligar: () => olho.observe(botao),
      desligar: () => { olho.disconnect(); visivel = false; mouse = false; acertar(); }
    };
  }

  // Logo da Harkey e cartaz do Crazy Day: a mesma peça trocando de cor
  function montarCiclo(botao) {
    const itens = $$('.ciclo-item', botao);
    let atual = 0;
    let relogio = 0;
    itens.forEach((item) => { if (item.tagName === 'IMG') item.loading = 'eager'; });
    const parar = () => clearInterval(relogio);
    return pausavel(botao, () => {
      parar();
      relogio = setInterval(() => {
        atual = (atual + 1) % itens.length;
        itens.forEach((item, i) => item.classList.toggle('is-on', i === atual));
      }, Number(botao.dataset.tempo));
    }, parar);
  }

  // Símbolo da Harkey: o círculo vira hexágono e o branco nasce de dentro dele
  function montarSimbolo(botao) {
    const hx = (sel) => $$(sel, botao);
    const anel = $('.hx-anel', botao);
    const cheio = $('.hx-cheio', botao);
    const final = $('.hx-final', botao);
    const meio = { svgOrigin: '503 83' };
    const LADO = 76;       // do centro até o lado
    const CANTO = 29.9 / LADO; // quanto do raio sobra no canto do hexágono pronto

    // Hexágono de cantos redondos: com q = 0 o canto é do tamanho da forma, ou seja, um círculo
    const forma = (a, q) => {
      const r = a * (1 - q * (1 - CANTO));
      const d = (a - r) / Math.cos(Math.PI / 6);
      let path = '';
      for (let i = 0; i < 6; i++) {
        const g = -Math.PI / 2 + (i * Math.PI) / 3;
        const ponto = (b) => `${(503 + d * Math.cos(g) + r * Math.cos(b)).toFixed(2)} ${(83 + d * Math.sin(g) + r * Math.sin(b)).toFixed(2)}`;
        path += `${i ? 'L' : 'M'}${ponto(g - Math.PI / 6)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${ponto(g + Math.PI / 6)}`;
      }
      return `${path}Z`;
    };
    const s = { a: 0, q: 0, traco: 0 };
    const desenhar = () => anel.setAttribute('d', s.a < 0.1 ? '' : forma(s.a, s.q) + (s.a > s.traco ? forma(s.a - s.traco, s.q) : ''));
    cheio.setAttribute('d', forma(LADO, 1));
    botao.classList.add('is-vivo');
    const saltos = [0, 0.04, 0.11, 0.15, 0.23, 0.28];
    const tl = gsap.timeline({ paused: true, repeat: -1, onUpdate: desenhar })
      .set(botao, { backgroundColor: '#4749fe' }, 0)
      .set(anel, { opacity: 1 }, 0)
      .set(hx('.hx-guias'), { opacity: 1 }, 0)
      .set(cheio, { scale: 0, ...meio }, 0)
      .set(hx('.hx-azul'), { scale: 0, ...meio }, 0)
      .set(final, { opacity: 0, scale: 1, ...meio }, 0)
      // 1. um ponto abre em círculo
      .fromTo(s, { a: 0, traco: 12 }, { a: LADO, traco: 1.4, duration: 0.8, ease: EASE.land }, 0.1)
      // 2. seis direções saem do centro
      .fromTo(hx('.hx-raio'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.46, ease: EASE.land, stagger: (i) => saltos[i] }, 0.7)
      // 3. os cantos crescem, empurram a linha e o círculo vira hexágono
      .fromTo(hx('.hx-canto'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.78, ease: EASE.heavy, stagger: (i) => saltos[i] * 0.4 }, 1.3)
      .fromTo(s, { q: 0 }, { q: 1, duration: 0.9, ease: EASE.heavy, immediateRender: false }, 1.38)
      .fromTo(hx('.hx-giro'), { rotation: -60, ...meio }, { rotation: 0, duration: 1.05, ease: EASE.heavy }, 1.3)
      // 4. a linha ganha corpo
      .to(hx('.hx-guias'), { opacity: 0, duration: 0.26, ease: EASE.leave }, 2.5)
      .to(s, { traco: 25.9, duration: 0.7, ease: EASE.heavy }, 2.52)
      // 5. o branco sai do centro em forma de hexágono até tomar a tela
      .to(cheio, { scale: 4.2, duration: 1.15, ease: EASE.heavy }, 3.2)
      .to(final, { opacity: 1, duration: 0.24, ease: EASE.reveal }, 3.56)
      .set(anel, { opacity: 0 }, 3.82)
      // 6. recolhe e o azul volta
      .to(final, { scale: 0, duration: 0.42, ease: EASE.leave }, 6.5)
      .to(hx('.hx-azul'), { scale: 4.2, duration: 0.75, ease: EASE.heavy }, 6.62)
      .to({}, { duration: 0.1 }, 7.37);
    return pausavel(botao, () => tl.play(), () => tl.pause());
  }

  // =========================================================================
  // 3. Abrir e fechar
  // =========================================================================
  const montados = new WeakMap();
  let encaixe = null; // mantém o site da Replay do tamanho do espaço
  const montar = (dialog) => {
    const caso = { loops: [], limpar: [] };
    caso.limpar = $$('.proto', dialog).map(montarProto);
    if (motion) caso.loops = [...$$('.ciclo', dialog).map(montarCiclo), ...$$('.hk-simbolo', dialog).map(montarSimbolo)];

    // Harkey: alterna entre o protótipo de desktop e o de celular
    const troca = $$('.proto-troca button', dialog);
    const escolher = (vai) => {
      troca.forEach((b) => b.setAttribute('aria-pressed', b.dataset.vai === vai));
      $$('.proto', dialog).forEach((p) => { p.hidden = p.dataset.fluxo !== vai; });
    };
    troca.forEach((b) => b.addEventListener('click', () => escolher(b.dataset.vai)));
    if (troca.length) escolher(innerWidth < 700 ? 'harkey-celular' : 'harkey-desktop');
    return caso;
  };

  return {
    abrir(dialog) {
      if (!montados.has(dialog)) montados.set(dialog, montar(dialog));
      const caso = montados.get(dialog);
      caso.loops.forEach((loop) => loop.ligar());
      const site = $('.rp-site', dialog);
      if (site && !site.firstElementChild) { // só carrega o site quando a pessoa abre o projeto
        const quadro = document.createElement('iframe');
        quadro.src = site.dataset.site;
        quadro.title = site.dataset.titulo;
        quadro.allow = 'autoplay; fullscreen';
        // O site da Replay foi desenhado para telas largas: nas pequenas ele aparece inteiro, em miniatura
        const caber = () => {
          const { clientWidth: w, clientHeight: h } = site;
          if (!w || !h) return; // projeto fechado
          const escala = Math.min(w / 1000, 1);
          const alto = w < h ? Math.min(h, w * 0.72) : h;
          quadro.style.cssText = `width:${w / escala}px;height:${alto / escala}px;transform:scale(${escala})`;
          site.style.alignItems = alto < h ? 'center' : '';
          quadro.style.marginBlock = `${(alto - alto / escala) / 2}px`;
        };
        caber(); // a medida vem antes do site, que se monta pelo tamanho da janela
        site.append(quadro);
        encaixe?.disconnect();
        encaixe = new ResizeObserver(caber);
        encaixe.observe(site);
      }
    },
    fechar(dialog) {
      const caso = montados.get(dialog);
      caso?.loops.forEach((loop) => loop.desligar());
      caso?.limpar.forEach((limpar) => limpar());
      if ($('.rp-site', dialog)) encaixe?.disconnect();
      $('.rp-site iframe', dialog)?.remove(); // para o som e os vídeos
    }
  };
};
