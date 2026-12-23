(function () {
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            // Footer year
            const yearEl = document.getElementById('year');
            if (yearEl) yearEl.textContent = new Date().getFullYear();

            // Toast helper
            const toastEl = document.getElementById('toast');
            let toastTimer;
            function showToast(msg) {
                if (!toastEl) return;
                toastEl.textContent = msg;
                toastEl.classList.add('show');
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
            }

            // Mobile nav toggle
            const menuToggle = document.getElementById('menuToggle');
            const mainNav = document.getElementById('mainNav');
            if (menuToggle && mainNav) {
                menuToggle.addEventListener('click', () => {
                    const open = mainNav.classList.toggle('open');
                    menuToggle.setAttribute('aria-expanded', String(open));
                });
                mainNav.querySelectorAll('a').forEach((link) => {
                    link.addEventListener('click', () => {
                        mainNav.classList.remove('open');
                        menuToggle.setAttribute('aria-expanded', 'false');
                    });
                });
            }

            // Copy email
            const copyBtn = document.getElementById('copyEmail');
            const copyLabel = document.getElementById('copyLabel');
            if (copyBtn) {
                copyBtn.addEventListener('click', async () => {
                    const email = 'shafahd1911@gmail.com';
                    try {
                        await navigator.clipboard.writeText(email);
                    } catch (_) {
                        const temp = document.createElement('textarea');
                        temp.value = email;
                        document.body.appendChild(temp);
                        temp.select();
                        document.execCommand('copy');
                        temp.remove();
                    }
                    if (copyLabel) copyLabel.textContent = 'COPIED';
                    showToast('Email copied to clipboard');
                    setTimeout(() => {
                        if (copyLabel) copyLabel.textContent = 'COPY';
                    }, 2000);
                });
            }

            // Project filtering
            const filterButtons = document.querySelectorAll('.filter-btn');
            const projectCards = document.querySelectorAll('#projectsGrid .project-card');
            const emptyState = document.getElementById('emptyState');

            filterButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const filter = btn.dataset.filter;
                    filterButtons.forEach((b) => b.classList.toggle('active', b === btn));

                    let visibleCount = 0;
                    projectCards.forEach((card) => {
                        const match = filter === 'all' || card.dataset.category === filter;
                        card.hidden = !match;
                        if (match) visibleCount++;
                    });

                    if (emptyState) emptyState.hidden = visibleCount > 0;
                });
            });

            // Contact form mailto
            const form = document.getElementById('contactForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const name = form.name.value.trim();
                    const email = form.email.value.trim();
                    const subject = form.subject.value.trim();
                    const message = form.message.value.trim();

                    if (name.length < 2 || !email.includes('@') || !subject || message.length < 10) {
                        showToast('Please complete all fields (message min 10 chars).');
                        return;
                    }

                    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
                    const mailto = `mailto:shafahd1911@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                    window.location.href = mailto;
                    showToast('Opening your email client...');
                });
            }

            // Subtle background mesh canvas
            const bgCanvas = document.getElementById('bg-canvas');
            const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
            let bgW = 0, bgH = 0, bgGrad = null;
            const bgNodes = [];

            function initBg() {
                if (!bgCanvas || !bgCtx) return;
                bgW = window.innerWidth;
                bgH = window.innerHeight;
                bgCanvas.width = Math.floor(bgW * dpr);
                bgCanvas.height = Math.floor(bgH * dpr);
                bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

                bgGrad = bgCtx.createRadialGradient(bgW * 0.5, bgH * 0.35, 20, bgW * 0.5, bgH * 0.5, Math.max(bgW, bgH) * 0.85);
                bgGrad.addColorStop(0, 'rgba(12, 26, 52, 0.72)');
                bgGrad.addColorStop(1, 'rgba(5, 10, 22, 0.96)');

                bgNodes.length = 0;
                const count = Math.min(48, Math.floor((bgW * bgH) / 32000));
                for (let i = 0; i < count; i++) {
                    bgNodes.push({
                        x: Math.random() * bgW,
                        y: Math.random() * bgH,
                        vx: (Math.random() - 0.5) * 0.22,
                        vy: (Math.random() - 0.5) * 0.22,
                        r: Math.random() * 1.6 + 1.1
                    });
                }
            }

            // Floating technology logos (files in images/tech/)
            const LOGO_CONFIG = {
                files: ['azure', 'windows', 'gmail', 'cisco', 'vscode', 'power-apps', 'fortinet', 'wireshark', 'github.svg', 'cloud', 'power-automate'],
                
                opacity: 0.55,
                size: 30, mobileSize: 20,
                speed: 1, maxTilt: 12, parallax: 6
            };
            const logoSprites = [];
            let logoItems = [];
            const logoMouse = { x: 0, y: 0, tx: 0, ty: 0 };

            LOGO_CONFIG.files.forEach((name, order) => {
                const img = new Image();
                img.onload = () => {
                    const size = 192, pad = 36, depth = 5;
                    const k = size / Math.max(img.naturalWidth, img.naturalHeight);
                    const w = img.naturalWidth * k, h = img.naturalHeight * k;
                    const x = pad + (size - w) / 2, y = pad + (size - h) / 2;

                    // darker copy of the logo, stacked to form the 3D side
                    const side = document.createElement('canvas');
                    side.width = side.height = size + pad * 2;
                    const s = side.getContext('2d');
                    s.drawImage(img, x, y, w, h);
                    s.globalCompositeOperation = 'source-atop';
                    s.fillStyle = 'rgba(0, 10, 30, 0.55)';
                    s.fillRect(0, 0, side.width, side.height);

                    const sprite = document.createElement('canvas');
                    sprite.width = sprite.height = size + pad * 2;
                    const c = sprite.getContext('2d');
                    // black logos get a white glow so they show on the dark theme
                    const dark = name === 'fortinet';
                    c.shadowColor = dark ? '#ffffff' : 'transparent';
                    c.shadowBlur = dark ? 12 : 0;
                    c.drawImage(side, depth, depth);
                    c.shadowBlur = 0;
                    for (let d = depth - 1; d > 0; d--) c.drawImage(side, d, d);
                    if (dark) { c.shadowColor = '#ffffff'; c.shadowBlur = 8; }
                    c.drawImage(img, x, y, w, h);
                    sprite.boost = Math.min(1.7, Math.max(1, Math.sqrt(w / h)));
                    logoSprites[order] = sprite;
                    if (reducedMotion) drawBg();
                };
                img.src = `images/tech/${name.includes('.') ? name : name + '.png'}`;
            });

            function initLogos() {
                const total = LOGO_CONFIG.files.length;
                logoItems = Array.from({ length: total }, (_, i) => ({
                    // spread start points; each logo has its own direction and pace
                    x: ((i * 4) % total + 0.5) / total * 2,
                    y: ((i * 7) % total + 0.5) / total * 2,
                    vx: (i % 2 ? -1 : 1) * (0.018 + (i % 4) * 0.004),
                    vy: (i % 3 ? 1 : -1) * (0.015 + (i % 5) * 0.004),
                    phase: i * 1.7,
                    index: i
                }));
            }

            // 0..1 back and forth, so logos bounce off the screen edges
            function bounce(v) {
                const m = ((v % 2) + 2) % 2;
                return m > 1 ? 2 - m : m;
            }

            function drawLogos(now) {
                const cfg = LOGO_CONFIG;
                const mobile = bgW < 768;
                const base = mobile ? cfg.mobileSize : cfg.size;
                const t = reducedMotion ? 0 : now * 0.001 * cfg.speed;
                logoMouse.x += (logoMouse.tx - logoMouse.x) * 0.04;
                logoMouse.y += (logoMouse.ty - logoMouse.y) * 0.04;
                logoItems.forEach(item => {
                    const sprite = logoSprites[item.index];
                    if (!sprite) return;
                    const pace = t + item.phase;
                    // wide wordmarks get extra width so they stay readable
                    const size = base * sprite.boost * (264 / 192);
                    const half = base * sprite.boost / 2 + 4;
                    const x = half + bounce(item.x + t * item.vx) * (bgW - half * 2) + logoMouse.x * cfg.parallax;
                    const y = half + bounce(item.y + t * item.vy) * (bgH - half * 2) + logoMouse.y * cfg.parallax;
                    const tilt = Math.sin(pace * 1.3) * cfg.maxTilt * Math.PI / 180;
                    bgCtx.save();
                    bgCtx.globalAlpha = cfg.opacity;
                    bgCtx.translate(x, y);
                    bgCtx.scale(Math.cos(tilt), 1);
                    bgCtx.drawImage(sprite, -size / 2, -size / 2, size, size);
                    bgCtx.restore();
                });
            }

            window.addEventListener('pointermove', (e) => {
                if (reducedMotion || e.pointerType !== 'mouse' || window.innerWidth < 768) return;
                logoMouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
                logoMouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
            });

            // Background has its own loop, independent of the globe
            let bgFrame = 0;
            function bgLoop(now) {
                drawBg(now);
                bgFrame = requestAnimationFrame(bgLoop);
            }
            function startBg() {
                cancelAnimationFrame(bgFrame);
                if (reducedMotion) drawBg();
                else if (!document.hidden) bgFrame = requestAnimationFrame(bgLoop);
            }
            document.addEventListener('visibilitychange', startBg);

            function drawBg(now = performance.now()) {
                if (!bgCtx) return;
                bgCtx.clearRect(0, 0, bgW, bgH);
                if (bgGrad) {
                    bgCtx.fillStyle = bgGrad;
                    bgCtx.fillRect(0, 0, bgW, bgH);
                }

                const maxDist = 135;
                bgCtx.lineWidth = 0.7;
                for (let i = 0; i < bgNodes.length; i++) {
                    for (let j = i + 1; j < bgNodes.length; j++) {
                        const dx = bgNodes[i].x - bgNodes[j].x;
                        const dy = bgNodes[i].y - bgNodes[j].y;
                        const dist = Math.hypot(dx, dy);
                        if (dist < maxDist) {
                            bgCtx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / maxDist) * 0.18})`;
                            bgCtx.beginPath();
                            bgCtx.moveTo(bgNodes[i].x, bgNodes[i].y);
                            bgCtx.lineTo(bgNodes[j].x, bgNodes[j].y);
                            bgCtx.stroke();
                        }
                    }
                }

                for (const n of bgNodes) {
                    bgCtx.fillStyle = 'rgba(56, 189, 248, 0.65)';
                    bgCtx.beginPath();
                    bgCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                    bgCtx.fill();

                    if (!reducedMotion) {
                        n.x += n.vx;
                        n.y += n.vy;
                        if (n.x < 0 || n.x > bgW) n.vx *= -1;
                        if (n.y < 0 || n.y > bgH) n.vy *= -1;
                    }
                }

                drawLogos(now);
            }

            // =========================================================
            // LIVE 3D CYBER THREAT GLOBE (Spherical Mesh + Spikes + Arcs)
            // =========================================================
            const atkCanvas = document.getElementById('cyberAttackCanvas');
            const globeWrap = document.getElementById('globeWrap');
            const atkCtx = atkCanvas ? atkCanvas.getContext('2d') : null;
            const feedEl = document.getElementById('attackFeed');
            const toggleMapBtn = document.getElementById('toggleMapSim');
            const kpiRateEl = document.getElementById('kpiRate');

            let mapPaused = reducedMotion;
            let tickId = 0;
            let atkW = 680;
            let atkH = 310;

            // Globe camera & rotation state (radians)
            let rotY = -0.35;
            let rotX = 0.28;
            let isDragging = false;
            let dragStartX = 0;
            let dragStartY = 0;
            let dragStartRotY = 0;
            let dragStartRotX = 0;

            // Starfield in deep space around the globe
            const stars = Array.from({ length: 75 }, () => ({
                nx: Math.random(),
                ny: Math.random(),
                r: Math.random() * 1.35 + 0.4,
                a: Math.random() * 0.55 + 0.15,
                tw: Math.random() * Math.PI * 2
            }));

            // Threat hubs with [lat, lon] in degrees
            const hubs = [
                { code: 'US-VA', lat: 37.5, lon: -77.4, spike: 0.14 },
                { code: 'US-CA', lat: 37.7, lon: -122.4, spike: 0.11 },
                { code: 'BR-GRU', lat: -23.4, lon: -46.4, spike: 0.10 },
                { code: 'GB-LHR', lat: 51.5, lon: -0.1, spike: 0.13 },
                { code: 'DE-FRA', lat: 50.1, lon: 8.6, spike: 0.15 },
                { code: 'RU-MOW', lat: 55.7, lon: 37.6, spike: 0.16 },
                { code: 'AE-DXB', lat: 25.2, lon: 55.2, spike: 0.12 },
                { code: 'LK-CMB', lat: 6.9, lon: 79.8, spike: 0.14 },
                { code: 'IN-BOM', lat: 19.0, lon: 72.8, spike: 0.13 },
                { code: 'SG-SIN', lat: 1.3, lon: 103.8, spike: 0.14 },
                { code: 'JP-TYO', lat: 35.6, lon: 139.7, spike: 0.16 },
                { code: 'AU-SYD', lat: -33.8, lon: 151.2, spike: 0.10 }
            ];

            // Simplified continent coastline polygons [lat, lon]
            const worldPolygons = [
                // North America
                [[71, -156], [68, -135], [59, -136], [49, -125], [34, -119], [23, -109], [16, -95], [20, -87], [29, -82], [43, -70], [50, -56], [60, -65], [70, -82]],
                // Greenland
                [[77, -68], [82, -32], [72, -22], [61, -44], [68, -55]],
                // South America
                [[11, -72], [5, -52], [-6, -35], [-23, -42], [-38, -58], [-54, -68], [-42, -74], [-18, -71], [-4, -81]],
                // Europe
                [[71, 25], [64, 10], [54, 8], [43, -9], [36, -6], [43, 5], [41, 16], [37, 23], [46, 31], [59, 30], [69, 36]],
                // Africa
                [[36, -6], [37, 10], [31, 32], [15, 42], [11, 51], [-12, 40], [-26, 33], [-34, 19], [-18, 12], [4, 9], [6, -4], [15, -17], [28, -13]],
                // Asia
                [[72, 65], [73, 105], [66, 170], [54, 140], [35, 139], [35, 129], [22, 114], [10, 106], [1, 104], [13, 101], [22, 91], [8, 77], [24, 68], [26, 56], [40, 50], [46, 39], [56, 38], [66, 56]],
                // Australia
                [[-12, 131], [-16, 145], [-28, 153], [-38, 146], [-35, 116], [-22, 114]]
            ];

            const vectors = [
                { name: 'SYN FLOOD', color: '#ff3b9a' },
                { name: 'TLS RELAY', color: '#38bdf8' },
                { name: 'SSH BRUTE', color: '#ff3b9a' },
                { name: 'PORT SCAN', color: '#ffbe3b' },
                { name: 'WEB EXPLOIT', color: '#38bdf8' },
                { name: 'MALWARE TRACE', color: '#a855f7' },
                { name: 'BOTNET PULSE', color: '#22d3ee' },
                { name: 'DNS ANOMALY', color: '#fb7185' },
                { name: 'ZERO-DAY ALERT', color: '#34d399' },
                { name: 'TRAFFIC SPIKE', color: '#f59e0b' }
            ];

            const activeArcs = [];

            function latLonToVec3(latDeg, lonDeg, radiusScale = 1) {
                const lat = (latDeg * Math.PI) / 180;
                const lon = (lonDeg * Math.PI) / 180;
                const cosLat = Math.cos(lat);
                return {
                    x: radiusScale * cosLat * Math.cos(lon),
                    y: radiusScale * Math.sin(lat),
                    z: radiusScale * cosLat * Math.sin(lon)
                };
            }

            function rotateVec3(v, rx, ry) {
                // Rotate around Y axis
                const cosY = Math.cos(ry);
                const sinY = Math.sin(ry);
                const x1 = v.x * cosY - v.z * sinY;
                const z1 = v.x * sinY + v.z * cosY;

                // Rotate around X axis
                const cosX = Math.cos(rx);
                const sinX = Math.sin(rx);
                const y2 = v.y * cosX - z1 * sinX;
                const z2 = v.y * sinX + z1 * cosX;

                return { x: x1, y: y2, z: z2 };
            }

            function project3D(v, cx, cy, radius) {
                // Perspective factor from camera distance
                const fov = 3.2;
                const scale = fov / (fov - v.z);
                return {
                    sx: cx + v.x * radius * scale,
                    sy: cy - v.y * radius * scale,
                    z: v.z,
                    scale
                };
            }

            function pushFeedItem(src, dst, vec) {
                if (!feedEl) return;
                const li = document.createElement('li');
                li.style.borderLeftColor = vec.color;
                li.innerHTML = `<span><b>${src}</b> → <b>${dst}</b></span><span class="attack-vec" style="color:${vec.color};">${vec.name}</span>`;
                feedEl.prepend(li);
                while (feedEl.children.length > 3) {
                    feedEl.removeChild(feedEl.lastElementChild);
                }
            }

            function spawnArc() {
                const srcIdx = Math.floor(Math.random() * hubs.length);
                let dstIdx = Math.floor(Math.random() * hubs.length);
                if (dstIdx === srcIdx) dstIdx = (srcIdx + 1) % hubs.length;
                const vec = vectors[Math.floor(Math.random() * vectors.length)];

                activeArcs.push({
                    src: hubs[srcIdx],
                    dst: hubs[dstIdx],
                    progress: 0,
                    speed: 0.011 + Math.random() * 0.011,
                    alt: 0.24 + Math.random() * 0.18,
                    vec
                });
                pushFeedItem(hubs[srcIdx].code, hubs[dstIdx].code, vec);
            }

            if (toggleMapBtn) {
                if (mapPaused) toggleMapBtn.textContent = 'RESUME';
                toggleMapBtn.addEventListener('click', () => {
                    mapPaused = !mapPaused;
                    toggleMapBtn.textContent = mapPaused ? 'RESUME' : 'PAUSE';
                    cancelAnimationFrame(tickId);
                    if (!mapPaused) tickId = requestAnimationFrame(tick);
                });
            }

            // Pointer drag rotation on 3D globe
            if (globeWrap) {
                globeWrap.addEventListener('pointerdown', (e) => {
                    isDragging = true;
                    globeWrap.setPointerCapture(e.pointerId);
                    dragStartX = e.clientX;
                    dragStartY = e.clientY;
                    dragStartRotY = rotY;
                    dragStartRotX = rotX;
                });

                globeWrap.addEventListener('pointermove', (e) => {
                    if (!isDragging) return;
                    const dx = e.clientX - dragStartX;
                    const dy = e.clientY - dragStartY;
                    rotY = dragStartRotY + dx * 0.008;
                    rotX = Math.max(-1.15, Math.min(1.15, dragStartRotX + dy * 0.008));
                    if (mapPaused) drawAttackMap(performance.now());
                });

                const endDrag = () => {
                    isDragging = false;
                };
                globeWrap.addEventListener('pointerup', endDrag);
                globeWrap.addEventListener('pointercancel', endDrag);
            }

            function initAttackMap() {
                if (!atkCanvas || !atkCtx) return;
                atkW = atkCanvas.clientWidth || 680;
                atkH = atkCanvas.clientHeight || 310;
                atkCanvas.width = Math.floor(atkW * dpr);
                atkCanvas.height = Math.floor(atkH * dpr);
                atkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

                if (activeArcs.length === 0) {
                    for (let i = 0; i < 9; i++) spawnArc();
                }
            }

            function drawAttackMap(now = 0) {
                if (!atkCtx) return;
                atkCtx.clearRect(0, 0, atkW, atkH);

                const cx = atkW * 0.5;
                const cy = atkH * 0.51;
                const radius = Math.min(atkW * 0.34, atkH * 0.43);

                // 1. Starfield background
                for (const s of stars) {
                    const pulseAlpha = s.a * (0.7 + 0.3 * Math.sin(now * 0.002 + s.tw));
                    atkCtx.fillStyle = `rgba(186, 224, 255, ${pulseAlpha.toFixed(3)})`;
                    atkCtx.beginPath();
                    atkCtx.arc(s.nx * atkW, s.ny * atkH, s.r, 0, Math.PI * 2);
                    atkCtx.fill();
                }

                // 2. Outer blue atmospheric halo
                const halo = atkCtx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.24);
                halo.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
                halo.addColorStop(0.55, 'rgba(29, 78, 216, 0.09)');
                halo.addColorStop(1, 'rgba(5, 11, 22, 0)');
                atkCtx.fillStyle = halo;
                atkCtx.beginPath();
                atkCtx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
                atkCtx.fill();

                // 3. Globe sphere base with 3D lighting & shadow
                const sphereGrad = atkCtx.createRadialGradient(
                    cx - radius * 0.35,
                    cy - radius * 0.35,
                    radius * 0.1,
                    cx,
                    cy,
                    radius
                );
                sphereGrad.addColorStop(0, '#17325c');
                sphereGrad.addColorStop(0.55, '#0b1830');
                sphereGrad.addColorStop(1, '#050b16');

                atkCtx.save();
                atkCtx.beginPath();
                atkCtx.arc(cx, cy, radius, 0, Math.PI * 2);
                atkCtx.fillStyle = sphereGrad;
                atkCtx.fill();
                atkCtx.lineWidth = 1.4;
                atkCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
                atkCtx.stroke();

                // Clip inside sphere for surface graticules & continents
                atkCtx.clip();

                // Latitude & longitude lines
                atkCtx.lineWidth = 0.65;
                for (let lat = -60; lat <= 60; lat += 30) {
                    atkCtx.strokeStyle = lat === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(56, 189, 248, 0.09)';
                    atkCtx.beginPath();
                    let first = true;
                    for (let lon = -180; lon <= 180; lon += 8) {
                        const v = rotateVec3(latLonToVec3(lat, lon, 1), rotX, rotY);
                        if (v.z < -0.15) {
                            first = true;
                            continue;
                        }
                        const p = project3D(v, cx, cy, radius);
                        if (first) {
                            atkCtx.moveTo(p.sx, p.sy);
                            first = false;
                        } else {
                            atkCtx.lineTo(p.sx, p.sy);
                        }
                    }
                    atkCtx.stroke();
                }

                for (let lon = -180; lon < 180; lon += 30) {
                    atkCtx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
                    atkCtx.beginPath();
                    let first = true;
                    for (let lat = -90; lat <= 90; lat += 8) {
                        const v = rotateVec3(latLonToVec3(lat, lon, 1), rotX, rotY);
                        if (v.z < -0.15) {
                            first = true;
                            continue;
                        }
                        const p = project3D(v, cx, cy, radius);
                        if (first) {
                            atkCtx.moveTo(p.sx, p.sy);
                            first = false;
                        } else {
                            atkCtx.lineTo(p.sx, p.sy);
                        }
                    }
                    atkCtx.stroke();
                }

                // Continent polygons on sphere
                for (const poly of worldPolygons) {
                    const pts = poly.map(([lat, lon]) => {
                        const rv = rotateVec3(latLonToVec3(lat, lon, 1), rotX, rotY);
                        const pr = project3D(rv, cx, cy, radius);
                        return { ...pr, z: rv.z };
                    });

                    const visibleCount = pts.filter((pt) => pt.z > -0.1).length;
                    if (visibleCount < 2) continue;

                    atkCtx.beginPath();
                    pts.forEach((pt, idx) => {
                        if (idx === 0) atkCtx.moveTo(pt.sx, pt.sy);
                        else atkCtx.lineTo(pt.sx, pt.sy);
                    });
                    atkCtx.closePath();
                    atkCtx.fillStyle = 'rgba(56, 189, 248, 0.16)';
                    atkCtx.fill();
                    atkCtx.lineWidth = 1;
                    atkCtx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
                    atkCtx.stroke();
                }

                atkCtx.restore();

                // 4. 3D telemetry spikes & hub markers on front hemisphere
                atkCtx.font = '600 9px "JetBrains Mono", monospace';
                atkCtx.textAlign = 'center';

                for (const h of hubs) {
                    const baseRaw = latLonToVec3(h.lat, h.lon, 1);
                    const baseRot = rotateVec3(baseRaw, rotX, rotY);
                    if (baseRot.z < 0.04) continue;

                    const baseProj = project3D(baseRot, cx, cy, radius);
                    const spikePulse = h.spike + 0.04 * Math.sin(now * 0.004 + h.lat);
                    const tipRaw = latLonToVec3(h.lat, h.lon, 1 + spikePulse);
                    const tipRot = rotateVec3(tipRaw, rotX, rotY);
                    const tipProj = project3D(tipRot, cx, cy, radius);

                    const alpha = Math.min(1, (baseRot.z - 0.04) * 1.4);

                    // Vertical telemetry bar
                    const barGrad = atkCtx.createLinearGradient(baseProj.sx, baseProj.sy, tipProj.sx, tipProj.sy);
                    barGrad.addColorStop(0, `rgba(56, 189, 248, ${(0.25 * alpha).toFixed(3)})`);
                    barGrad.addColorStop(1, `rgba(56, 189, 248, ${(0.95 * alpha).toFixed(3)})`);
                    atkCtx.strokeStyle = barGrad;
                    atkCtx.lineWidth = 2.2;
                    atkCtx.beginPath();
                    atkCtx.moveTo(baseProj.sx, baseProj.sy);
                    atkCtx.lineTo(tipProj.sx, tipProj.sy);
                    atkCtx.stroke();

                    // Base ring
                    atkCtx.fillStyle = `rgba(56, 189, 248, ${(0.28 * alpha).toFixed(3)})`;
                    atkCtx.beginPath();
                    atkCtx.arc(baseProj.sx, baseProj.sy, 5.5, 0, Math.PI * 2);
                    atkCtx.fill();

                    // Tip node dot
                    atkCtx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
                    atkCtx.beginPath();
                    atkCtx.arc(tipProj.sx, tipProj.sy, 2.5, 0, Math.PI * 2);
                    atkCtx.fill();

                    // Hub label
                    atkCtx.fillStyle = `rgba(226, 240, 255, ${(0.82 * alpha).toFixed(3)})`;
                    atkCtx.fillText(h.code, tipProj.sx, tipProj.sy - 7);
                }

                // 5. 3D spherical great-circle threat arcs
                atkCtx.save();
                for (let i = activeArcs.length - 1; i >= 0; i--) {
                    const arc = activeArcs[i];
                    if (!mapPaused) {
                        arc.progress += arc.speed;
                    }
                    const t = Math.min(arc.progress, 1);

                    // Sample arc points from t=0 to current head t
                    const steps = 28;
                    const trailStart = Math.max(0, t - 0.36);
                    const vStart = latLonToVec3(arc.src.lat, arc.src.lon, 1);
                    const vEnd = latLonToVec3(arc.dst.lat, arc.dst.lon, 1);

                    // Spherical linear interpolation helper
                    function slerpArc(u) {
                        const sinArc = Math.hypot(
                            vStart.y * vEnd.z - vStart.z * vEnd.y,
                            vStart.z * vEnd.x - vStart.x * vEnd.z,
                            vStart.x * vEnd.y - vStart.y * vEnd.x
                        );
                        const omega = Math.asin(Math.min(1, sinArc));
                        let sx, sy, sz;
                        if (omega < 1e-4) {
                            sx = vStart.x + (vEnd.x - vStart.x) * u;
                            sy = vStart.y + (vEnd.y - vStart.y) * u;
                            sz = vStart.z + (vEnd.z - vStart.z) * u;
                        } else {
                            const w1 = Math.sin((1 - u) * omega) / Math.sin(omega);
                            const w2 = Math.sin(u * omega) / Math.sin(omega);
                            sx = w1 * vStart.x + w2 * vEnd.x;
                            sy = w1 * vStart.y + w2 * vEnd.y;
                            sz = w1 * vStart.z + w2 * vEnd.z;
                        }
                        const len = Math.hypot(sx, sy, sz) || 1;
                        // Parabolic altitude lift above surface
                        const lift = 1 + Math.sin(u * Math.PI) * arc.alt;
                        return rotateVec3({
                            x: (sx / len) * lift,
                            y: (sy / len) * lift,
                            z: (sz / len) * lift
                        }, rotX, rotY);
                    }

                    let headProj = null;
                    let headVisible = false;

                    atkCtx.beginPath();
                    let started = false;
                    for (let s = 0; s <= steps; s++) {
                        const u = trailStart + ((t - trailStart) * s) / steps;
                        const rv = slerpArc(u);
                        const pr = project3D(rv, cx, cy, radius);
                        if (rv.z > -0.35) {
                            if (!started) {
                                atkCtx.moveTo(pr.sx, pr.sy);
                                started = true;
                            } else {
                                atkCtx.lineTo(pr.sx, pr.sy);
                            }
                        } else {
                            started = false;
                        }
                        if (s === steps) {
                            headProj = pr;
                            headVisible = rv.z > -0.1;
                        }
                    }

                    atkCtx.shadowColor = arc.vec.color;
                    atkCtx.shadowBlur = 10;
                    atkCtx.strokeStyle = arc.vec.color;
                    atkCtx.globalAlpha = 0.72;
                    atkCtx.lineWidth = 1.75;
                    atkCtx.stroke();

                    if (headProj && headVisible) {
                        atkCtx.globalAlpha = 1;
                        atkCtx.fillStyle = '#ffffff';
                        atkCtx.beginPath();
                        atkCtx.arc(headProj.sx, headProj.sy, 2.7, 0, Math.PI * 2);
                        atkCtx.fill();
                    }

                    if (arc.progress >= 1 && !mapPaused) {
                        activeArcs.splice(i, 1);
                        if (activeArcs.length < 8) spawnArc();
                    }
                }
                atkCtx.restore();
            }

            let lastSpawn = 0;
            let lastKpiUpdate = 0;
            function tick(now = 0) {
                if (!mapPaused) {
                    if (!isDragging) {
                        rotY += 0.0042;
                    }
                    if (now - lastSpawn > 1050 && activeArcs.length < 13) {
                        spawnArc();
                        lastSpawn = now;
                    }
                    if (now - lastKpiUpdate > 2200 && kpiRateEl) {
                        const val = (14.2 + Math.random() * 5.4).toFixed(1);
                        kpiRateEl.textContent = val + 'k';
                        lastKpiUpdate = now;
                    }
                }
                drawAttackMap(now);
                if (!mapPaused) {
                    cancelAnimationFrame(tickId);
                    tickId = requestAnimationFrame(tick);
                }
            }

            
            // Embedded Project Photo Galleries
            const PROJECT_GALLERIES = {"college-it-lab": ["images/Collage%20network/Collage%20cabling%20%26%20rack%20management/1751699766416.jpg", "images/Collage%20network/Collage%20cabling%20%26%20rack%20management/1751699768161.jpg", "images/Collage%20network/Collage%20cabling%20%26%20rack%20management/1751699768400.jpg", "images/Collage%20network/Collage%20cabling%20%26%20rack%20management/1751699769700.jpg", "images/Collage%20network/AD%20DS%20project/1754969116169.jpg", "images/Collage%20network/AD%20DS%20project/1754969116319.jpg", "images/Collage%20network/AD%20DS%20project/1754969116533.jpg", "images/Collage%20network/AD%20DS%20project/1754969116590.jpg", "images/Collage%20network/AD%20DS%20project/1754969116757.jpg", "images/Collage%20network/AD%20DS%20project/1754969116835.jpg"], "wireless-sdn": ["images/embedded/3d7c02044a.jpg", "images/embedded/1fe3ab114a.jpg", "images/embedded/5b441564e8.jpg", "images/embedded/f8c710c493.jpg", "images/embedded/735931f5d2.jpg", "images/embedded/a69d808781.jpg"], "zabbix-monitoring": ["images/embedded/64ca199fc3.jpg", "images/embedded/77c9097c2b.jpg", "images/embedded/f8e10a7522.jpg", "images/embedded/3ca96801c4.jpg", "images/embedded/36285d9806.jpg", "images/embedded/2b4cb5b8b2.jpg", "images/embedded/7ddfcefafe.jpg"], "hikvision-anpr": ["images/embedded/48266cd1a1.jpg", "images/embedded/37c1d4e5fd.jpg", "images/embedded/cb84203ffc.jpg", "images/embedded/8f9da33a1a.jpg", "images/embedded/7168f0ba50.jpg"], "zkteco-biometric": [], "restaurant-pos": ["images/embedded/bf228b7ad1.jpg", "images/embedded/1ee1472ebc.jpg", "images/embedded/fd8fa2afdb.jpg", "images/embedded/d3931b0ece.jpg", "images/embedded/b6664b9bda.jpg", "images/embedded/65b43a1fcc.jpg", "images/embedded/0bc45fc236.jpg"]};

            const lbBackdrop = document.getElementById('projectLightbox');
            const lbTitle = document.getElementById('lightboxTitle');
            const lbImg = document.getElementById('lightboxImg');
            const lbEmpty = document.getElementById('lightboxEmpty');
            const lbThumbs = document.getElementById('lightboxThumbs');
            const lbDesc = document.getElementById('lightboxDesc');
            const lbCounter = document.getElementById('lightboxCounter');
            const lbClose = document.getElementById('lightboxClose');
            const lbPrev = document.getElementById('lightboxPrev');
            const lbNext = document.getElementById('lightboxNext');

            let currentPhotos = [];
            let currentIndex = 0;
            let lastTrigger = null;

            function renderLightboxSlide() {
                const total = currentPhotos.length;
                if (total === 0) {
                    lbImg.hidden = true;
                    lbEmpty.hidden = false;
                    lbPrev.style.display = 'none';
                    lbNext.style.display = 'none';
                    lbThumbs.innerHTML = '';
                    lbCounter.textContent = '0 / 0';
                    return;
                }

                lbImg.hidden = false;
                lbEmpty.hidden = true;
                lbImg.src = currentPhotos[currentIndex];
                lbImg.alt = `${lbTitle.textContent} — photo ${currentIndex + 1} of ${total}`;
                lbCounter.textContent = `${currentIndex + 1} / ${total}`;

                const showNav = total > 1 ? 'grid' : 'none';
                lbPrev.style.display = showNav;
                lbNext.style.display = showNav;

                lbThumbs.querySelectorAll('.lightbox-thumb').forEach((btn, idx) => {
                    btn.classList.toggle('active', idx === currentIndex);
                });
            }

            function openGallery(card) {
                lastTrigger = card;
                const key = card.dataset.galleryKey || '';
                const title = card.dataset.projectTitle || 'Project Gallery';
                const desc = card.querySelector('.project-info > p')?.textContent?.trim() || '';

                currentPhotos = PROJECT_GALLERIES[key] || [];
                currentIndex = 0;

                lbTitle.textContent = title;
                lbDesc.textContent = desc;

                lbThumbs.innerHTML = '';
                currentPhotos.forEach((src, idx) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'lightbox-thumb' + (idx === 0 ? ' active' : '');
                    btn.setAttribute('aria-label', `View photo ${idx + 1}`);
                    btn.innerHTML = `<img src="${src}" alt="">`;
                    btn.addEventListener('click', () => {
                        currentIndex = idx;
                        renderLightboxSlide();
                    });
                    lbThumbs.appendChild(btn);
                });

                renderLightboxSlide();
                lbBackdrop.classList.add('open');
                lbClose.focus();
            }

            function closeGallery() {
                lbBackdrop.classList.remove('open');
                lbImg.src = '';
                if (lastTrigger) {
                    lastTrigger.focus();
                    lastTrigger = null;
                }
            }

            projectCards.forEach((card) => {
                card.addEventListener('click', () => openGallery(card));
                card.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openGallery(card);
                    }
                });
            });

            lbPrev.addEventListener('click', () => {
                if (currentPhotos.length < 2) return;
                currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
                renderLightboxSlide();
            });

            lbNext.addEventListener('click', () => {
                if (currentPhotos.length < 2) return;
                currentIndex = (currentIndex + 1) % currentPhotos.length;
                renderLightboxSlide();
            });

            lbClose.addEventListener('click', closeGallery);
            lbBackdrop.addEventListener('click', (e) => {
                if (e.target === lbBackdrop) closeGallery();
            });

            document.addEventListener('keydown', (e) => {
                if (!lbBackdrop.classList.contains('open')) return;
                if (e.key === 'Escape') closeGallery();
                if (e.key === 'ArrowLeft' && currentPhotos.length > 1) {
                    currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
                    renderLightboxSlide();
                }
                if (e.key === 'ArrowRight' && currentPhotos.length > 1) {
                    currentIndex = (currentIndex + 1) % currentPhotos.length;
                    renderLightboxSlide();
                }
            });

            window.addEventListener('resize', () => {
                initBg();
                initLogos();
                startBg();
                initAttackMap();
                if (mapPaused) tick(performance.now());
            });

            initBg();
            initLogos();
            startBg();
            initAttackMap();
            tick(performance.now());
        })();

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll(
    '.section-head, .cert-card, .skill-card, .project-card, .timeline-item, .education-item, .language-card, .contact-copy, .contact-form'
  );
  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('reveal-ready');
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 65}ms`;
  });
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  targets.forEach(el => observer.observe(el));
})();


/* ==========================================================================
   NEW ENHANCED INTERACTIONS & ANIMATIONS
   ========================================================================== */
(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------
       1. HERO: Interactive Network Nodes (Cursor-Reactive Canvas Overlay)
       ------------------------------------------------------------------ */
    const heroSection = document.getElementById('home');
    if (heroSection && !prefersReduced) {
        const netCanvas = document.createElement('canvas');
        netCanvas.id = 'hero-network-canvas';
        netCanvas.setAttribute('aria-hidden', 'true');
        netCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;';
        heroSection.insertBefore(netCanvas, heroSection.firstChild);

        const ctx = netCanvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = 0, height = 0;
        let nodes = [];
        const mouse = { x: null, y: null, radius: 145 };

        function resizeNet() {
            const rect = heroSection.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            netCanvas.width = Math.max(1, Math.floor(width * dpr));
            netCanvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = Math.min(58, Math.max(24, Math.floor((width * height) / 16000)));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 1.8 + 1.1
            }));
        }

        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        heroSection.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        function drawNetwork() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;

                // Cursor repulsion/attraction gentle reaction
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - n.x;
                    const dy = mouse.y - n.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < mouse.radius && dist > 1) {
                        const force = (mouse.radius - dist) / mouse.radius;
                        n.x += (dx / dist) * force * 0.6;
                        n.y += (dy / dist) * force * 0.6;

                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = `rgba(56, 189, 248, ${0.28 * force})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }

                // Draw node
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
                ctx.fill();

                // Connect nearby nodes
                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const dx = n.x - m.x;
                    const dy = n.y - m.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 115) {
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.strokeStyle = `rgba(56, 189, 248, ${0.18 * (1 - dist / 115)})`;
                        ctx.lineWidth = 0.85;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(drawNetwork);
        }

        window.addEventListener('resize', resizeNet);
        resizeNet();
        drawNetwork();
    }

    /* ------------------------------------------------------------------
       2. HERO: Terminal Typing Effect for Role
       ------------------------------------------------------------------ */
    const heroRoleEl = document.querySelector('.hero-role');
    if (heroRoleEl && !prefersReduced) {
        const originalText = heroRoleEl.textContent.trim();
        const phrases = [
            originalText,
            'Azure Cloud • AZ-104 • AZ-700',
            'Power Platform Developer (PL-400)',
            'Windows Server • AD DS • SDN'
        ];
        heroRoleEl.innerHTML = `<span class="terminal-role-wrap"><span class="terminal-prompt">&gt;_</span><span id="terminalTypedText"></span><span class="terminal-cursor" aria-hidden="true"></span></span>`;
        const typedEl = document.getElementById('terminalTypedText');

        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;

        function typeLoop() {
            const current = phrases[phraseIdx];
            if (!isDeleting) {
                charIdx++;
                typedEl.textContent = current.slice(0, charIdx);
                if (charIdx === current.length) {
                    isDeleting = true;
                    setTimeout(typeLoop, 2200);
                    return;
                }
                setTimeout(typeLoop, 52 + Math.random() * 28);
            } else {
                charIdx--;
                typedEl.textContent = current.slice(0, charIdx);
                if (charIdx === 0) {
                    isDeleting = false;
                    phraseIdx = (phraseIdx + 1) % phrases.length;
                    setTimeout(typeLoop, 380);
                    return;
                }
                setTimeout(typeLoop, 28);
            }
        }
        setTimeout(typeLoop, 550);
    }

    /* ------------------------------------------------------------------
       3. HERO: Staggered Entrance Animation
       ------------------------------------------------------------------ */
    const staggerItems = document.querySelectorAll('.profile-top, .hero h1, .hero-role, .hero-summary, .hero-actions, .copy-email, .cyber-map-panel');
    if (!prefersReduced && staggerItems.length) {
        staggerItems.forEach((el, idx) => {
            el.classList.add('hero-stagger');
            el.style.transitionDelay = `${idx * 105}ms`;
        });
        const triggerEntrance = () => {
            requestAnimationFrame(() => {
                staggerItems.forEach(el => el.classList.add('is-entered'));
            });
        };
        if (document.readyState === 'complete') {
            setTimeout(triggerEntrance, 180);
        } else {
            window.addEventListener('load', () => setTimeout(triggerEntrance, 220), { once: true });
            setTimeout(triggerEntrance, 1600);
        }
    }

    /* ------------------------------------------------------------------
       4. NAVIGATION: Glassmorphism Scroll Blur & Sliding Active Indicator
       ------------------------------------------------------------------ */
    const header = document.querySelector('.site-header');
    const mainNav = document.getElementById('mainNav');
    const navLinks = mainNav ? Array.from(mainNav.querySelectorAll('a[href^="#"]')) : [];
    let indicator = null;

    if (mainNav && navLinks.length) {
        indicator = document.createElement('span');
        indicator.className = 'nav-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        mainNav.appendChild(indicator);
    }

    function moveIndicatorTo(link) {
        if (!indicator || !link || window.innerWidth <= 860) return;
        const navRect = mainNav.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        indicator.style.width = `${linkRect.width}px`;
        indicator.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
        indicator.classList.add('visible');
    }

    const sections = navLinks
        .map(a => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    function updateNavOnScroll() {
        const y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 24);

        let activeLink = navLinks[0];
        const probe = y + 160;
        for (const sec of sections) {
            if (sec.offsetTop <= probe) {
                const match = navLinks.find(a => a.getAttribute('href') === `#${sec.id}`);
                if (match) activeLink = match;
            }
        }
        navLinks.forEach(a => a.classList.toggle('active', a === activeLink));
        if (activeLink) moveIndicatorTo(activeLink);
    }

    navLinks.forEach(link => {
        link.addEventListener('mouseenter', () => moveIndicatorTo(link));
    });
    if (mainNav) {
        mainNav.addEventListener('mouseleave', () => {
            const active = mainNav.querySelector('a.active') || navLinks[0];
            if (active) moveIndicatorTo(active);
        });
    }
    window.addEventListener('scroll', updateNavOnScroll, { passive: true });
    window.addEventListener('resize', updateNavOnScroll);
    setTimeout(updateNavOnScroll, 120);

    /* ------------------------------------------------------------------
       5. SCROLL: Growing Timeline Line
       ------------------------------------------------------------------ */
    const timeline = document.querySelector('.timeline');
    if (timeline) {
        const track = document.createElement('div');
        track.className = 'timeline-track';
        track.setAttribute('aria-hidden', 'true');
        const progress = document.createElement('div');
        progress.className = 'timeline-progress';
        track.appendChild(progress);
        timeline.insertBefore(track, timeline.firstChild);

        const items = Array.from(timeline.querySelectorAll('.timeline-item'));

        function updateTimeline() {
            const rect = timeline.getBoundingClientRect();
            const viewH = window.innerHeight;
            const start = viewH * 0.78;
            const total = rect.height;
            const passed = start - rect.top;
            const pct = Math.max(0, Math.min(100, (passed / Math.max(1, total)) * 100));
            progress.style.height = `${pct}%`;

            items.forEach(item => {
                const iRect = item.getBoundingClientRect();
                item.classList.toggle('is-active', iRect.top < viewH * 0.76);
            });
        }

        window.addEventListener('scroll', updateTimeline, { passive: true });
        window.addEventListener('resize', updateTimeline);
        updateTimeline();
    }

    /* ------------------------------------------------------------------
       6. SCROLL: Stat Counters (Count up when scrolled into view)
       ------------------------------------------------------------------ */
    function animateCounter(el) {
        if (el.dataset.counted === 'true') return;
        el.dataset.counted = 'true';
        const raw = el.textContent.trim();
        const match = raw.match(/^([\d.,]+)(.*)$/);
        if (!match) return;
        const target = parseFloat(match[1].replace(/,/g, ''));
        const suffix = match[2] || '';
        const decimals = (match[1].split('.')[1] || '').length;
        const duration = 1350;
        const startTime = performance.now();

        function step(now) {
            const t = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = target * eased;
            el.textContent = val.toFixed(decimals) + suffix;
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = raw;
        }
        requestAnimationFrame(step);
    }

    const counterEls = document.querySelectorAll('.noc-kpi strong');
    if (counterEls.length && 'IntersectionObserver' in window && !prefersReduced) {
        const counterObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.35 });
        counterEls.forEach(el => counterObserver.observe(el));
    }

    /* ------------------------------------------------------------------
       7. HOVER: Spotlight Card Glow & 3D Card Tilt
       ------------------------------------------------------------------ */
    const spotlightTargets = document.querySelectorAll('.project-card, .cert-card, .skill-card');
    spotlightTargets.forEach(card => {
        card.classList.add('spotlight-card');

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            if (!prefersReduced && card.classList.contains('project-card')) {
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -5;
                const rotateY = ((x - centerX) / centerX) * 5;
                card.classList.add('tilt-active');
                card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            if (card.classList.contains('project-card')) {
                card.classList.remove('tilt-active');
                card.style.transform = '';
            }
        });
    });

    /* ------------------------------------------------------------------
       8. HOVER: Magnetic Call-to-Action Buttons
       ------------------------------------------------------------------ */
    const magneticTargets = document.querySelectorAll('.btn-primary, .btn-ghost, .nav-cta');
    if (!prefersReduced) {
        magneticTargets.forEach(btn => {
            btn.classList.add('magnetic-btn');
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = e.clientX - (rect.left + rect.width / 2);
                const dy = e.clientY - (rect.top + rect.height / 2);
                btn.style.transform = `translate(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.26).toFixed(1)}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }
})();
