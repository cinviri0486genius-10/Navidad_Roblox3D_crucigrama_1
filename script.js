// --- 1. DATOS DEL CRUCIGRAMA NAVIDEÑO DE ROBLOX STUDIO (SIN CONFLICTOS) ---
const ROWS = 15;
const COLS = 15;

const wordsData = [
    {
        num: 1,
        word: "TOOLBOX",
        row: 0,
        col: 6,
        dir: "V",
        topic: "Editor",
        clue: "Ventana donde puedes buscar modelos, audios e imágenes creados por la comunidad."
    },
    {
        num: 2,
        word: "LUAU",
        row: 0,
        col: 10,
        dir: "H",
        topic: "Código Luau",
        clue: "Nombre del lenguaje de programación oficial utilizado en Roblox Studio."
    },
    {
        num: 3,
        word: "ANCHOR",
        row: 0,
        col: 12,
        dir: "V",
        topic: "Propiedades",
        clue: "Propiedad que congela una pieza en el aire para que no caiga por la gravedad."
    },
    {
        num: 4,
        word: "WORKSPACE",
        row: 2,
        col: 5,
        dir: "H",
        topic: "Servicios",
        clue: "Servicio principal donde se muestran todos los objetos 3D visibles del juego."
    },
    {
        num: 5,
        word: "PART",
        row: 2,
        col: 10,
        dir: "V",
        topic: "Construcción",
        clue: "Bloque o pieza básica 3D (cubo, esfera, cilindro) para construir mundos."
    },
    {
        num: 6,
        word: "LOCALSCRIPT",
        row: 7,
        col: 0,
        dir: "H",
        topic: "Código Luau",
        clue: "Tipo de script que se ejecuta únicamente en el dispositivo del jugador (cliente)."
    },
    {
        num: 7,
        word: "SCRIPT",
        row: 7,
        col: 5,
        dir: "V",
        topic: "Código Luau",
        clue: "Objeto contenedor donde escribimos instrucciones en lenguaje Luau."
    },
    {
        num: 8,
        word: "TOUCHED",
        row: 7,
        col: 10,
        dir: "V",
        topic: "Eventos",
        clue: "Evento que se dispara cuando una pieza entra en contacto con otro objeto."
    },
    {
        num: 9,
        word: "VECTOR",
        row: 8,
        col: 0,
        dir: "V",
        topic: "Matemáticas",
        clue: "Tipo de dato (Vector3) usado para definir posición o tamaño en 3 ejes (X, Y, Z)."
    },
    {
        num: 10,
        word: "EXPLORER",
        row: 9,
        col: 0,
        dir: "H",
        topic: "Editor",
        clue: "Panel que muestra la lista jerárquica de todos los objetos de tu experiencia."
    },
    {
        num: 11,
        word: "SPAWN",
        row: 11,
        col: 4,
        dir: "H",
        topic: "Construcción",
        clue: "Plataforma donde aparecen los jugadores al entrar al juego o reaparecer."
    },
    {
        num: 12,
        word: "HUMANOID",
        row: 13,
        col: 3,
        dir: "H",
        topic: "Personajes",
        clue: "Objeto especial dentro de un personaje que controla su vida y velocidad."
    }
];

const gridEl = document.getElementById("crossword-grid");
const acrossListEl = document.getElementById("across-clues");
const downListEl = document.getElementById("down-clues");
const activeClueBanner = document.getElementById("active-clue-banner");
const checkBtn = document.getElementById("check-btn");
const hintBtn = document.getElementById("hint-btn");
const resetBtn = document.getElementById("reset-btn");
const winModal = document.getElementById("win-modal");
const playAgainBtn = document.getElementById("play-again-btn");

let cellMap = {};
let currentWord = null;
let currentCell = null;

