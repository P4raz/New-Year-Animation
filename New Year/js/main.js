
/* =====================================================
   THE WORLD'S BIGGEST NEW YEAR CELEBRATION - 2027
   Main Animation Engine
   HTML5 Canvas / Vanilla JavaScript
===================================================== */

const canvas = document.getElementById("worldCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const introOverlay = document.getElementById("introOverlay");

const sceneInformation = document.getElementById("sceneInformation");
const sceneLocation = document.getElementById("sceneLocation");
const sceneTitle = document.getElementById("sceneTitle");
const sceneDescription = document.getElementById("sceneDescription");

const countdownOverlay = document.getElementById("countdownOverlay");
const countdownNumber = document.getElementById("countdownNumber");

const finalOverlay = document.getElementById("finalOverlay");

const timelineContainer = document.getElementById("timelineContainer");
const timelineProgress = document.getElementById("timelineProgress");
const timelineScene = document.getElementById("timelineScene");
const timeDisplay = document.getElementById("timeDisplay");

const playPauseButton = document.getElementById("playPauseButton");
const playPauseIcon = document.getElementById("playPauseIcon");
const playPauseText = document.getElementById("playPauseText");
const restartButton = document.getElementById("restartButton");

const DURATION = 60;

let width = 0;
let height = 0;
let dpr = 1;

let started = false;
let playing = false;
let elapsed = 0;
let lastFrame = 0;

let previousScene = -1;
let lastCountdown = -1;

let stars = [];
let fireworks = [];
let particles = [];
let cityLights = [];

let animationFrame = null;

const random = (min, max) =>
    Math.random() * (max - min) + min;

const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

const easeInOut = (t) =>
    t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;

const smoothStep = (a, b, t) => {
    const x = clamp((t - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
};


/* =====================================================
   CANVAS SETUP
===================================================== */

function resizeCanvas() {

    width = window.innerWidth;
    height = window.innerHeight;

    dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createStars();
    createCityLights();

}

window.addEventListener("resize", resizeCanvas);


/* =====================================================
   STARS
===================================================== */

function createStars() {

    stars = [];

    const count = Math.min(
        180,
        Math.floor((width * height) / 7000)
    );

    for (let i = 0; i < count; i++) {

        stars.push({
            x: random(0, width),
            y: random(0, height),
            radius: random(0.4, 1.8),
            alpha: random(0.2, 0.9),
            speed: random(0.5, 2)
        });

    }

}

function drawStars(time) {

    stars.forEach(star => {

        const twinkle =
            0.5 + Math.sin(time * star.speed + star.x) * 0.35;

        ctx.globalAlpha = star.alpha * twinkle;

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    ctx.globalAlpha = 1;

}


/* =====================================================
   BACKGROUND
===================================================== */

function drawSpace(time) {

    const gradient = ctx.createLinearGradient(
        0, 0, width, height
    );

    gradient.addColorStop(0, "#030716");
    gradient.addColorStop(0.5, "#08152e");
    gradient.addColorStop(1, "#030817");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Atmospheric blue glow

    const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        10,
        width * 0.5,
        height * 0.45,
        width * 0.7
    );

    glow.addColorStop(0, "rgba(25, 73, 145, 0.18)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    drawStars(time);

}


/* =====================================================
   EARTH RENDERING
===================================================== */

function drawEarth(time, scale = 1, centerX = 0.5, centerY = 0.53) {

    const baseRadius = Math.min(width, height) * 0.31;
    const radius = baseRadius * scale;

    const x = width * centerX;
    const y = height * centerY;

    // Outer atmospheric glow

    const atmosphere = ctx.createRadialGradient(
        x, y, radius * 0.75,
        x, y, radius * 1.4
    );

    atmosphere.addColorStop(0, "rgba(36, 140, 255, 0.2)");
    atmosphere.addColorStop(0.65, "rgba(36, 140, 255, 0.08)");
    atmosphere.addColorStop(1, "rgba(36, 140, 255, 0)");

    ctx.fillStyle = atmosphere;

    ctx.beginPath();
    ctx.arc(x, y, radius * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Planet surface

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.clip();

    const ocean = ctx.createLinearGradient(
        x - radius,
        y - radius,
        x + radius,
        y + radius
    );

    ocean.addColorStop(0, "#123c75");
    ocean.addColorStop(0.45, "#07509b");
    ocean.addColorStop(1, "#010e2b");

    ctx.fillStyle = ocean;
    ctx.fillRect(
        x - radius,
        y - radius,
        radius * 2,
        radius * 2
    );

    // Continental land shapes

    const land = ctx.createLinearGradient(
        x - radius,
        y - radius,
        x + radius,
        y + radius
    );

    land.addColorStop(0, "#4b9c69");
    land.addColorStop(0.5, "#397f54");
    land.addColorStop(1, "#205d43");

    ctx.fillStyle = land;

    const continent = (points) => {

        ctx.beginPath();

        points.forEach((point, i) => {

            const px = x + point[0] * radius;
            const py = y + point[1] * radius;

            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }

        });

        ctx.closePath();
        ctx.fill();

    };

    // North America

    continent([
        [-0.88, -0.58],
        [-0.68, -0.79],
        [-0.40, -0.73],
        [-0.24, -0.56],
        [-0.36, -0.35],
        [-0.52, -0.28],
        [-0.61, -0.05],
        [-0.78, -0.18],
        [-0.91, -0.39]
    ]);

    // South America

    continent([
        [-0.47, -0.08],
        [-0.28, -0.05],
        [-0.22, 0.19],
        [-0.33, 0.42],
        [-0.40, 0.76],
        [-0.53, 0.51],
        [-0.58, 0.18]
    ]);

    // Europe and Africa

    continent([
        [-0.06, -0.65],
        [0.17, -0.72],
        [0.38, -0.57],
        [0.28, -0.36],
        [0.12, -0.34],
        [0.05, -0.12],
        [-0.12, -0.18],
        [-0.20, -0.42]
    ]);

    // Africa

    continent([
        [-0.12, -0.12],
        [0.15, -0.20],
        [0.28, 0.04],
        [0.20, 0.35],
        [0.04, 0.68],
        [-0.12, 0.42],
        [-0.25, 0.13]
    ]);

    // Asia

    continent([
        [0.20, -0.69],
        [0.59, -0.73],
        [0.87, -0.48],
        [0.77, -0.17],
        [0.54, -0.08],
        [0.40, -0.31],
        [0.24, -0.24],
        [0.10, -0.46]
    ]);

    // Australia

    continent([
        [0.50, 0.40],
        [0.74, 0.32],
        [0.87, 0.48],
        [0.72, 0.65],
        [0.53, 0.60]
    ]);

    // City lights

    const lights = [
        [-0.65, -0.45],
        [-0.52, -0.33],
        [-0.36, -0.55],
        [-0.31, -0.28],
        [-0.05, -0.52],
        [0.08, -0.43],
        [0.16, -0.28],
        [0.35, -0.47],
        [0.49, -0.34],
        [0.63, -0.24],
        [0.72, -0.43],
        [0.60, 0.43],
        [0.07, 0.17],
        [-0.42, 0.22]
    ];

    lights.forEach((light, index) => {

        const lx = x + light[0] * radius;
        const ly = y + light[1] * radius;

        ctx.globalAlpha =
            0.45 + Math.sin(time * 2 + index) * 0.2;

        ctx.fillStyle = "#ffe4a0";

        ctx.beginPath();

        ctx.arc(
            lx,
            ly,
            Math.max(1, radius * 0.009),
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    ctx.globalAlpha = 1;

    // Night-side shadow

    const shadow = ctx.createLinearGradient(
        x - radius * 0.2,
        y,
        x + radius,
        y
    );

    shadow.addColorStop(0, "rgba(0,0,0,0)");
    shadow.addColorStop(0.5, "rgba(0,5,20,0.2)");
    shadow.addColorStop(1, "rgba(0,0,12,0.85)");

    ctx.fillStyle = shadow;
    ctx.fillRect(
        x - radius,
        y - radius,
        radius * 2,
        radius * 2
    );

    ctx.restore();

    // Planet outline

    ctx.strokeStyle = "rgba(91, 177, 255, 0.65)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Atmosphere ring

    ctx.strokeStyle = "rgba(92, 185, 255, 0.18)";
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
    ctx.stroke();

}


/* =====================================================
   CITY LIGHTS AND SKYLINES
===================================================== */

function createCityLights() {

    cityLights = [];

    for (let i = 0; i < 110; i++) {

        cityLights.push({
            x: random(0, 1),
            y: random(0.7, 0.94),
            alpha: random(0.2, 0.9),
            size: random(1, 3)
        });

    }

}

const citySettings = {

    newyork: {
        name: "NEW YORK CITY",
        sky: "#101b36",
        building: "#101b2c",
        accent: "#ffd48b",
        height: 0.55
    },

    london: {
        name: "LONDON",
        sky: "#111c35",
        building: "#172033",
        accent: "#e8c58d",
        height: 0.48
    },

    tokyo: {
        name: "TOKYO",
        sky: "#0b1530",
        building: "#101d38",
        accent: "#ff5bbd",
        height: 0.65
    }
};


function drawCity(city, time, intensity = 1) {

    const config = citySettings[city];

    const horizon = height * 0.79;

    // Sky

    const sky = ctx.createLinearGradient(
        0, 0, 0, height
    );

    sky.addColorStop(0, config.sky);
    sky.addColorStop(0.65, "#172c4b");
    sky.addColorStop(1, "#030713");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Atmospheric horizon glow

    const glow = ctx.createRadialGradient(
        width * 0.5,
        horizon,
        5,
        width * 0.5,
        horizon,
        width * 0.65
    );

    glow.addColorStop(
        0,
        city === "tokyo"
            ? "rgba(255, 58, 173, 0.2)"
            : "rgba(255, 173, 86, 0.16)"
    );

    glow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    drawStars(time);

    // Moon

    ctx.fillStyle = "rgba(255, 239, 204, 0.85)";
    ctx.shadowColor = "#fff1cc";
    ctx.shadowBlur = 25;

    ctx.beginPath();

    ctx.arc(
        width * 0.8,
        height * 0.17,
        Math.max(9, width * 0.009),
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;

    // Distant buildings

    const buildingWidth = Math.max(30, width / 18);

    for (let i = 0; i < 24; i++) {

        const bx = i * buildingWidth - 10;

        const bh =
            height * (0.12 + ((i * 37) % 13) / 35);

        const bw = buildingWidth * 0.9;

        ctx.fillStyle = i % 3 === 0
            ? "#1b2a43"
            : config.building;

        ctx.fillRect(
            bx,
            horizon - bh,
            bw,
            bh + height
        );

        // Windows

        for (
            let wx = bx + 7;
            wx < bx + bw - 4;
            wx += 12
        ) {

            for (
                let wy = horizon - bh + 10;
                wy < horizon - 5;
                wy += 16
            ) {

                if (Math.random() > 0.985) continue;

                ctx.fillStyle =
                    city === "tokyo"
                        ? "rgba(255, 88, 196, 0.85)"
                        : "rgba(255, 219, 145, 0.75)";

                ctx.globalAlpha =
                    0.5 + Math.sin(time * 2 + wx + wy) * 0.2;

                ctx.fillRect(wx, wy, 4, 6);

            }

        }

        ctx.globalAlpha = 1;

    }

    // Main landmark buildings

    if (city === "newyork") {
        drawNewYorkLandmarks(horizon, time);
    }

    if (city === "london") {
        drawLondonLandmarks(horizon, time);
    }

    if (city === "tokyo") {
        drawTokyoLandmarks(horizon, time);
    }

    // Foreground

    const ground = ctx.createLinearGradient(
        0, horizon, 0, height
    );

    ground.addColorStop(0, "#0a1525");
    ground.addColorStop(1, "#02050d");

    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, width, height - horizon);

    // Ground lights

    cityLights.forEach(light => {

        ctx.globalAlpha = light.alpha * intensity;

        ctx.fillStyle = config.accent;

        ctx.beginPath();

        ctx.arc(
            light.x * width,
            light.y * height,
            light.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    ctx.globalAlpha = 1;

    drawCrowd(time, horizon);

}


/* =====================================================
   CITY LANDMARKS
===================================================== */

function drawNewYorkLandmarks(horizon, time) {

    const x = width * 0.5;

    // Empire State-style tower

    ctx.fillStyle = "#26364e";

    ctx.fillRect(
        x - 35,
        horizon - height * 0.48,
        70,
        height * 0.48
    );

    ctx.fillRect(
        x - 19,
        horizon - height * 0.56,
        38,
        height * 0.08
    );

    ctx.beginPath();

    ctx.moveTo(x - 19, horizon - height * 0.56);
    ctx.lineTo(x, horizon - height * 0.68);
    ctx.lineTo(x + 19, horizon - height * 0.56);

    ctx.fill();

    ctx.strokeStyle = "#d7b97b";
    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(x, horizon - height * 0.68);
    ctx.lineTo(x, horizon - height * 0.73);

    ctx.stroke();

    // Tower windows

    for (let y = horizon - height * 0.46; y < horizon - 10; y += 18) {

        ctx.fillStyle = "#ffd78c";

        ctx.fillRect(x - 20, y, 5, 7);
        ctx.fillRect(x + 15, y, 5, 7);

    }

    // Building highlights

    ctx.strokeStyle = "rgba(255,220,150,0.25)";
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(width, horizon);
    ctx.stroke();

}


function drawLondonLandmarks(horizon, time) {

    const x = width * 0.5;

    // Clock tower

    const towerWidth = Math.max(55, width * 0.055);
    const towerHeight = height * 0.42;

    ctx.fillStyle = "#8b735a";

    ctx.fillRect(
        x - towerWidth / 2,
        horizon - towerHeight,
        towerWidth,
        towerHeight
    );

    // Tower roof

    ctx.fillStyle = "#c1a77d";

    ctx.beginPath();

    ctx.moveTo(x - towerWidth / 2 - 8, horizon - towerHeight);
    ctx.lineTo(x, horizon - towerHeight - 65);
    ctx.lineTo(x + towerWidth / 2 + 8, horizon - towerHeight);

    ctx.fill();

    // Clock face

    const clockY = horizon - towerHeight * 0.78;

    ctx.fillStyle = "#fff0c9";

    ctx.beginPath();
    ctx.arc(x, clockY, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#433a2c";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(x, clockY, 17, 0, Math.PI * 2);
    ctx.stroke();

    // Clock hands

    ctx.beginPath();

    ctx.moveTo(x, clockY);
    ctx.lineTo(x, clockY - 10);

    ctx.moveTo(x, clockY);
    ctx.lineTo(x + 8, clockY + 3);

    ctx.stroke();

    // Additional tower details

    ctx.fillStyle = "#b49a70";

    ctx.fillRect(
        x - towerWidth / 2 - 8,
        horizon - 12,
        towerWidth + 16,
        12
    );

}


function drawTokyoLandmarks(horizon, time) {

    const x = width * 0.5;

    // Tokyo-style illuminated tower

    ctx.fillStyle = "#dd634b";

    ctx.fillRect(
        x - 10,
        horizon - height * 0.55,
        20,
        height * 0.55
    );

    ctx.beginPath();

    ctx.moveTo(x - 10, horizon - height * 0.55);
    ctx.lineTo(x, horizon - height * 0.7);
    ctx.lineTo(x + 10, horizon - height * 0.55);

    ctx.fill();

    // Crossbars

    ctx.strokeStyle = "#e6a36b";
    ctx.lineWidth = 3;

    for (let i = 1; i <= 4; i++) {

        const y = horizon - height * (0.13 + i * 0.09);

        ctx.beginPath();

        ctx.moveTo(x - i * 12, y);
        ctx.lineTo(x + i * 12, y);

        ctx.stroke();

    }

    // Neon signage

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ff4ec7";

    ctx.fillStyle = "#ff4ec7";

    ctx.fillRect(
        x - width * 0.28,
        horizon - height * 0.25,
        width * 0.09,
        5
    );

    ctx.shadowBlur = 0;

}


/* =====================================================
   CROWD SILHOUETTES
===================================================== */

function drawCrowd(time, horizon) {

    const people = Math.min(
        85,
        Math.floor(width / 13)
    );

    for (let i = 0; i < people; i++) {

        const x = (i / people) * width;

        const variation = Math.sin(i * 12.4) * 8;

        const groundY = horizon + 12 + variation;

        const personHeight = 22 + (i % 5) * 4;

        const headRadius = 4 + (i % 3);

        ctx.fillStyle =
            i % 5 === 0
                ? "#182439"
                : "#050a14";

        // Body

        ctx.beginPath();

        ctx.ellipse(
            x,
            groundY - personHeight / 2,
            6,
            personHeight / 2,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Head

        ctx.beginPath();

        ctx.arc(
            x,
            groundY - personHeight - headRadius,
            headRadius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Raised arms

        const raise = Math.sin(time * 2 + i) > 0.5;

        if (raise) {

            ctx.strokeStyle = "#050a14";
            ctx.lineWidth = 4;

            ctx.beginPath();

            ctx.moveTo(x - 4, groundY - personHeight + 5);
            ctx.lineTo(x - 13, groundY - personHeight - 7);

            ctx.moveTo(x + 4, groundY - personHeight + 5);
            ctx.lineTo(x + 13, groundY - personHeight - 7);

            ctx.stroke();

        }

    }

}


/* =====================================================
   FIREWORK PARTICLE SYSTEM
===================================================== */

const fireworkColors = [
    "#ffcf72",
    "#ff5577",
    "#64d9ff",
    "#ffffff",
    "#a88aff",
    "#7dffbd",
    "#ff8bdb"
];


function launchFirework(x, y, color) {

    const particleCount = Math.floor(random(35, 65));

    if (particles.length > 1600) {
        particles.splice(0, 500);
    }

    for (let i = 0; i < particleCount; i++) {

        const angle =
            (Math.PI * 2 * i) / particleCount;

        const velocity = random(1.2, 5.5);

        particles.push({

            x,
            y,

            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,

            alpha: 1,

            radius: random(1.2, 3),

            color: color || fireworkColors[
                Math.floor(random(0, fireworkColors.length))
            ],

            gravity: 0.045,
            decay: random(0.009, 0.018)

        });

    }

}


function updateFireworks(delta) {

    const step = Math.min(delta / 16.67, 2);

    particles.forEach(particle => {

        particle.x += particle.vx * step;
        particle.y += particle.vy * step;

        particle.vy += particle.gravity * step;

        particle.vx *= 0.992;
        particle.vy *= 0.992;

        particle.alpha -= particle.decay * step;

    });

    particles = particles.filter(
        particle => particle.alpha > 0
    );

}


function drawFireworks() {

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    particles.forEach(particle => {

        ctx.globalAlpha = Math.max(0, particle.alpha);

        ctx.fillStyle = particle.color;

        ctx.shadowBlur = 12;
        ctx.shadowColor = particle.color;

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    ctx.restore();

    ctx.globalAlpha = 1;

}


function automaticFireworks(intensity = 1) {

    if (Math.random() < 0.07 * intensity) {

        launchFirework(
            random(width * 0.12, width * 0.88),
            random(height * 0.12, height * 0.55)
        );

    }

}


/* =====================================================
   GLOBAL SCENES
===================================================== */

const scenes = [

    {
        start: 0,
        end: 8,
        location: "PLANET EARTH",
        title: "ONE WORLD",
        description: "A new beginning is approaching.",
        timeline: "OUR PLANET"
    },

    {
        start: 8,
        end: 15,
        location: "UNITED STATES",
        title: "NEW YORK",
        description: "The city that never sleeps prepares for a new beginning.",
        timeline: "NEW YORK"
    },

    {
        start: 15,
        end: 22,
        location: "UNITED KINGDOM",
        title: "LONDON",
        description: "Across the Atlantic, the anticipation continues.",
        timeline: "LONDON"
    },

    {
        start: 22,
        end: 30,
        location: "JAPAN",
        title: "TOKYO",
        description: "A city of lights, energy and endless possibilities.",
        timeline: "TOKYO"
    },

    {
        start: 30,
        end: 45,
        location: "AROUND THE WORLD",
        title: "THE FINAL MOMENTS",
        description: "Millions of people. One extraordinary moment.",
        timeline: "GLOBAL COUNTDOWN"
    },

    {
        start: 45,
        end: 53,
        location: "GLOBAL CELEBRATION",
        title: "THE WORLD CELEBRATES",
        description: "The skies come alive as a new year begins.",
        timeline: "FIREWORKS"
    },

    {
        start: 53,
        end: 60,
        location: "PLANET EARTH",
        title: "WELCOME 2027",
        description: "A new chapter begins for the entire world.",
        timeline: "WELCOME 2027"
    }

];


function getScene(time) {

    return scenes.findIndex(scene =>
        time >= scene.start && time < scene.end
    );

}


function updateSceneInformation(index) {

    const scene = scenes[index];

    if (!scene) return;

    sceneLocation.textContent = scene.location;
    sceneTitle.textContent = scene.title;
    sceneDescription.textContent = scene.description;

    timelineScene.textContent = scene.timeline;

    if (index === 4) {
        sceneInformation.classList.remove("visible");
    } else if (index === 6) {
        sceneInformation.classList.remove("visible");
    } else {
        sceneInformation.classList.add("visible");
    }

}


/* =====================================================
   EARTH SCENE
===================================================== */

function renderEarthScene(time, progress) {

    drawSpace(time);

    // Slowly bring the Earth into view

    const entrance = smoothStep(0, 0.9, progress);

    const scale = 0.45 + entrance * 0.8;

    const rotation = Math.sin(time * 0.15) * 0.035;

    ctx.save();

    ctx.translate(width * 0.5, height * 0.53);
    ctx.rotate(rotation);
    ctx.translate(-width * 0.5, -height * 0.53);

    drawEarth(time, scale);

    ctx.restore();

    // Moving orbital particles

    for (let i = 0; i < 3; i++) {

        const angle = time * 0.4 + i * 2.1;

        const orbitX = width * 0.5 + Math.cos(angle) * width * 0.32;
        const orbitY = height * 0.53 + Math.sin(angle) * height * 0.28;

        ctx.fillStyle = "#a7dfff";

        ctx.beginPath();

        ctx.arc(
            orbitX,
            orbitY,
            2,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

}


/* =====================================================
   CITY SCENES
===================================================== */

function renderCityScene(city, time, progress) {

    drawCity(city, time);

    // Camera zoom simulation

    const zoom = 1 + easeInOut(progress) * 0.045;

    if (zoom > 1) {

        // The city remains in view while the camera
        // gradually pushes towards the skyline.

        ctx.save();

        ctx.globalAlpha = 0.035;

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(0, 0, width, height);

        ctx.restore();

    }

    // Small celebratory fireworks towards the end

    if (progress > 0.65) {
        automaticFireworks(0.6);
    }

}


/* =====================================================
   COUNTDOWN SCENE
===================================================== */

function renderCountdownScene(time, progress) {

    drawSpace(time);

    // Earth behind the countdown

    const scale = 0.68 + Math.sin(time * 0.5) * 0.025;

    drawEarth(time, scale, 0.5, 0.54);

    // Atmospheric glow

    const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        10,
        width * 0.5,
        height * 0.5,
        height * 0.5
    );

    glow.addColorStop(0, "rgba(32, 104, 190, 0.12)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Update countdown

    const remaining = Math.max(
        1,
        10 - Math.floor(progress * 10)
    );

    if (remaining !== lastCountdown) {

        lastCountdown = remaining;

        countdownNumber.textContent = remaining;

        countdownNumber.classList.remove("animate");

        void countdownNumber.offsetWidth;

        countdownNumber.classList.add("animate");

    }

    // Small particles around the planet

    if (Math.random() < 0.025) {

        particles.push({

            x: random(0, width),
            y: height,

            vx: random(-0.5, 0.5),
            vy: random(-1, -3),

            alpha: 0.8,
            radius: random(1, 2),

            color: "#8fdcff",
            gravity: 0,
            decay: 0.005

        });

    }

}


/* =====================================================
   GLOBAL FIREWORKS SCENE
===================================================== */

function renderGlobalFireworksScene(time, progress) {

    drawSpace(time);

    // Brighten the atmosphere

    const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.65,
        10,
        width * 0.5,
        height * 0.65,
        height
    );

    glow.addColorStop(0, "rgba(255, 153, 65, 0.15)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Several fireworks across the screen

    automaticFireworks(2.2);

    if (Math.random() < 0.12) {

        launchFirework(
            random(width * 0.1, width * 0.9),
            random(height * 0.15, height * 0.6),
            fireworkColors[Math.floor(random(0, fireworkColors.length))]
        );

    }

    // A subtle horizon resembling the planet

    const earthY = height * 1.15;
    const earthRadius = width * 0.75;

    const horizonGlow = ctx.createRadialGradient(
        width * 0.5,
        earthY,
        earthRadius * 0.75,
        width * 0.5,
        earthY,
        earthRadius
    );

    horizonGlow.addColorStop(0, "#124d87");
    horizonGlow.addColorStop(0.8, "#071a38");
    horizonGlow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = horizonGlow;

    ctx.beginPath();

    ctx.arc(
        width * 0.5,
        earthY,
        earthRadius,
        Math.PI,
        Math.PI * 2
    );

    ctx.fill();

}


/* =====================================================
   FINAL EARTH SCENE
===================================================== */

function renderFinalScene(time, progress) {

    drawSpace(time);

    // Return to the planet

    const scale = 0.65 + easeInOut(progress) * 0.7;

    drawEarth(time, scale, 0.5, 0.53);

    // Global fireworks

    automaticFireworks(2.4);

    if (Math.random() < 0.1) {

        launchFirework(
            random(width * 0.1, width * 0.9),
            random(height * 0.12, height * 0.6)
        );

    }

}


/* =====================================================
   UI VISIBILITY MANAGEMENT
===================================================== */

function updateUI(time, sceneIndex) {

    const scene = scenes[sceneIndex];

    if (!scene) return;

    const isCountdown = sceneIndex === 4;
    const isFinal = sceneIndex === 6;

    countdownOverlay.classList.toggle(
        "visible",
        isCountdown
    );

    finalOverlay.classList.toggle(
        "visible",
        isFinal
    );

    if (sceneIndex !== 4) {
        lastCountdown = -1;
    }

    timelineProgress.style.width =
        (time / DURATION * 100) + "%";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    timeDisplay.textContent =
        `00:${String(seconds).padStart(2, "0")} / 01:00`;

}


/* =====================================================
   MAIN RENDER FUNCTION
===================================================== */

function render(time, delta) {

    const sceneIndex = getScene(time);

    if (sceneIndex === -1) return;

    if (sceneIndex !== previousScene) {

        previousScene = sceneIndex;

        updateSceneInformation(sceneIndex);

    }

    const scene = scenes[sceneIndex];

    const progress = clamp(
        (time - scene.start) / (scene.end - scene.start),
        0,
        1
    );

    // Render appropriate scene

    switch (sceneIndex) {

        case 0:
            renderEarthScene(time, progress);
            break;

        case 1:
            renderCityScene("newyork", time, progress);
            break;

        case 2:
            renderCityScene("london", time, progress);
            break;

        case 3:
            renderCityScene("tokyo", time, progress);
            break;

        case 4:
            renderCountdownScene(time, progress);
            break;

        case 5:
            renderGlobalFireworksScene(time, progress);
            break;

        case 6:
            renderFinalScene(time, progress);
            break;

    }

    // Update existing particles

    updateFireworks(delta);

    drawFireworks();

    // Update interface

    updateUI(time, sceneIndex);

}


/* =====================================================
   ANIMATION LOOP
===================================================== */

function animationLoop(timestamp) {

    if (!playing) return;

    if (!lastFrame) {
        lastFrame = timestamp;
    }

    const delta = Math.min(timestamp - lastFrame, 40);

    lastFrame = timestamp;

    elapsed += delta / 1000;

    if (elapsed >= DURATION) {

        elapsed = DURATION;

        render(elapsed - 0.001, delta);

        finishAnimation();

        return;

    }

    render(elapsed, delta);

    animationFrame = requestAnimationFrame(animationLoop);

}


/* =====================================================
   START ANIMATION
===================================================== */

function startAnimation() {

    if (playing) return;

    started = true;
    playing = true;

    introOverlay.classList.add("hidden");

    timelineContainer.classList.add("visible");

    previousScene = -1;
    lastFrame = 0;

    playPauseIcon.textContent = "Ⅱ";
    playPauseText.textContent = "PAUSE";

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    animationFrame = requestAnimationFrame(animationLoop);

}


/* =====================================================
   PAUSE AND RESUME
===================================================== */

function togglePlayback() {

    if (!started) return;

    if (playing) {

        playing = false;

        playPauseIcon.textContent = "▶";
        playPauseText.textContent = "PLAY";

        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }

    } else {

        playing = true;

        playPauseIcon.textContent = "Ⅱ";
        playPauseText.textContent = "PAUSE";

        lastFrame = 0;

        animationFrame = requestAnimationFrame(animationLoop);

    }

}


/* =====================================================
   RESTART
===================================================== */

function restartAnimation() {

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    elapsed = 0;

    lastFrame = 0;

    previousScene = -1;

    lastCountdown = -1;

    particles = [];

    fireworks = [];

    started = true;
    playing = false;

    countdownOverlay.classList.remove("visible");
    finalOverlay.classList.remove("visible");

    sceneInformation.classList.remove("visible");

    introOverlay.classList.add("hidden");

    timelineContainer.classList.add("visible");

    playPauseIcon.textContent = "▶";
    playPauseText.textContent = "PLAY";

    render(0, 16);

}


/* =====================================================
   FINISH ANIMATION
===================================================== */

function finishAnimation() {

    playing = false;

    elapsed = DURATION;

    playPauseIcon.textContent = "▶";
    playPauseText.textContent = "REPLAY";

    timelineProgress.style.width = "100%";

    timeDisplay.textContent = "01:00 / 01:00";

    countdownOverlay.classList.remove("visible");

    finalOverlay.classList.add("visible");

}


/* =====================================================
   EVENT LISTENERS
===================================================== */

startButton.addEventListener("click", () => {

    startAnimation();

});

playPauseButton.addEventListener("click", () => {

    if (!started) return;

    if (elapsed >= DURATION) {

        restartAnimation();
        startAnimation();

        return;

    }

    togglePlayback();

});

restartButton.addEventListener("click", () => {

    restartAnimation();

});


/* =====================================================
   INITIALIZATION
===================================================== */

function initialize() {

    resizeCanvas();

    drawSpace(0);

    drawEarth(0, 0.8);

}

initialize();
