const audio = document.getElementById('myAudio');
const playBtn = document.getElementById('playBtn');
const progressBar = document.getElementById('progressBar');
const progressContainer = document.getElementById('progressContainer');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const lyricsPanel = document.getElementById('lyricsPanel');

// 1. Background Particles
function initBackground() {
    const icons = ['🤙', '✨', '💜', '💖', '🤝', '🌸'];
    for (let i = 0; i < 15; i++) {
        const floaty = document.createElement('div');
        floaty.innerText = icons[Math.floor(Math.random() * icons.length)];
        floaty.style.cssText = `position:absolute; left:${Math.random()*100}vw; top:${Math.random()*100}vh; opacity:0.3; font-size:24px; z-index:1; pointer-events:none;`;
        floaty.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-30px)' }, { transform: 'translateY(0)' }], { duration: 3000 + Math.random() * 2000, iterations: Infinity });
        document.body.appendChild(floaty);
    }
}
initBackground();

// 2. STAGE 1: Hand Sliding Logic
const handLeft = document.getElementById('hand-left');
const handRight = document.getElementById('hand-right');
const promiseZone = document.getElementById('promise-zone');

let handDragging = false;
let handStartX;
let isUnlocked = false;
let handOffset = 10; 

function onHandStart(e) {
    if (isUnlocked) return;
    if (e.target === handLeft || e.target === handRight) {
        handDragging = true;
        handStartX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    }
}

// 3. STAGE 2: Spotify-Style Scrubbing Logic
let timelineDragging = false;

function updateTimeline(e) {
    const rect = progressContainer.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX);
    const pos = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    
    // Update visual bar immediately for smoothness
    progressBar.style.width = (pos * 100) + '%';
    
    if (audio.duration) {
        audio.currentTime = pos * audio.duration;
    }
}

// Global Move Handler (Handles both Hands and Music Timeline)
function handleMove(e) {
    if (handDragging && !isUnlocked) {
        const x = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const delta = x - handStartX;
        const movePercent = (delta / promiseZone.offsetWidth) * 100;
        
        handOffset = Math.max(0, handOffset + Math.abs(movePercent));
        handLeft.style.left = `${handOffset}%`;
        handRight.style.right = `${handOffset}%`;
        handStartX = x;

        // Invisible Box Collision
        const boxLeft = handLeft.getBoundingClientRect();
        const boxRight = handRight.getBoundingClientRect();
        if (boxLeft.right >= boxRight.left) {
            isUnlocked = true;
            handDragging = false;
            unlock();
        }
    }

    if (timelineDragging) {
        if (e.type === 'touchmove') e.preventDefault();
        updateTimeline(e);
    }
}

// Event Listeners
document.addEventListener('mousedown', onHandStart);
document.addEventListener('touchstart', onHandStart, {passive: false});

progressContainer.addEventListener('mousedown', (e) => { timelineDragging = true; updateTimeline(e); });
progressContainer.addEventListener('touchstart', (e) => { timelineDragging = true; updateTimeline(e); }, {passive: false});

document.addEventListener('mousemove', handleMove);
document.addEventListener('touchmove', handleMove, {passive: false});

document.addEventListener('mouseup', () => { handDragging = false; timelineDragging = false; });
document.addEventListener('touchend', () => { handDragging = false; timelineDragging = false; });

// 4. Transition Logic
function unlock() {
    const s1 = document.getElementById('stage1');
    handLeft.classList.add('glow');
    handRight.classList.add('glow');
    
    for(let i=0; i<15; i++) createHeart(true);
    s1.style.transition = 'opacity 0.4s ease-out';
    s1.style.opacity = '0';
    
    setTimeout(() => {
        s1.classList.add('hidden');
        document.getElementById('stage2').classList.remove('hidden');
        setInterval(() => createHeart(false), 600);
    }, 400);
}

function createHeart(isBurst) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.innerHTML = Math.random() > 0.5 ? '🤙' : '💜';
    heart.style.left = Math.random() * 100 + 'vw';
    const duration = isBurst ? (Math.random() * 1 + 1) : 3;
    heart.style.animationDuration = duration + 's';
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000);
}

// 5. Audio Player Interface
playBtn.addEventListener('click', () => {
    if (audio.paused) { audio.play(); playBtn.innerText = '⏸'; }
    else { audio.pause(); playBtn.innerText = '▶'; }
});

audio.addEventListener('timeupdate', () => {
    // Only update progress bar if the user isn't currently dragging it
    if (!timelineDragging) {
        const pct = (audio.currentTime / audio.duration) * 100;
        progressBar.style.width = pct + '%';
        currentTimeEl.innerText = formatTime(audio.currentTime);
        if(audio.duration) durationEl.innerText = formatTime(audio.duration);
    }
});

function formatTime(t) {
    const m = Math.floor(t / 60); const s = Math.floor(t % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function toggleLyrics() {
    lyricsPanel.classList.toggle('open');
    document.getElementById('lyricsToggleBtn').innerText = lyricsPanel.classList.contains('open') ? 'Hide Lyrics' : 'Show Lyrics';
}