// --- 2. CONSTRUCCIÓN DEL TABLERO Y PISTAS ---
function initCrossword() {
    gridEl.innerHTML = "";
    acrossListEl.innerHTML = "";
    downListEl.innerHTML = "";
    cellMap = {};
    winModal.classList.add("hidden");

    wordsData.forEach(item => {
        const dr = item.dir === "V" ? 1 : 0;
        const dc = item.dir === "H" ? 1 : 0;

        for (let i = 0; i < item.word.length; i++) {
            const r = item.row + dr * i;
            const c = item.col + dc * i;
            const key = `${r}-${c}`;

            if (!cellMap[key]) {
                cellMap[key] = {
                    row: r,
                    col: c,
                    letter: item.word[i],
                    number: i === 0 ? item.num : null,
                    words: []
                };
            } else if (i === 0 && !cellMap[key].number) {
                cellMap[key].number = item.num;
            }
            cellMap[key].words.push(item);
        }
    });

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const key = `${r}-${c}`;
            const data = cellMap[key];

            if (!data) {
                const empty = document.createElement("div");
                empty.className = "cell-empty";
                gridEl.appendChild(empty);
            } else {
                const box = document.createElement("div");
                box.className = "cell-box";

                if (data.number) {
                    const numSpan = document.createElement("span");
                    numSpan.className = "cell-number";
                    numSpan.textContent = data.number;
                    box.appendChild(numSpan);
                }

                const input = document.createElement("input");
                input.type = "text";
                input.maxLength = 1;
                input.autocomplete = "off";
                input.className = "cell-input";
                input.dataset.row = r;
                input.dataset.col = c;
                input.setAttribute("aria-label", `Fila ${r + 1}, Columna ${c + 1}`);

                input.addEventListener("click", () => handleCellClick(data));
                input.addEventListener("keydown", (e) => handleKeyDown(e, data));
                input.addEventListener("input", (e) => handleInput(e, data));

                box.appendChild(input);
                gridEl.appendChild(box);

                data.box = box;
                data.input = input;
            }
        }
    }

    wordsData.forEach(item => {
        const li = document.createElement("li");
        li.className = "clue-item";
        li.id = `clue-${item.num}-${item.dir}`;
        li.innerHTML = `<span class="clue-badge">${item.num}</span> <strong>[${item.topic}]</strong> ${item.clue}`;
        li.addEventListener("click", () => selectWord(item));

        if (item.dir === "H") {
            acrossListEl.appendChild(li);
        } else {
            downListEl.appendChild(li);
        }
    });

    selectWord(wordsData[0]);
}

function selectWord(wordObj, focusCell = null, shouldScroll = true) {
    const changedWord = currentWord !== wordObj;
    currentWord = wordObj;

    Object.values(cellMap).forEach(cell => {
        cell.box.classList.remove("highlight-word", "active-cell");
    });
    document.querySelectorAll(".clue-item").forEach(el => el.classList.remove("active-clue"));

    const clueEl = document.getElementById(`clue-${wordObj.num}-${wordObj.dir}`);
    if (clueEl) {
        clueEl.classList.add("active-clue");
        if (changedWord && shouldScroll) {
            clueEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }

    activeClueBanner.innerHTML = `<span>${wordObj.num} ${wordObj.dir === "H" ? "Horizontal" : "Vertical"} (${wordObj.topic}): ${wordObj.clue}</span>`;

    const dr = wordObj.dir === "V" ? 1 : 0;
    const dc = wordObj.dir === "H" ? 1 : 0;

    for (let i = 0; i < wordObj.word.length; i++) {
        const r = wordObj.row + dr * i;
        const c = wordObj.col + dc * i;
        const cell = cellMap[`${r}-${c}`];
        if (cell) cell.box.classList.add("highlight-word");
    }

    const targetCell = focusCell || cellMap[`${wordObj.row}-${wordObj.col}`];
    if (targetCell) {
        currentCell = targetCell;
        targetCell.box.classList.add("active-cell");
        targetCell.input.focus();
    }
}
// --- 3. NAVEGACIÓN, VALIDACIÓN Y BOTONES ---
function handleCellClick(cellData) {
    if (currentCell === cellData && cellData.words.length > 1) {
        const nextWord = cellData.words.find(w => w !== currentWord) || cellData.words[0];
        selectWord(nextWord, cellData, true);
    } else {
        const chosenWord = cellData.words.includes(currentWord) ? currentWord : cellData.words[0];
        selectWord(chosenWord, cellData, true);
    }
}

function handleInput(e, cellData) {
    const clean = e.target.value.replace(/[^a-zA-ZñÑ]/g, "").toUpperCase();
    const letter = clean.slice(-1);
    e.target.value = letter;
    cellData.box.classList.remove("correct", "incorrect");

    updateSolvedClues();

    if (letter && currentWord) {
        moveNext(cellData, 1);
    }
}

function handleKeyDown(e, cellData) {
    if (e.key === "Backspace") {
        cellData.box.classList.remove("correct", "incorrect");
        if (cellData.input.value === "") {
            e.preventDefault();
            moveNext(cellData, -1);
        } else {
            cellData.input.value = "";
            updateSolvedClues();
        }
    } else if (e.key === "ArrowRight") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, 0, 1);
    } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, 0, -1);
    } else if (e.key === "ArrowDown") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, 1, 0);
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, -1, 0);
    } else if (/^[a-zA-ZñÑ]$/.test(e.key) && cellData.input.value !== "") {
        // Permite sobrescribir una letra existente y avanzar automáticamente
        e.preventDefault();
        cellData.input.value = e.key.toUpperCase();
        cellData.box.classList.remove("correct", "incorrect");
        updateSolvedClues();
        moveNext(cellData, 1);
    }
}

