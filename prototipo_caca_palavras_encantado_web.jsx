import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * Caça‑Palavras Encantado — Protótipo jogável
 *
 * Recursos:
 * - Narrativa por fases (tema) que avança a cada palavra encontrada
 * - Lista com palavra + emoji/ilustração
 * - Fala o nome da palavra (Web Speech API)
 * - Gamificação simples (estrelinhas)
 * - Modo Criativo simples: escolha o tema e gere nova grade
 * - Suporte mouse e toque (arrastar em linha reta)
 *
 * Observação: este é um protótipo single‑file, ideal para validar a ideia.
 */

const THEMES = {
  "Quarto do Gatinho": {
    intro:
      "O gatinho Léo acordou curioso! Ajude-o a encontrar os objetos do quarto para começar a aventura.",
    words: [
      { w: "CAMA", emoji: "🛏️", story: "Léo pulou da cama todo animado!" },
      { w: "BOLA", emoji: "⚽", story: "Ele chutou a bola e… plim! Um brilho apareceu." },
      { w: "LIVRO", emoji: "📖", story: "No livro, um mapa secreto surgiu!" },
      { w: "LUZ", emoji: "💡", story: "A luz piscou e revelou uma pista misteriosa." },
      { w: "MEIA", emoji: "🧦", story: "As meias viraram setas apontando para a porta." },
    ],
  },
  Cidade: {
    intro:
      "Na cidade, Léo precisa achar lugares importantes para prosseguir a missão.",
    words: [
      { w: "ESCOLA", emoji: "🏫", story: "Na escola, Léo ganhou um bilhete com dicas!" },
      { w: "PARQUE", emoji: "🏞️", story: "No parque, ele viu pegadas brilhantes." },
      { w: "LOJA", emoji: "🏪", story: "Na loja, encontrou uma bússola mágica." },
      { w: "PRACA", emoji: "🗺️", story: "Na praça, uma fonte contou um segredo." },
      { w: "ONIBUS", emoji: "🚌", story: "O ônibus levou Léo até a floresta." },
    ],
  },
  Animais: {
    intro:
      "Agora, Léo encontra novos amigos animais! Descubra quem vai ajudá-lo.",
    words: [
      { w: "GATO", emoji: "🐱", story: "Um gato sábio ensinou um miado secreto." },
      { w: "CACHORRO", emoji: "🐶", story: "O cachorro achou um osso-bússola!" },
      { w: "PEIXE", emoji: "🐟", story: "O peixe mostrou um caminho pelo rio." },
      { w: "PASSARO", emoji: "🐦", story: "O pássaro cantou a senha da caverna." },
      { w: "SAPO", emoji: "🐸", story: "O sapo pulou e abriu um portal!" },
    ],
  },
};

const GRID_SIZE = 10;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function speak(text) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "pt-BR";
    utter.rate = 0.98;
    synth.cancel();
    synth.speak(utter);
  } catch (e) {}
}

function randomInt(n) {
  return Math.floor(Math.random() * n);
}

function directionBetween(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const gcd = (x, y) => (y === 0 ? Math.abs(x) : gcd(y, x % y));
  const g = gcd(Math.abs(dx), Math.abs(dy)) || 1;
  return { dx: dx / g, dy: dy / g };
}

function generateEmptyGrid(size = GRID_SIZE) {
  return Array.from({ length: size }, () => Array(size).fill(""));
}

function placeWord(grid, word) {
  const size = grid.length;
  const letters = word.split("");
  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 1 },
    { dx: -1, dy: -1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: 1 },
  ];

  for (let tries = 0; tries < 200; tries++) {
    const dir = directions[randomInt(directions.length)];
    const startX = randomInt(size);
    const startY = randomInt(size);

    let x = startX;
    let y = startY;
    let ok = true;

    for (let i = 0; i < letters.length; i++) {
      if (x < 0 || y < 0 || x >= size || y >= size) {
        ok = false;
        break;
      }
      const existing = grid[y][x];
      if (existing && existing !== letters[i]) {
        ok = false;
        break;
      }
      x += dir.dx;
      y += dir.dy;
    }

    if (!ok) continue;

    // place
    x = startX;
    y = startY;
    for (let i = 0; i < letters.length; i++) {
      grid[y][x] = letters[i];
      x += dir.dx;
      y += dir.dy;
    }
    return true;
  }
  return false;
}

function fillRandom(grid) {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid.length; x++) {
      if (!grid[y][x]) grid[y][x] = ALPHABET[randomInt(ALPHABET.length)];
    }
  }
  return grid;
}

function buildGrid(words) {
  const grid = generateEmptyGrid(GRID_SIZE);
  // sanitize words: remove acentos e espaços
  const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/\s+/g, "")
      .toUpperCase();

  const placed = [];
  for (const w of words) {
    const W = clean(w.w);
    if (placeWord(grid, W)) placed.push(W);
  }
  fillRandom(grid);
  return { grid, placed };
}

