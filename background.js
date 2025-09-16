const canvas = document.getElementById('background-canvas');
const ctx = canvas.getContext('2d');

let animationFrameId;
let currentState = 'matrix'; // 'matrix', 'noise', 'image'
let stateChangeTimer;
let glitchInterval;

// --- 이미지 로드 ---
const bgImage = new Image();
// 'images/my_background.png' 부분을 실제 파일 경로와 이름으로 변경하세요.
bgImage.src = 'ill.jpg'; 
let imageLoaded = false;
bgImage.onload = () => {
    imageLoaded = true;
};

// --- 공통 변수 ---
let columns;
let drops = [];
const fontSize = 16;

// --- 효과 설정 ---
const matrixChars = '01';
let noiseDuration = 60;
let noiseCounter = 0;
let imageAlpha = 0;
let isGlitching = false;
let glitchCounter = 0;
const glitchDuration = 10;
let scanlineOffset = 0; // 스캔라인 애니메이션 오프셋

function setupCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // 캔버스 초기화 시 검은색으로 채움
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    columns = canvas.width / fontSize;
    drops = [];
    for (let x = 0; x < columns; x++) {
        drops[x] = 1;
    }
}

function drawMatrix() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'; // 검은색 배경 (트레일 효과)
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00e5ff';
    ctx.font = fontSize + 'px Fira Code';
    for (let i = 0; i < drops.length; i++) {
        const text = matrixChars.charAt(Math.floor(Math.random() * matrixChars.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}

function drawNoise() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
        const randomColor = Math.floor(Math.random() * 255);
        data[i] = data[i + 1] = data[i + 2] = randomColor;
        data[i + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
    noiseCounter++;
}

function drawImageWithFadeIn() {
    ctx.fillStyle = '#000000'; // 검은색 배경
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!imageLoaded) return;
    if (imageAlpha < 1) imageAlpha += 0.01;
    ctx.globalAlpha = imageAlpha;
    const hRatio = canvas.width / bgImage.width;
    const vRatio = canvas.height / bgImage.height;
    const ratio = Math.min(hRatio, vRatio);
    const centerShiftX = (canvas.width - bgImage.width * ratio) / 2;
    const centerShiftY = (canvas.height - bgImage.height * ratio) / 2;
    ctx.drawImage(bgImage, 0, 0, bgImage.width, bgImage.height, centerShiftX, centerShiftY, bgImage.width * ratio, bgImage.height * ratio);
    ctx.globalAlpha = 1.0;
}

function applyScanlines() {
    ctx.fillStyle = 'rgba(0, 229, 255, 0.07)';
    // scanlineOffset을 사용하여 y 위치를 계속 변경
    for (let y = 0; y < canvas.height; y++) {
        if ((y + scanlineOffset) % 4 < 2) { // 2px 그리고 2px 건너뛰는 패턴
            ctx.fillRect(0, y, canvas.width, 1);
        }
    }
}

function applyGlitch() {
    if (!isGlitching) return;
    for (let i = 0; i < 5; i++) {
        const y = Math.random() * canvas.height;
        const h = Math.random() * 30 + 1;
        const xOffset = (Math.random() - 0.5) * 60;
        const imageData = ctx.getImageData(0, y, canvas.width, h);
        ctx.clearRect(0, y, canvas.width, h);
        ctx.putImageData(imageData, xOffset, y);
    }
    glitchCounter++;
    if (glitchCounter >= glitchDuration) {
        isGlitching = false;
    }
}

function animate() {
    switch (currentState) {
        case 'matrix':
            drawMatrix();
            break;
        case 'noise':
            drawNoise();
            if (noiseCounter >= noiseDuration) currentState = 'image';
            break;
        case 'image':
            drawImageWithFadeIn();
            break;
    }
    applyScanlines();
    applyGlitch();

    // 스캔라인 오프셋 업데이트로 애니메이션 효과 생성
    scanlineOffset = (scanlineOffset + 0.5) % 4;

    animationFrameId = requestAnimationFrame(animate);
}

function startAnimation() {
    clearTimeout(stateChangeTimer);
    cancelAnimationFrame(animationFrameId);
    clearInterval(glitchInterval);

    currentState = 'matrix';
    noiseCounter = 0;
    imageAlpha = 0;
    isGlitching = false;
    scanlineOffset = 0;
    
    setupCanvas();
    animate();

    stateChangeTimer = setTimeout(() => {
        currentState = 'noise';
    }, 4000);

    glitchInterval = setInterval(() => {
        isGlitching = true;
        glitchCounter = 0;
    }, 5000);
}

startAnimation();
window.addEventListener('resize', startAnimation);