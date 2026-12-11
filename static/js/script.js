/* ==========================================================================
   Deep Ocean Romance & Literary Elegance — Interactive Storyline Controller
   ========================================================================== */

(() => {
    "use strict";

    // ---------- Exact Storyline Content ----------
    const LETTER_TEXT =
        "Ketika skala Beaufort melewati angka 14 dan hampir menyentuh 15. Saat ombak samudra yang ganas dan sekeras baja menerjang permukaan dan menghantam langsung ke jendela kapal, ketika para pelaut melepaskan kemudi dan tenggelam dalam doa, saat sinyal VHF yang kian rapuh tak lagi dipakai para pelaut untuk meminta pertolongan, melainkan demi mengirimkan pesan terakhir kepada keluarga mereka.\n" +
        'Tepat di saat seperti itu, meski hanya demi menyerahkan sekuntum teratai biru ke tanganmu, aku tetap ingin kembali memegang kemudi. Maukah kamu menjadi "kamu"-ku, sosok yang demi meletakkan sekuntum teratai di tangannya, aku berani menatap langsung mata Poseidon?';

    const NO_RESPONSES = [
        "Tolong jangan begitu. Dia anak yang baik. Dia sangat menyukaimu.",
        "Aku tidak mau membawa kabar buruk pulang kepadanya. Tolong ya!",
        "Jangan seperti ini. Dia akan sangat sedih nanti.",
        "Kamu tahu tidak, betapa susahnya dia menuliskan surat itu sampai berkeringat?",
        "Dia tidak bisa tidur di malam hari, hanya memikirkanmu terus.",
        "Lihat aku, betapa sedihnya aku sekarang! (Teddy sampai menangis)",
        "Tahukah kamu ke mana saja dia mencari teratai biru itu untukmu?",
        "Aku benar-benar akan menangis nih! Sungguh, aku akan menangis!",
        "Coba pikirkan sekali lagi, di mana lagi kamu bisa menemukan pria sebaik Sifat?",
        "Untuk terakhir kalinya aku bilang, klik tombol 'Ya' ya!"
    ];

    const FINAL_SURRENDER_TEXT =
        "Baiklah, kabar ini akan kusampaikan kepada Sifat. Tapi kalau kamu masih mau, kamu tetap bisa mengklik tombol 'Ya' untuknya...";

    const CELEBRATION_TEXT =
        "YES!!! Aku tahu kamu pasti mau! ❤️ Sifat sekarang pasti melompat kegirangan saking bahagianya!";

    const IMAGE_FILES = [
        "teddy_1_welcome.png",
        "teddy_2_curious.png",
        "teddy_3_happy.png",
        "teddy_4_angry.png",
        "teddy_5_letter.png",
        "teddy_6_pity.png",
        "teddy_7_pleading.png",
        "teddy_8_crying.png",
        "teddy_9_sad.png",
        "teddy_10_celebrate.png"
    ];

    // ---------- DOM Elements ----------
    const teddyImg = document.getElementById("teddy-img");
    const teddyAura = document.getElementById("teddy-aura");
    const speechBubble = document.getElementById("speech-bubble");
    const speechText = document.getElementById("speech-text");
    const stage1Actions = document.getElementById("stage1-actions");
    const startBtn = document.getElementById("start-btn");
    const lotusActions = document.getElementById("lotus-actions");
    const lotusYesBtn = document.getElementById("lotus-yes-btn");
    const lotusNoBtn = document.getElementById("lotus-no-btn");
    const letterContainer = document.getElementById("letter-container");
    const letterBody = document.querySelector(".letter-body");
    const letterTextEl = document.getElementById("letter-text");
    const letterCursor = document.getElementById("letter-cursor");
    const proposalActions = document.getElementById("proposal-actions");
    const finalYesBtn = document.getElementById("final-yes-btn");
    const finalNoBtn = document.getElementById("final-no-btn");
    const particlesContainer = document.getElementById("particles-container");
    const heartsContainer = document.getElementById("hearts-container");

    const imageBasePath = teddyImg.dataset.basePath || "/static/images/";

    // ---------- Application State ----------
    let noClickCount = 0;
    let isAccepted = false;
    let isDodgingPinned = false;
    let surrenderTimerId = null;
    let heartIntervalId = null;

    // ---------- Helpers ----------
    function preloadImages() {
        IMAGE_FILES.forEach((filename) => {
            const img = new Image();
            img.src = `${imageBasePath}${filename}`;
        });
    }

    function reportEvent(stage, action, extra = {}) {
        const csrfMeta = document.querySelector('meta[name="csrf-token"]');
        const csrfToken = csrfMeta ? csrfMeta.getAttribute("content") : "";

        fetch("/api/event/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(csrfToken ? { "X-CSRFToken": csrfToken } : {})
            },
            body: JSON.stringify({ stage, action, ...extra })
        }).catch(() => {
            // Non-blocking telemetry
        });
    }

    function wait(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    function setTeddyImage(filename, filterClass = "") {
        return new Promise((resolve) => {
            teddyImg.classList.add("is-switching");
            setTimeout(() => {
                teddyImg.classList.remove("filter-crying", "filter-sad");
                if (filterClass) {
                    teddyImg.classList.add(filterClass);
                }
                teddyImg.src = `${imageBasePath}${filename}`;
                requestAnimationFrame(() => {
                    teddyImg.classList.remove("is-switching");
                    resolve();
                });
            }, 240);
        });
    }

    function setSpeechText(text, isFinale = false) {
        return new Promise((resolve) => {
            speechText.classList.add("is-updating");
            setTimeout(() => {
                speechText.textContent = text;
                speechText.classList.toggle("speech-text--finale", isFinale);
                speechText.classList.remove("is-updating");
                resolve();
            }, 220);
        });
    }

    function showElement(el) {
        el.classList.remove("is-hidden", "fade-out");
        el.classList.add("fade-in-up");
    }

    function fadeOutAndHide(el, duration = 500) {
        return new Promise((resolve) => {
            el.classList.remove("fade-in-up");
            el.classList.add("fade-out");
            setTimeout(() => {
                el.classList.add("is-hidden");
                el.classList.remove("fade-out");
                resolve();
            }, duration);
        });
    }

    // ---------- Ambient Glowing Particles ----------
    function createFloatingParticles(count = 32) {
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < count; i += 1) {
            const dot = document.createElement("span");
            const isCyan = i % 2 === 0;
            const size = (Math.random() * 3.2 + 2).toFixed(2);
            const left = (Math.random() * 98 + 1).toFixed(2);
            const duration = (Math.random() * 11 + 9).toFixed(2);
            const delay = (Math.random() * -18).toFixed(2);
            const drift = `${((Math.random() - 0.5) * 6).toFixed(2)}rem`;

            dot.className = `particle ${isCyan ? "particle--cyan" : "particle--rose"}`;
            dot.style.width = `${size}px`;
            dot.style.height = `${size}px`;
            dot.style.left = `${left}vw`;
            dot.style.setProperty("--duration", `${duration}s`);
            dot.style.setProperty("--delay", `${delay}s`);
            dot.style.setProperty("--drift", drift);

            fragment.appendChild(dot);
        }
        particlesContainer.appendChild(fragment);
    }

    // ---------- Stage 2: The Lotus Question ----------
    async function enterStage2() {
        stage1Actions.classList.add("is-hidden");
        await Promise.all([
            setTeddyImage("teddy_2_curious.png"),
            setSpeechText("Sifat bilang kamu sangat suka bunga teratai (Lotus)! Benarkah begitu? 🤔")
        ]);
        showElement(lotusActions);
    }

    async function handleLotusAnswer(likesLotus) {
        lotusYesBtn.disabled = true;
        lotusNoBtn.disabled = true;
        await fadeOutAndHide(lotusActions, 300);

        if (likesLotus) {
            reportEvent("stage2", "lotus_yes");
            await Promise.all([
                setTeddyImage("teddy_3_happy.png"),
                setSpeechText("Ih! Sifat benar ternyata! Kamu memang manis sekali! ❤️")
            ]);
        } else {
            reportEvent("stage2", "lotus_no");
            await Promise.all([
                setTeddyImage("teddy_4_angry.png"),
                setSpeechText("Sifat sudah menceritakan semuanya padaku... kamu bohong ya! 😠")
            ]);
        }

        await wait(3000);
        await enterStage3();
    }

    // ---------- Stage 3: The Transition ----------
    async function enterStage3() {
        await Promise.all([
            setTeddyImage("teddy_5_letter.png"),
            setSpeechText(
                "Sudah lama aku memperhatikan Sifat. Ada sepucuk surat yang berulang kali ia tulis, tetapi tak pernah berani ia kirimkan. Jadi aku datang sendiri untuk mengantarkan surat itu."
            )
        ]);

        await wait(4000);
        await enterStage4();
    }

    // ---------- Stage 4: The Epic Letter ----------
    async function enterStage4() {
        await Promise.all([
            setTeddyImage("teddy_6_pity.png"),
            setSpeechText("Kasihan sekali Sifat ini !! 😅")
        ]);

        await wait(1800);
        await fadeOutAndHide(speechBubble, 550);

        letterTextEl.textContent = "";
        showElement(letterContainer);
        await wait(450);

        await runTypewriter(LETTER_TEXT);
        enterStage5();
    }

    function runTypewriter(text) {
        return new Promise((resolve) => {
            let index = 0;

            function typeNextChar() {
                if (index >= text.length) {
                    letterCursor.classList.add("is-hidden");
                    resolve();
                    return;
                }

                const ch = text[index];
                letterTextEl.textContent += ch;
                index += 1;

                // Keep newly typed lines smoothly visible inside scrollable letter container
                if (letterBody) {
                    letterBody.scrollTop = letterBody.scrollHeight;
                }

                let delay = 30;
                if (ch === "." || ch === "?" || ch === "!") {
                    delay = 220;
                } else if (ch === ",") {
                    delay = 110;
                } else if (ch === "\n") {
                    delay = 280;
                }

                setTimeout(typeNextChar, delay);
            }

            typeNextChar();
        });
    }

    // ---------- Stage 5: The Final Yes/No Game ----------
    function enterStage5() {
        showElement(proposalActions);
    }

    function growYesButton(step) {
        // Slightly increase font-size and padding on every "No" click
        const newFontSize = 1 + step * 0.085;
        const padVertical = 0.68 + step * 0.065;
        const padHorizontal = 1.65 + step * 0.16;

        finalYesBtn.style.fontSize = `${Math.min(newFontSize, 1.85).toFixed(3)}rem`;
        finalYesBtn.style.padding = `${Math.min(padVertical, 1.35).toFixed(3)}rem ${Math.min(padHorizontal, 3.25).toFixed(3)}rem`;
    }

    function moveNoButtonToRandomPosition() {
        const margin = 16;
        const rect = finalNoBtn.getBoundingClientRect();

        if (!isDodgingPinned) {
            // Pin at exact current viewport coordinates first so transition animates smoothly from origin
            finalNoBtn.style.position = "fixed";
            finalNoBtn.style.left = `${rect.left}px`;
            finalNoBtn.style.top = `${rect.top}px`;
            finalNoBtn.style.margin = "0";
            // Force reflow before updating target coordinates
            void finalNoBtn.offsetWidth;
            isDodgingPinned = true;
        }

        const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
        const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
        const yesRect = finalYesBtn.getBoundingClientRect();

        let nextLeft = margin;
        let nextTop = margin;

        // Pick a position that avoids overlapping the growing Yes button
        for (let attempt = 0; attempt < 15; attempt += 1) {
            const candidateLeft = margin + Math.random() * (maxLeft - margin);
            const candidateTop = margin + Math.random() * (maxTop - margin);

            const overlapsYes =
                candidateLeft < yesRect.right + 16 &&
                candidateLeft + rect.width > yesRect.left - 16 &&
                candidateTop < yesRect.bottom + 16 &&
                candidateTop + rect.height > yesRect.top - 16;

            nextLeft = candidateLeft;
            nextTop = candidateTop;

            if (!overlapsYes) {
                break;
            }
        }

        finalNoBtn.style.left = `${Math.round(nextLeft)}px`;
        finalNoBtn.style.top = `${Math.round(nextTop)}px`;
    }

    async function handleFinalNoClick() {
        if (isAccepted || noClickCount >= 10) {
            return;
        }

        noClickCount += 1;
        reportEvent("stage5", "no_clicked", { no_clicks: noClickCount });

        // Reveal speech bubble on first rejection so Teddy's reaction is clearly visible
        if (speechBubble.classList.contains("is-hidden")) {
            showElement(speechBubble);
        }

        growYesButton(noClickCount);

        const responseText = NO_RESPONSES[noClickCount - 1];

        if (noClickCount <= 3) {
            setTeddyImage("teddy_7_pleading.png");
            setSpeechText(responseText);
            moveNoButtonToRandomPosition();
        } else if (noClickCount <= 9) {
            setTeddyImage("teddy_8_crying.png", "filter-crying");
            setSpeechText(responseText);
            moveNoButtonToRandomPosition();
        } else {
            // Click 10: Teddy turns grayscale & dim, No button STOPS moving
            finalNoBtn.classList.add("is-frozen");
            finalNoBtn.disabled = true;
            setTeddyImage("teddy_9_sad.png", "filter-sad");
            await setSpeechText(responseText);

            surrenderTimerId = setTimeout(() => {
                if (!isAccepted) {
                    setSpeechText(FINAL_SURRENDER_TEXT);
                }
            }, 2000);
        }
    }

    // ---------- Stage 6: The Celebration (Grand Finale) ----------
    function launchConfettiExplosion() {
        if (typeof window.confetti !== "function") {
            return;
        }

        const pinkGoldPalette = ["#ff69b4", "#ff1493", "#ffb6c1", "#ffd700", "#f7cac9", "#b76e79"];

        // Massive center burst
        window.confetti({
            particleCount: 130,
            spread: 100,
            origin: { y: 0.6 },
            colors: pinkGoldPalette
        });

        // Continuous side cannons for 2.8 seconds
        const endTime = Date.now() + 2800;
        const interval = setInterval(() => {
            if (Date.now() > endTime) {
                clearInterval(interval);
                return;
            }
            window.confetti({
                particleCount: 35,
                angle: 60,
                spread: 65,
                origin: { x: 0.05, y: 0.7 },
                colors: pinkGoldPalette
            });
            window.confetti({
                particleCount: 35,
                angle: 120,
                spread: 65,
                origin: { x: 0.95, y: 0.7 },
                colors: pinkGoldPalette
            });
        }, 280);
    }

    function spawnFloatingHeart() {
        const heartSymbols = ["❤️", "💖", "💗", "💕", "🩷"];
        const heart = document.createElement("span");
        const symbol = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        const size = (Math.random() * 1.4 + 1.05).toFixed(2);
        const duration = (Math.random() * 3.5 + 4.5).toFixed(2);
        const left = (Math.random() * 94 + 3).toFixed(2);
        const sway = `${((Math.random() - 0.5) * 5).toFixed(2)}rem`;

        heart.className = "floating-heart";
        heart.textContent = symbol;
        heart.style.left = `${left}vw`;
        heart.style.setProperty("--heart-size", `${size}rem`);
        heart.style.setProperty("--heart-duration", `${duration}s`);
        heart.style.setProperty("--sway", sway);

        heartsContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, parseFloat(duration) * 1000 + 200);
    }

    function startFloatingHearts() {
        for (let i = 0; i < 12; i += 1) {
            setTimeout(spawnFloatingHeart, i * 160);
        }
        heartIntervalId = setInterval(spawnFloatingHeart, 380);
    }

    async function handleFinalYesClick() {
        if (isAccepted) {
            return;
        }
        isAccepted = true;

        if (surrenderTimerId) {
            clearTimeout(surrenderTimerId);
            surrenderTimerId = null;
        }

        reportEvent("stage6", "accepted", { no_clicks: noClickCount });

        // Hide the dodging No button smoothly if it was pinned to viewport
        if (isDodgingPinned) {
            finalNoBtn.classList.add("fade-out");
            setTimeout(() => finalNoBtn.classList.add("is-hidden"), 450);
        }

        // Smoothly fade out the letter and buttons
        await fadeOutAndHide(letterContainer, 550);

        // Celebrate with happy teddy, confetti, final message, and rising hearts
        teddyAura.classList.add("teddy-aura--celebrate");
        await setTeddyImage("teddy_10_celebrate.png");

        if (speechBubble.classList.contains("is-hidden")) {
            showElement(speechBubble);
        }
        await setSpeechText(CELEBRATION_TEXT, true);

        launchConfettiExplosion();
        startFloatingHearts();
    }

    // ---------- Event Listeners & Initialization ----------
    startBtn.addEventListener("click", () => {
        reportEvent("stage1", "started");
        enterStage2();
    });

    lotusYesBtn.addEventListener("click", () => handleLotusAnswer(true));
    lotusNoBtn.addEventListener("click", () => handleLotusAnswer(false));

    finalNoBtn.addEventListener("click", handleFinalNoClick);
    finalYesBtn.addEventListener("click", handleFinalYesClick);

    window.addEventListener("resize", () => {
        if (isDodgingPinned && !isAccepted && noClickCount < 10) {
            moveNoButtonToRandomPosition();
        }
    });

    window.addEventListener("beforeunload", () => {
        if (heartIntervalId) {
            clearInterval(heartIntervalId);
        }
    });

    createFloatingParticles();
    preloadImages();
})();
