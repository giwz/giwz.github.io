// Vento na mesa: a sombra das folhas balança e a plantinha do vaso mexe de leve.
// As texturas vêm de tools/luz-mesa.py. O script.js decide quando venta (ativo).
window.criarVento = ({ ativo, parado }) => {
  // Deslocamento máximo em pixels da arte (mesa de 1920 px, vaso de 697 px) e velocidade geral
  const VENTO = { sombra: 13, planta: 5.5, velocidade: 1, opacidade: 0.43 };

  const VERTICE = `
    attribute vec2 p; varying vec2 uv;
    void main() { uv = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

  const COMUM = `
    precision highp float;
    varying vec2 uv; uniform sampler2D a; uniform sampler2D b;
    uniform float t; uniform float forca; uniform float opacidade;
    // Rajada: o vento cresce e acalma devagar, sem nunca parar de todo
    float rajada(float s) { return 0.68 + 0.2 * sin(s * 0.37) + 0.12 * sin(s * 0.61 + 1.7); }`;

  // Em cima da textura a folhagem, embaixo a área em que a sombra aparece (essa não se mexe).
  // Os galhos entram pelo canto de cima, à esquerda: perto dali quase não balançam.
  const SOMBRA = `${COMUM}
    void main() {
      vec2 p = uv * vec2(1920.0, 1080.0);
      float solta = smoothstep(40.0, 900.0, length(p - vec2(60.0, 60.0)));
      float onda = dot(p, vec2(0.0032, 0.0021));
      float s = t - onda;
      vec2 galho = vec2(-0.5, 0.86) * sin(s * 0.95) + vec2(0.8, 0.35) * 0.55 * sin(s * 0.58 + 0.9);
      vec2 folha = vec2(sin(t * 1.9 + p.y * 0.021 + p.x * 0.006), sin(t * 1.63 + p.x * 0.019 - p.y * 0.005));
      vec2 q = p - forca * rajada(s) * (solta * galho + (0.06 + 0.2 * solta) * folha);
      vec2 f = clamp(q / vec2(1920.0, 1080.0), 0.002, 0.998);
      float m = texture2D(a, vec2(f.x, f.y * 0.5)).r * texture2D(a, vec2(uv.x, 0.5 + clamp(uv.y, 0.002, 0.998) * 0.5)).r;
      float alfa = m * opacidade;
      gl_FragColor = vec4(vec3(46.0, 14.0, 10.0) / 255.0 * alfa, alfa);
    }`;

  // Cada folha gira um nada em volta do miolo, com a ponta andando mais que a base
  const PLANTA = `${COMUM}
    void main() {
      vec2 p = uv * vec2(697.0, 656.0) - vec2(381.0, 383.0);
      float r = length(p);
      float ang = atan(p.y, p.x);
      float solta = pow(clamp(r / 245.0, 0.0, 1.2), 1.4);
      vec2 lado = vec2(-p.y, p.x) / max(r, 1.0);
      vec2 fora = p / max(r, 1.0);
      float s = t - 0.5 - 0.35 * cos(ang);
      float gira = 0.7 * sin(s * 0.95) + 0.3 * sin(t * 1.7 + 3.0 * ang);
      float abre = 0.35 * sin(t * 1.25 + 2.0 * ang + 0.8);
      vec2 q = p - forca * rajada(s) * solta * (lado * gira + fora * abre);
      vec4 planta = texture2D(b, (q + vec2(381.0, 383.0)) / vec2(697.0, 656.0));
      gl_FragColor = planta + texture2D(a, uv) * (1.0 - planta.a);
    }`;

  const carregar = async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  };

  const montar = async (canvas, fragmento, forca) => {
    const imagens = await Promise.all([canvas.dataset.a, canvas.dataset.b].filter(Boolean).map(carregar));
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;

    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, fragmento]].forEach(([tipo, codigo]) => {
      const sh = gl.createShader(tipo);
      gl.shaderSource(sh, codigo);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const canto = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(canto);
    gl.vertexAttribPointer(canto, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    imagens.forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
        .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.uniform1i(gl.getUniformLocation(prog, 'ab'[i]), i);
    });
    gl.uniform1f(gl.getUniformLocation(prog, 'forca'), forca);
    gl.uniform1f(gl.getUniformLocation(prog, 'opacidade'), VENTO.opacidade);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const tempo = gl.getUniformLocation(prog, 't');

    // Se a placa de vídeo soltar o desenho, a imagem parada volta no lugar
    canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('is-on'));
    return (t) => {
      if (gl.isContextLost()) return;
      gl.uniform1f(tempo, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  };

  let desenhos = [];
  let t = 0;
  let antes = 0;
  let quadro = 0;

  const passo = (agora) => {
    quadro = 0;
    if (!ativo()) return; // janela aberta ou celular: o vento espera, e depois segue de onde parou
    t += Math.min((agora - antes) / 1000, 0.05) * VENTO.velocidade;
    antes = agora;
    desenhos.forEach((desenhar) => desenhar(t));
    quadro = requestAnimationFrame(passo);
  };

  const ventar = () => {
    if (quadro || !desenhos.length || parado || !ativo()) return;
    antes = performance.now();
    quadro = requestAnimationFrame(passo);
  };

  let iniciado = false;
  return async () => {
    if (!iniciado) {
      if (!ativo()) return;
      iniciado = true;
      const alvos = [['.vento-sombra', SOMBRA, VENTO.sombra], ['.vento-planta', PLANTA, VENTO.planta]];
      await Promise.all(alvos.map(async ([sel, fragmento, forca]) => {
        const canvas = document.querySelector(sel);
        const desenhar = await montar(canvas, fragmento, forca).catch(() => null);
        if (!desenhar) return;
        desenhar(t);
        canvas.classList.add('is-on');
        desenhos.push(desenhar);
      }));
    }
    ventar();
  };
};
