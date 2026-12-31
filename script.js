(() => {
    const container = document.getElementById("three-container");

    if (!container || !window.THREE) {
        console.error("Three.js or 3D container not found.");
        return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.z = 9;

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));

    const blueLight = new THREE.PointLight(0x2563ff, 3, 20);
    blueLight.position.set(4, 3, 5);
    scene.add(blueLight);

    const purpleLight = new THREE.PointLight(0x9333ff, 3, 20);
    purpleLight.position.set(-4, -2, 3);
    scene.add(purpleLight);

    // Main mathematical sculpture
    const sculpture = new THREE.Group();
    sculpture.position.x = 2.0;
    scene.add(sculpture);

    const geometry = new THREE.IcosahedronGeometry(1.65, 2);

    const material = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        metalness: 0.75,
        roughness: 0.2,
        wireframe: true
    });

    const sphere = new THREE.Mesh(geometry, material);
    sculpture.add(sphere);

    // Inner glowing sphere
    const innerGeometry = new THREE.IcosahedronGeometry(1.15, 2);

    const innerMaterial = new THREE.MeshStandardMaterial({
        color: 0x6d28d9,
        metalness: 0.8,
        roughness: 0.15,
        wireframe: true
    });

    const innerSphere = new THREE.Mesh(innerGeometry, innerMaterial);
    sculpture.add(innerSphere);

    // Orbital rings
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x4388ff,
        transparent: true,
        opacity: 0.75
    });

    const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(2.25, 0.012, 12, 120),
        ringMaterial
    );

    ring1.rotation.x = 1.1;
    ring1.rotation.y = 0.4;
    sculpture.add(ring1);

    const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.55, 0.009, 12, 120),
        new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.7
        })
    );

    ring2.rotation.x = -0.8;
    ring2.rotation.y = 0.9;
    sculpture.add(ring2);

    const ring3 = new THREE.Mesh(
        new THREE.TorusGeometry(2.8, 0.008, 12, 120),
        new THREE.MeshBasicMaterial({
            color: 0xff304f,
            transparent: true,
            opacity: 0.6
        })
    );

    ring3.rotation.x = 0.3;
    ring3.rotation.y = 1.3;
    sculpture.add(ring3);

    // Particle field
    const particleCount = 1200;
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 16;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(particlePositions, 3)
    );

    const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
            color: 0x719aff,
            size: 0.025,
            transparent: true,
            opacity: 0.8
        })
    );

    scene.add(particles);

    // Mathematical symbols
    function createSymbol(symbol, color) {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;

        const ctx = canvas.getContext("2d");
        ctx.font = "bold 150px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = color;
        ctx.shadowBlur = 25;
        ctx.fillStyle = color;
        ctx.fillText(symbol, 128, 128);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({
            map: texture,
            transparent: true
        });

        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(0.65, 0.65, 1);

        return sprite;
    }

    const symbols = [
        ["π", "#60a5fa", -3.2, 1.7],
        ["∑", "#a78bfa", 3.2, 1.5],
        ["∞", "#f87171", 3.5, -1.7],
        ["∫", "#60a5fa", -3.4, -1.8],
        ["√", "#c084fc", 0, 3]
    ];

    symbols.forEach(([symbol, color, x, y]) => {
        const sprite = createSymbol(symbol, color);
        sprite.position.set(x, y, 0);
        sculpture.add(sprite);
    });

    // YouTube-inspired floating play symbol
    const youtubeCanvas = document.createElement("canvas");
    youtubeCanvas.width = 256;
    youtubeCanvas.height = 180;

    const youtubeCtx = youtubeCanvas.getContext("2d");

    youtubeCtx.fillStyle = "#ff0033";
    youtubeCtx.beginPath();
    youtubeCtx.roundRect(15, 15, 226, 150, 35);
    youtubeCtx.fill();

    youtubeCtx.fillStyle = "#ffffff";
    youtubeCtx.beginPath();
    youtubeCtx.moveTo(105, 50);
    youtubeCtx.lineTo(105, 130);
    youtubeCtx.lineTo(175, 90);
    youtubeCtx.closePath();
    youtubeCtx.fill();

    const youtubeTexture = new THREE.CanvasTexture(youtubeCanvas);

    const youtube = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: youtubeTexture,
            transparent: true
        })
    );

    youtube.position.set(2.0, 1.3, 1);
    youtube.scale.set(1.05, 0.75, 1);
    sculpture.add(youtube);

    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;

    container.addEventListener("pointermove", (event) => {
        const rect = container.getBoundingClientRect();

        mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    container.addEventListener("pointerleave", () => {
        mouseX = 0;
        mouseY = 0;
    });

    // Responsive rendering
    function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        camera.aspect = width / height;
        camera.position.z = width < 650 ? 11.5 : 9;
        sculpture.position.x = width < 650 ? 0 : 2.0;
        sculpture.scale.setScalar(width < 650 ? 1.0 : 1);
        youtube.position.x = width < 650 ? 1.4 : 2.0;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    }

    // Apply responsive settings immediately on page load
    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);

    // Animation
    let animationFrame;

    function animate() {
        animationFrame = requestAnimationFrame(animate);

        sculpture.rotation.y += 0.0025;
        sculpture.rotation.x += 0.001;

        innerSphere.rotation.y -= 0.003;
        innerSphere.rotation.x += 0.002;

        ring1.rotation.z += 0.002;
        ring2.rotation.z -= 0.0015;
        ring3.rotation.x += 0.001;

        particles.rotation.y += 0.0003;

        if (window.innerWidth > 650) {
            sculpture.rotation.y += (mouseX * 0.18 - sculpture.rotation.y * 0.02) * 0.01;
            sculpture.rotation.x += (mouseY * 0.12 - sculpture.rotation.x * 0.02) * 0.01;
        }

        youtube.position.y = 1.3 + Math.sin(Date.now() * 0.001) * 0.15;

        renderer.render(scene, camera);
    }

    animate();

    console.log("Rupesh Portfolio 3D scene initialized successfully.");
})();