function Cell({ ch, selected, found, onMouseDown, onMouseEnter, onMouseUp }) {
  return (
    <div
      className={
        "w-8 h-8 md:w-10 md:h-10 flex items-center justify-center select-none font-bold uppercase rounded-xl border " +
        (found
          ? "bg-green-200 border-green-400 shadow-inner"
          : selected
          ? "bg-yellow-200 border-yellow-400"
          : "bg-white border-slate-200")
      }
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onMouseUp={onMouseUp}
      onTouchStart={onMouseDown}
      onTouchMove={onMouseEnter}
      onTouchEnd={onMouseUp}
      role="button"
      aria-label={`Letra ${ch}`}
    >
      {ch}
    </div>
  );
}

export default function App() {
  const [themeKey, setThemeKey] = useState("Quarto do Gatinho");
  const theme = THEMES[themeKey];
  const [seed, setSeed] = useState(0);

  // words data with clean versions
  const words = useMemo(() => theme.words, [themeKey]);
  const { grid, placed } = useMemo(() => buildGrid(words), [words, seed]);

  const [foundWords, setFoundWords] = useState([]); // array of clean words
  const [story, setStory] = useState([theme.intro]);
  const [stars, setStars] = useState(0);

  useEffect(() => {
    // reset when theme or seed changes
    setFoundWords([]);
    setStory([theme.intro]);
    setStars(0);
  }, [themeKey, seed]);

  // selection handling
  const [isDown, setIsDown] = useState(false);
  const [path, setPath] = useState([]); // [{x,y}]
  const [direction, setDirection] = useState(null); // {dx,dy}

  const startSelect = (x, y) => {
    setIsDown(true);
    setPath([{ x, y }]);
    setDirection(null);
  };

  const continueSelect = (x, y) => {
    if (!isDown) return;
    const last = path[path.length - 1];
    if (!last) return;

    // only add if it's a straight line from first
    const first = path[0];
    const dir = direction || directionBetween(first, { x, y });

    if (dir.dx === 0 && dir.dy === 0) return;

    // verify (x,y) lies on the ray from first with that direction
    const kx = dir.dx !== 0 ? (x - first.x) / dir.dx : 0;
    const ky = dir.dy !== 0 ? (y - first.y) / dir.dy : 0;
    const k = dir.dx !== 0 && dir.dy !== 0 ? (kx + ky) / 2 : dir.dx !== 0 ? kx : ky;

    const onLine = Number.isInteger(k) && k >= 0 && first.x + dir.dx * k === x && first.y + dir.dy * k === y;
    if (!onLine) return;

    // build a full sequence from first -> current
    const seq = [];
    for (let i = 0; i <= k; i++) seq.push({ x: first.x + dir.dx * i, y: first.y + dir.dy * i });
    setDirection(dir);
    setPath(seq);
  };

  const endSelect = () => {
    if (!isDown) return;
    setIsDown(false);

    if (path.length > 0) {
      const str = path.map((p) => grid[p.y][p.x]).join("");
      const rev = str.split("").reverse().join("");
      const clean = (s) =>
        s
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "")
          .replace(/\s+/g, "")
          .toUpperCase();
      const target = words.map((o) => clean(o.w));

      let matchedIndex = target.indexOf(str);
      if (matchedIndex === -1) matchedIndex = target.indexOf(rev);

      if (matchedIndex !== -1) {
        const W = target[matchedIndex];
        if (!foundWords.includes(W)) {
          const newFound = [...foundWords, W];
          setFoundWords(newFound);
          setStars((s) => s + 1);

          // push story snippet
          const snippet = words[matchedIndex].story;
          setStory((st) => [...st, snippet]);

          // speech
          speak(words[matchedIndex].w);
        }
      }
    }

    setPath([]);
    setDirection(null);
  };

  // build helper structures for render
  const selectedSet = new Set(path.map((p) => `${p.x},${p.y}`));

  // found cells mask (for any found word, recolor the cells)
  const foundMask = useMemo(() => {
    const mask = new Set();
    const clean = (s) =>
      s
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/\s+/g, "")
        .toUpperCase();
    const target = words.map((o) => clean(o.w));

    // Check every line in 8 dirs starting each cell — simple but OK for 10x10
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: -1 },
      { dx: 1, dy: -1 },
      { dx: -1, dy: 1 },
    ];

    const size = grid.length;
    const inBounds = (x, y) => x >= 0 && y >= 0 && x < size && y < size;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        for (const dir of dirs) {
          for (const W of foundWords) {
            // forward
            let ok = true;
            for (let i = 0; i < W.length; i++) {
              const xx = x + dir.dx * i;
              const yy = y + dir.dy * i;
              if (!inBounds(xx, yy) || grid[yy][xx] !== W[i]) {
                ok = false;
                break;
              }
            }
            if (ok) {
              for (let i = 0; i < W.length; i++) mask.add(`${x + dir.dx * i},${y + dir.dy * i}`);
            }
            // reverse
            ok = true;
            for (let i = 0; i < W.length; i++) {
              const xx = x + dir.dx * i;
              const yy = y + dir.dy * i;
              if (!inBounds(xx, yy) || grid[yy][xx] !== W[W.length - 1 - i]) {
                ok = false;
                break;
              }
            }
            if (ok) {
              for (let i = 0; i < W.length; i++) mask.add(`${x + dir.dx * i},${y + dir.dy * i}`);
            }
          }
        }
      }
    }
    return mask;
  }, [foundWords, grid, words]);

  const allFound = foundWords.length === words.length;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-indigo-50 to-sky-50 text-slate-800 p-4 md:p-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl p-5 bg-white shadow-sm border">
            <h1 className="text-2xl md:text-3xl font-extrabold">Caça‑Palavras Encantado</h1>
            <p className="mt-1 text-sm opacity-80">Ajude o gatinho Léo nessa aventura! Encontre as palavras arrastando uma linha sobre as letras.</p>

            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm">Tema:</span>
              <select
                value={themeKey}
                onChange={(e) => setThemeKey(e.target.value)}
                className="px-3 py-2 rounded-xl border bg-white"
              >
                {Object.keys(THEMES).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <button
                className="ml-auto px-3 py-2 rounded-xl bg-indigo-600 text-white shadow hover:brightness-110"
                onClick={() => setSeed((s) => s + 1)}
                aria-label="Gerar nova grade"
              >
                Nova grade
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-lg">
              <span>⭐</span>
              <span className="font-bold">{stars}</span>
              <span className="text-sm opacity-60">/ {words.length}</span>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-white shadow-sm border">
            <h2 className="font-bold text-xl">História</h2>
            <ol className="mt-2 space-y-2 list-decimal list-inside">
              {story.map((s, i) => (
                <li key={i} className={i === 0 ? "opacity-80" : ""}>
                  {s}
                </li>
              ))}
            </ol>
            {allFound && (
              <div className="mt-3 p-3 rounded-xl bg-green-100 border border-green-300">
                🎉 Parabéns! Você terminou esta fase. Escolha outro tema ou gere uma nova grade para jogar novamente.
              </div>
            )}
          </div>

          <div className="rounded-2xl p-5 bg-white shadow-sm border">
            <h2 className="font-bold text-xl">Palavras</h2>
            <ul className="mt-2 grid grid-cols-2 gap-2">
              {words.map(({ w, emoji }) => {
                const clean = w
                  .normalize("NFD")
                  .replace(/\p{Diacritic}/gu, "")
                  .replace(/\s+/g, "")
                  .toUpperCase();
                const done = foundWords.includes(clean);
                return (
                  <li
                    key={w}
                    className={
                      "flex items-center gap-2 p-2 rounded-xl border " +
                      (done ? "bg-green-50 border-green-300 line-through" : "bg-white")
                    }
                  >
                    <span className="text-xl" aria-hidden>{emoji}</span>
                    <span className="font-semibold uppercase">{w}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Board */}
        <main className="lg:col-span-3">
          <div className="rounded-2xl p-4 md:p-6 bg-white shadow-sm border">
            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(2rem, 2.5rem))`, gap: "6px" }}
              onMouseLeave={() => setIsDown(false)}
            >
              {grid.map((row, y) =>
                row.map((ch, x) => {
                  const key = `${x},${y}`;
                  const selected = selectedSet.has(key);
                  const found = foundMask.has(key);
                  return (
                    <Cell
                      key={key}
                      ch={ch}
                      selected={selected}
                      found={found}
                      onMouseDown={() => startSelect(x, y)}
                      onMouseEnter={() => continueSelect(x, y)}
                      onMouseUp={() => endSelect()}
                    />
                  );
                })
              )}
            </div>
            <p className="mt-3 text-sm opacity-70">
              Dica: clique e arraste em linha reta (horizontal, vertical ou diagonal). Funciona no toque também.
            </p>
          </div>

          {/* Acessibilidade: botão para ouvir todas as palavras */}
          <div className="mt-4 flex gap-2">
            <button
              className="px-4 py-2 rounded-xl bg-sky-600 text-white shadow hover:brightness-110"
              onClick={() => {
                for (const { w } of words) speak(w);
              }}
            >
              Ouvir lista de palavras
            </button>
            <button
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white shadow hover:brightness-110"
              onClick={() => {
                setFoundWords([]);
                setStory([theme.intro]);
                setStars(0);
              }}
            >
              Reiniciar fase
            </button>
          </div>
        </main>
      </div>

      <footer className="max-w-5xl mx-auto mt-8 text-center text-xs opacity-70">
        Protótipo educativo — sem anúncios, sem coleta de dados. ✨
      </footer>
    </div>
  );
}
