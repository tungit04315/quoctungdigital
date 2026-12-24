
(function(){
    var dock = document.querySelector('[data-hm-dock-v2]');
    if (!dock) return;
    var hasAi = !!dock.querySelector('.hm-dock__item--ai');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // 1. Homepage hero reveal + iOS Dynamic Island 2-stage intro (once per session!)
    var hero = document.getElementById('hm-hero') || (window.innerWidth < 768 ? document.querySelector('[data-ai-hero]') : null);
    var seenKey = 'npm_dock_ai_seen_v1';
    var alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem(seenKey) === '1'; } catch (e) {}

    var introStarted = false;
    var introDone = alreadySeen || !hasAi || reduce;
    var introTimer = 0;
    var openTimer = 0;
    var readyForMac = introDone;

    if (!introDone) {
        dock.classList.add('is-ai-orb');
    }

    function finishIntro() {
        if (introDone) return;
        introDone = true;
        if (openTimer) clearTimeout(openTimer);
        if (introTimer) clearTimeout(introTimer);
        dock.classList.remove('is-ai-orb');
        dock.classList.remove('is-ai-intro');
        try { sessionStorage.setItem(seenKey, '1'); } catch (e) {}
        setTimeout(function() { readyForMac = true; }, 950);
    }

    function startIntro() {
        if (introStarted || introDone) return;
        introStarted = true;
        // Stage 1: calm AI orb pause (900ms) -> Stage 2: slow liquid bloom into Dynamic Island pill
        openTimer = setTimeout(function() {
            if (introDone) return;
            dock.classList.remove('is-ai-orb');
            dock.classList.add('is-ai-intro');
            try { sessionStorage.setItem(seenKey, '1'); } catch (e) {}
            // Stage 3: hold comfortably for 3.8s, then gently morph into macOS Dock
            introTimer = setTimeout(finishIntro, 3800);
        }, 900);
    }

    if (hero) {
        var shown = null;
        var checkHero = function() {
            var on = window.scrollY > Math.min(hero.offsetHeight * 0.55, window.innerHeight * 0.7);
            if (on === shown) return;
            shown = on;
            dock.classList.toggle('is-wait', !on);
            if (on) startIntro();
        };
        window.addEventListener('scroll', checkHero, { passive: true });
        checkHero();
    } else if (!introDone) {
        setTimeout(startIntro, 260);
    }

    // 2. Silky 60/120fps macOS Dock spring-lerp physics (zero layout feedback jitter)
    if (fine && !reduce) {
        var items = Array.prototype.slice.call(dock.querySelectorAll('.hm-dock__item'));
        var cur = items.map(function() { return 0; });
        var baseCenters = [];
        var hovering = false;
        var mx = 0;
        var raf = 0;

        function measureBase() {
            baseCenters = items.map(function(it) {
                var r = it.getBoundingClientRect();
                return r.width > 10 ? (r.left + r.width / 2) : null;
            });
        }

        function tick() {
            raf = 0;
            var moving = false;
            for (var i = 0; i < items.length; i++) {
                var target = 0;
                if (hovering && baseCenters[i] !== null) {
                    var dist = Math.abs(mx - baseCenters[i]);
                    var n = Math.max(0, 1 - dist / 118);
                    target = 0.5 - 0.5 * Math.cos(n * Math.PI);
                }
                var diff = target - cur[i];
                if (Math.abs(diff) > 0.002) {
                    cur[i] += diff * 0.22;
                    moving = true;
                } else {
                    cur[i] = target;
                }
                var f = cur[i];
                var it = items[i];
                if (f > 0.001) {
                    var sc = 1 + f * 0.42;
                    var lift = -f * 10;
                    var push = f * 9.5;
                    it.style.transform = 'translate3d(0,' + lift.toFixed(2) + 'px,0) scale(' + sc.toFixed(3) + ')';
                    it.style.marginLeft = push.toFixed(2) + 'px';
                    it.style.marginRight = push.toFixed(2) + 'px';
                    it.style.zIndex = f > 0.4 ? '4' : (f > 0.1 ? '2' : '');
                } else {
                    it.style.transform = '';
                    it.style.marginLeft = '';
                    it.style.marginRight = '';
                    it.style.zIndex = '';
                }
            }
            if (moving) {
                raf = requestAnimationFrame(tick);
            } else if (!hovering) {
                dock.classList.remove('is-mac-live');
            }
        }

        function startLoop() {
            if (!raf) raf = requestAnimationFrame(tick);
        }

        dock.addEventListener('pointerenter', function(e) {
            if (!readyForMac || dock.classList.contains('is-ai-intro')) return;
            hovering = true;
            mx = e.clientX;
            if (!dock.classList.contains('is-mac-live')) {
                measureBase();
                dock.classList.add('is-mac-live');
            }
            startLoop();
        });
        dock.addEventListener('pointermove', function(e) {
            if (!readyForMac || dock.classList.contains('is-ai-intro')) return;
            if (!hovering) {
                hovering = true;
                measureBase();
                dock.classList.add('is-mac-live');
            }
            mx = e.clientX;
            startLoop();
        });
        dock.addEventListener('pointerleave', function() {
            hovering = false;
            startLoop();
        });
        window.addEventListener('resize', function() {
            if (!hovering) baseCenters = [];
        });
    }
})();
