/* ============================================================
   1) SUA LISTA DE SONS — é aqui que você adiciona os seus.
   Para usar um arquivo, coloque-o na pasta "sons" ao lado deste
   arquivo e use  arquivo: "sons/nome.mp3".
   Campos:  nome, tecla (uma letra ou número, única),
            loop: true (repete até você parar),
            arquivo (seu áudio)  OU  tipo (som de exemplo).
   ============================================================ */
const SONS = [
  { nome: "Entrada",          tecla: "1", arquivo: "sons/entrada.mp4" },
  { nome: "Feira de Mangaio", tecla: "2", arquivo: "sons/feiramangaio.mp4" },
  { nome: "Perda de Chico",   tecla: "3", arquivo: "sons/perdadechico.mp4" },
  { nome: "Sinos",            tecla: "4", arquivo: "sons/sinos.mp4" },
  { nome: "Final",            tecla: "5", arquivo: "sons/final.mp4" },
];

const DURACAO_FADE_OUT = 2500; // milissegundos para o "sumir suave"
const DURACAO_FADE_IN  = 2500; // milissegundos para o "aparecer suave"

/* ============================================================
   2) SONS DE EXEMPLO (sintetizados, só para testar a mesa)
   ============================================================ */
let ctx = null;

function ruido(c, segundos){
  const buf = c.createBuffer(1, c.sampleRate * segundos, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const fonte = c.createBufferSource();
  fonte.buffer = buf;
  return fonte;
}

const SINTESE = {
  trovao(c, saida){
    const n = ruido(c, 3), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    f.type = "lowpass"; f.frequency.value = 220;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(1, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3);
    n.connect(f).connect(g).connect(saida); n.start();
    return { dur: 3000, parar: () => n.stop() };
  },
  sino(c, saida){
    const g = c.createGain(), t = c.currentTime, oscs = [];
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 4);
    g.connect(saida);
    [880, 1760, 2640].forEach((hz, i) => {
      const o = c.createOscillator(), og = c.createGain();
      o.frequency.value = hz; og.gain.value = 1 / (i + 1);
      o.connect(og).connect(g); o.start(); o.stop(t + 4); oscs.push(o);
    });
    return { dur: 4000, parar: () => oscs.forEach(o => o.stop()) };
  },
  porta(c, saida){
    const n = ruido(c, 0.4), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    f.type = "lowpass"; f.frequency.value = 500;
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    n.connect(f).connect(g).connect(saida); n.start();
    return { dur: 400, parar: () => n.stop() };
  },
  tensao(c, saida){
    const f = c.createBiquadFilter(), oscs = [];
    f.type = "lowpass"; f.frequency.value = 420;
    f.connect(saida);
    [55, 55.7, 82.4].forEach(hz => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sawtooth"; o.frequency.value = hz; g.gain.value = 0.25;
      o.connect(g).connect(f); o.start(); oscs.push(o);
    });
    return { dur: null, parar: () => oscs.forEach(o => o.stop()) };
  },
};

/* ============================================================
   3) A MESA: criar canais, tocar, parar, fade, teclado
   ============================================================ */
let mestre = 1;
const canais = SONS.map(criarCanal);

function criarCanal(def){
  const s = { def, vol: 1, mult: 1, ativo: false, el: null, sint: null, ganho: null, tFim: null, tFade: null };

  const caixa = document.createElement("div");
  caixa.className = "canal";
    caixa.innerHTML = `
    <button class="play"><span></span><kbd></kbd></button>
    <div class="linha">
      <span>Vol</span>
      <input type="range" min="0" max="1" step="0.01" value="1">
    </div>
    <div class="acoes">
      <button class="btn fadein">Fade in</button>
      <button class="btn parar-canal">Parar</button>
    </div>
    <div class="status"></div>`;
  caixa.querySelector(".play span").textContent = def.nome + (def.loop ? " ↻" : "");
  caixa.querySelector("kbd").textContent = def.tecla;

  s.caixa = caixa;
  s.status = caixa.querySelector(".status");

  caixa.querySelector(".play").addEventListener("click", e => {
    if (e.shiftKey) aparecerSuave(s); else cliqueNoSom(s);
    e.currentTarget.blur();
  });
  caixa.querySelector("input").addEventListener("input", e => { s.vol = +e.target.value; aplicar(s); });
  caixa.querySelector(".fadein").addEventListener("click", e => { aparecerSuave(s); e.currentTarget.blur(); });
  caixa.querySelector(".parar-canal").addEventListener("click", e => { parar(s); e.currentTarget.blur(); });

  document.getElementById("grade").appendChild(caixa);
  return s;
}

