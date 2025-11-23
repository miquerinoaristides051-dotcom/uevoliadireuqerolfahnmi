/* Cryptex:
   - Arrasto suave
   - Sem inércia
   - Snap suave na letra mais próxima ao soltar
   - Letra central destacada (focus)
*/

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
const rotateSound = new Audio("click.mp3");
rotateSound.volume = 0.25;
const snapSound = new Audio("click.mp3");
snapSound.volume = 0.45; 
const RINGS = [];
const REPEATS = 40;
const SLOT_H = 40;
const RING_COUNT = 6;

const container = document.getElementById("cryptex");

function createRing(i) {
    const ring = document.createElement("div");
    ring.className = "ring";

    const inner = document.createElement("div");
    inner.className = "inner";

    const sequence = [];
    for (let r = 0; r < REPEATS; r++) sequence.push(...LETTERS);

    sequence.forEach((ch) => {
        const el = document.createElement("div");
        el.className = "letter";
        el.textContent = ch;
        inner.appendChild(el);
    });

    ring.appendChild(inner);
    container.appendChild(ring);

    const ringRect = {
        width: parseInt(getComputedStyle(document.documentElement).getPropertyValue("--ring-w")) || 90,
        height: parseInt(getComputedStyle(document.documentElement).getPropertyValue("--ring-h")) || 260
    };

    const centerOffset = Math.round(ringRect.height / 2 - SLOT_H / 2);

    const seqLen = sequence.length;
    const base = Math.floor(seqLen / 2) + Math.floor(Math.random() * LETTERS.length);

    const state = { ring, inner, sequence, seqLen, posIndex: base, centerOffset, lastCenterIndex:Math.round(base) };

    renderState(state);

    let pointerDown = false;
    let startY = 0;
    let startPos = 0;

    const onPointerDown = (e) => {
        pointerDown = true;

        const y = e.touches ? e.touches[0].clientY : e.clientY;
        startY = y;
        startPos = state.posIndex;

        e.preventDefault();
    };

    // Pointer Move — SUAVE, sem inércia
    const onPointerMove = (e) => {
        if (!pointerDown) return;

        e.preventDefault();
        e.stopPropagation();

        const y = e.touches ? e.touches[0].clientY : e.clientY;
        const dy = y - startY;

        state.posIndex = startPos - dy / SLOT_H;

        renderState(state);

        const currentCenterIndex = Math.round(state.posIndex);

        if (currentCenterIndex !== state.lastCenterIndex) {
            rotateSound.currentTime = 0;
            rotateSound.play();
            state.lastCenterIndex = currentCenterIndex;
       }
    };

    // SNAP SUAVE para a letra mais próxima
    function snapToNearest() {
        let target = Math.round(state.posIndex);

        target = ((target % state.seqLen) + state.seqLen) % state.seqLen;

        state.inner.style.transition = "transform 0.09s ease-out";

        state.posIndex = target;
        renderState(state);

        snapSound.currentTime = 0;
        snapSound.play();

        setTimeout(() => {
            state.inner.style.transition = "none";
        }, 100);
    }

    // Pointer Up — apenas SNAPPING
    const onPointerUp = () => {
        if (!pointerDown) return;
        pointerDown = false;
        snapToNearest();
    };

    // Eventos
    ring.addEventListener("mousedown", onPointerDown);
    ring.addEventListener("touchstart", onPointerDown, { passive: false });

    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("touchmove", onPointerMove, { passive: false });

    window.addEventListener("mouseup", onPointerUp);
    window.addEventListener("touchend", onPointerUp);

    RINGS.push(state);
}

// Renderização do estado
function renderState(state) {
    const y = state.centerOffset - state.posIndex * SLOT_H;
    state.inner.style.transform = `translateY(${y}px)`;

    const nodes = state.inner.children;
    for (let k = 0; k < nodes.length; k++)
        nodes[k].classList.remove("focus");

    const nodeIndex = ((state.posIndex % state.seqLen) + state.seqLen) % state.seqLen;

    if (nodes[nodeIndex]) nodes[nodeIndex].classList.add("focus");
}

// Letra central de cada anel
function getCenteredLetter(i) {
    const state = RINGS[i];
    const nodeIndex = ((state.posIndex % state.seqLen) + state.seqLen) % state.seqLen;
    return state.sequence[nodeIndex];
}

// Verificação
function checkPass() {
    let code = "";
    for (let i = 0; i < RING_COUNT; i++) code += getCenteredLetter(i);

    if (code === "ILOVEU") {

    const wrap = document.querySelector('.cryptex-wrap');
    wrap.classList.add("fade-out");

    const bg = document.querySelector('.bg-overlay');
    if (bg) bg.classList.add("fade-out");

    setTimeout(() => {
        window.location = "success.html";
    }, 1000);

    } else {
        container.animate(
            [
                { transform: "translateY(0)" },
                { transform: "translateY(-6px)" },
                { transform: "translateY(0)" }
            ],
            { duration: 300 }
        );
    }
}

document.getElementById("verify").addEventListener("click", checkPass);

// Criar todos os anéis
for (let i = 0; i < RING_COUNT; i++) createRing(i);