function moveNext(cellData, step) {
    if (!currentWord) return;
    const dr = currentWord.dir === "V" ? 1 : 0;
    const dc = currentWord.dir === "H" ? 1 : 0;
    const nextR = cellData.row + dr * step;
    const nextC = cellData.col + dc * step;
    const nextCell = cellMap[`${nextR}-${nextC}`];

    if (nextCell && nextCell.words.includes(currentWord)) {
        selectWord(currentWord, nextCell, false);
    }
}

function moveByOffset(r, c, dr, dc) {
    const target = cellMap[`${r + dr}-${c + dc}`];
    if (target) {
        const preferredDir = dc !== 0 ? "H" : "V";
        const wordMatch = target.words.find(w => w.dir === preferredDir) || target.words[0];
        selectWord(wordMatch, target, true);
    }
}

function updateSolvedClues() {
    let allWordsSolved = true;

    wordsData.forEach(item => {
        const dr = item.dir === "V" ? 1 : 0;
        const dc = item.dir === "H" ? 1 : 0;
        let formed = "";

        for (let i = 0; i < item.word.length; i++) {
            const cell = cellMap[`${item.row + dr * i}-${item.col + dc * i}`];
            formed += cell.input.value.toUpperCase();
        }

        const clueEl = document.getElementById(`clue-${item.num}-${item.dir}`);
        if (formed === item.word) {
            clueEl.classList.add("solved-clue");
        } else {
            clueEl.classList.remove("solved-clue");
            allWordsSolved = false;
        }
    });

    if (allWordsSolved) {
        Object.values(cellMap).forEach(cell => cell.box.classList.add("correct"));
        setTimeout(() => winModal.classList.remove("hidden"), 450);
    }
}

checkBtn.addEventListener("click", () => {
    Object.values(cellMap).forEach(cell => {
        const val = cell.input.value.toUpperCase();
        cell.box.classList.remove("correct", "incorrect");
        if (val !== "") {
            if (val === cell.letter) {
                cell.box.classList.add("correct");
            } else {
                cell.box.classList.add("incorrect");
            }
        }
    });
});

hintBtn.addEventListener("click", () => {
    if (!currentCell) return;
    currentCell.input.value = currentCell.letter;
    currentCell.box.classList.remove("incorrect");
    currentCell.box.classList.add("correct");
    updateSolvedClues();
    moveNext(currentCell, 1);
});

resetBtn.addEventListener("click", initCrossword);
playAgainBtn.addEventListener("click", initCrossword);

// --- 4. EFECTO DE NIEVE CAYENDO ---
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");

let width, height;
let snowflakes = [];

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createSnowflakes() {
    const count = 100;
    snowflakes = [];
    for (let i = 0; i < count; i++) {
        snowflakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 3.5 + 1.5,
            speedY: Math.random() * 1.4 + 0.5,
            speedX: Math.random() * 0.7 - 0.35,
            opacity: Math.random() * 0.7 + 0.3
        });
    }
}

function drawSnowflakes() {
    ctx.clearRect(0, 0, width, height);
    snowflakes.forEach(flake => {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.fill();

        flake.y += flake.speedY;
        flake.x += flake.speedX;

        if (flake.y > height) {
            flake.y = -5;
            flake.x = Math.random() * width;
        }
        if (flake.x > width) flake.x = 0;
        if (flake.x < 0) flake.x = width;
    });
    requestAnimationFrame(drawSnowflakes);
}

createSnowflakes();
drawSnowflakes();
initCrossword();