/* ==========================================
   ABOUT — INTERACTIVE HOLOGRAPHIC DEPTH
========================================== */

(() => {
    const visual = document.querySelector(".about-visual");
    const core = document.querySelector(".about-core");

    if (!visual || !core) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    visual.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches) return;

        const rect = visual.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const tiltX = (x - 0.5) * 12;
        const tiltY = (0.5 - y) * 12;

        visual.style.setProperty("--tilt-x", `${tiltX}deg`);
        visual.style.setProperty("--tilt-y", `${tiltY}deg`);

        visual.style.setProperty("--spot-x", `${x * 100}%`);
        visual.style.setProperty("--spot-y", `${y * 100}%`);

        core.style.translate =
            `${(x - 0.5) * 18}px ${(y - 0.5) * 18}px`;
    });

    visual.addEventListener("pointerleave", () => {
        visual.style.setProperty("--tilt-x", "0deg");
        visual.style.setProperty("--tilt-y", "0deg");
        visual.style.setProperty("--spot-x", "50%");
        visual.style.setProperty("--spot-y", "50%");

        core.style.translate = "0px 0px";
    });
})();


/* ==========================================
   SKILLS — 3D INTERACTIVE CARDS
========================================== */

(() => {
    const cards = document.querySelectorAll("[data-skill]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    cards.forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            if (reducedMotion.matches || event.pointerType === "touch") return;

            const rect = card.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            const rotateY = (x - 0.5) * 15;
            const rotateX = (0.5 - y) * 15;

            card.style.transform =
                `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

            card.style.setProperty("--card-x", `${x * 100}%`);
            card.style.setProperty("--card-y", `${y * 100}%`);
        });

        card.addEventListener("pointerleave", () => {
            card.style.transform = "";
            card.style.setProperty("--card-x", "50%");
            card.style.setProperty("--card-y", "50%");
        });
    });
})();

/* ==========================================
   CREATOR STUDIO — INTERACTIVE 3D
========================================== */

(() => {
    const stage = document.querySelector("[data-creator-stage]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!stage) return;

    stage.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches || event.pointerType === "touch") return;

        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 8;
        const rotateX = (0.5 - y) * 8;

        stage.style.transform =
            `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        stage.style.setProperty("--creator-x", `${x * 100}%`);
        stage.style.setProperty("--creator-y", `${y * 100}%`);
    });

    stage.addEventListener("pointerleave", () => {
        stage.style.transform = "";
        stage.style.setProperty("--creator-x", "50%");
        stage.style.setProperty("--creator-y", "50%");
    });
})();

/* ==========================================
   HERO — TYPING ROLE ANIMATION
========================================== */

(() => {
    const roleElement = document.getElementById("typed-role");
    if (!roleElement) return;

    const roles = [
        "Developer",
        "Content Creator",
        "BCA Student",
        "Educator"
    ];

    let roleIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    function typeRole() {
        const currentRole = roles[roleIndex];

        if (deleting) {
            characterIndex--;
        } else {
            characterIndex++;
        }

        roleElement.textContent = currentRole.substring(0, characterIndex);

        let delay = deleting ? 55 : 100;

        if (!deleting && characterIndex === currentRole.length) {
            deleting = true;
            delay = 1400;
        } else if (deleting && characterIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            delay = 350;
        }

        setTimeout(typeRole, delay);
    }

    setTimeout(typeRole, 1400);
})();