function aplicar(s){
  const v = s.vol * s.mult * mestre;
  if (s.el) s.el.volume = Math.min(1, v);
  if (s.ganho) s.ganho.gain.value = v;
}

function marcar(s, ligado){
  s.ativo = ligado;
  s.caixa.classList.toggle("tocando", ligado);
}

function cliqueNoSom(s){
  // Sons em loop alternam ligar/desligar; os outros reiniciam do começo.
  if (s.def.loop && s.ativo) parar(s); else tocar(s);
}

// multInicial: 1 = volume cheio (normal), 0 = começa mudo (usado pelo fade in)
function tocar(s, multInicial = 1){
  parar(s);
  s.mult = multInicial;
  s.status.textContent = ""; s.status.classList.remove("erro");

  if (s.def.arquivo){
    s.el = new Audio(s.def.arquivo);
    s.el.loop = !!s.def.loop;
    s.el.volume = 0;   // garante que nada soa antes do volume ser aplicado
    s.el.onended = () => parar(s);
    s.el.onerror = () => {
      s.status.textContent = "Arquivo não encontrado: " + s.def.arquivo;
      s.status.classList.add("erro");
      parar(s);
    };
    aplicar(s);
    s.el.play().catch(() => {});
  } else {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    s.ganho = ctx.createGain();
    s.ganho.gain.value = 0;
    s.ganho.connect(ctx.destination);
    aplicar(s);
    s.sint = SINTESE[s.def.tipo](ctx, s.ganho);
    if (s.sint.dur) s.tFim = setTimeout(() => parar(s), s.sint.dur);
  }
  marcar(s, true);
  aplicar(s);
}

function parar(s){
  clearTimeout(s.tFim); clearInterval(s.tFade);
  if (s.el){ s.el.onended = s.el.onerror = null; s.el.pause(); s.el = null; }
  if (s.sint){ try { s.sint.parar(); } catch(e){} s.sint = null; }
  if (s.ganho){ s.ganho.disconnect(); s.ganho = null; }
  marcar(s, false);
}

function aparecerSuave(s){
  clearInterval(s.tFade);
  if (!s.ativo) tocar(s, 0);   // começa mudo; se já toca, sobe do volume atual

  const inicio = s.mult;
  const t0 = performance.now();

  s.tFade = setInterval(() => {
    const p = (performance.now() - t0) / DURACAO_FADE_IN;
    if (p >= 1){
      s.mult = 1;
      aplicar(s);
      clearInterval(s.tFade);
    } else {
      s.mult = inicio + (1 - inicio) * p;
      aplicar(s);
    }
  }, 50);
}

function sumirSuave(s){
  if (!s.ativo) return;
  clearInterval(s.tFade);
  const inicio = s.mult, t0 = performance.now();
  s.tFade = setInterval(() => {
    const p = (performance.now() - t0) / DURACAO_FADE_OUT;
    if (p >= 1) parar(s);
    else { s.mult = inicio * (1 - p); aplicar(s); }
  }, 50);
}

/* Controles gerais */
document.getElementById("mestre").addEventListener("input", e => { mestre = +e.target.value; canais.forEach(aplicar); });
document.getElementById("btnParar").addEventListener("click", e => { canais.forEach(parar); e.currentTarget.blur(); });
document.getElementById("btnFade").addEventListener("click", e => { canais.forEach(sumirSuave); e.currentTarget.blur(); });

/* Teclado: tecla = tocar | Shift + tecla = tocar com fade in */
document.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape"){ canais.forEach(parar); return; }
  if (e.key === " "){ e.preventDefault(); canais.forEach(sumirSuave); return; }

  // e.code não muda com o Shift ("Digit1" continua "Digit1"; e.key viraria "!")
  const tecla = e.code.replace(/^(Digit|Key|Numpad)/, "").toLowerCase();
  const s = canais.find(c => c.def.tecla.toLowerCase() === tecla);
  if (s){
    e.preventDefault();
    if (e.shiftKey) aparecerSuave(s); else cliqueNoSom(s);
  }
});