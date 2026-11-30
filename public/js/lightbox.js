// js/lightbox.js
document.addEventListener('DOMContentLoaded', function () {
    // On phones a picture is already full width, so the viewer adds nothing: it only opens on tablets and desktop.
    function isPhone() { return window.matchMedia('(max-width: 767px)').matches; }
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function scrollMode() { return reduceMotion.matches ? 'auto' : 'smooth'; }

    // Every .project-images strip (the one at the top, plus any further down a case study) drags to scroll.
    Array.prototype.forEach.call(document.querySelectorAll('.project-images'), function (gallery) {
        var isDown = false;
        var moved = false;
        var startX = 0;
        var startScroll = 0;

        gallery.addEventListener('mousedown', function (e) {
            isDown = true;
            moved = false;
            gallery.classList.add('dragging');
            startX = e.pageX;
            startScroll = gallery.scrollLeft;
        });

        window.addEventListener('mousemove', function (e) {
            if (!isDown) return;
            var dx = e.pageX - startX;
            if (Math.abs(dx) > 3) moved = true;
            gallery.scrollLeft = startScroll - dx;
        });

        window.addEventListener('mouseup', function () {
            isDown = false;
            gallery.classList.remove('dragging');
        });

        // Firefox ignores -webkit-user-drag and starts its own image drag, which swallows the mouseup
        gallery.addEventListener('dragstart', function (e) { e.preventDefault(); });

        // Suppress the click-to-open-lightbox when the mousedown was actually a drag
        gallery.addEventListener('click', function (e) {
            if (moved) {
                e.stopPropagation();
                e.preventDefault();
            }
        }, true);
    });

    // Lazy images in a sideways strip only load when scrolled into view, which flashes blank while swiping.
    // Once a gallery is near the screen, load all of its images.
    if ('IntersectionObserver' in window) {
        var eager = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
                eager.unobserve(entry.target);
            });
        }, { rootMargin: '400px 0px' });
        Array.prototype.forEach.call(document.querySelectorAll('.project-images'), function (g) { eager.observe(g); });
    }

    // Phones: dots under each multi-image gallery, showing which image you're on and that it scrolls
    Array.prototype.forEach.call(document.querySelectorAll('.project-images'), function (gallery) {
        var thumbs = gallery.querySelectorAll('.project-thumb');
        if (thumbs.length < 2) return;
        var dots = document.createElement('div');
        dots.className = 'gallery-dots';
        dots.setAttribute('aria-label', 'Gallery position');
        Array.prototype.forEach.call(thumbs, function (thumb, i) {
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute('aria-label', 'Image ' + (i + 1) + ' of ' + thumbs.length);
            dot.addEventListener('click', function () {
                gallery.scrollTo({ left: thumb.offsetLeft - gallery.offsetLeft - parseFloat(getComputedStyle(gallery).paddingLeft || 0), behavior: scrollMode() });
            });
            dots.appendChild(dot);
        });
        gallery.insertAdjacentElement('afterend', dots);
        var buttons = dots.querySelectorAll('button');
        function sync() {
            // The current image is the last one whose left edge has reached the start of the strip
            var start = gallery.getBoundingClientRect().left + 24, current = 0;
            Array.prototype.forEach.call(thumbs, function (t, i) { if (t.getBoundingClientRect().left <= start) current = i; });
            if (gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 4) current = thumbs.length - 1;
            Array.prototype.forEach.call(buttons, function (b, i) { b.setAttribute('aria-current', i === current ? 'true' : 'false'); });
        }
        gallery.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('resize', sync);
        sync();

        // Swiping on past the last image glides back to the first
        var swipe = null;
        function atEnd() { return gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 4; }
        gallery.addEventListener('touchstart', function (e) {
            swipe = atEnd() ? { x: e.touches[0].clientX, y: e.touches[0].clientY, loop: false } : null;
        }, { passive: true });
        gallery.addEventListener('touchmove', function (e) {
            if (!swipe) return;
            var dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y;
            swipe.loop = dx < -50 && Math.abs(dx) > Math.abs(dy);
        }, { passive: true });
        gallery.addEventListener('touchend', function () {
            if (!swipe || !swipe.loop) { swipe = null; return; }
            swipe = null;
            // Wait for the edge bounce to settle, then glide back
            setTimeout(function () { gallery.scrollTo({ left: 0, behavior: scrollMode() }); }, 120);
        }, { passive: true });
        gallery.addEventListener('touchcancel', function () { swipe = null; }, { passive: true });
    });

    // Fullscreen viewer for inline hero videos — reuses the .lightbox overlay,
    // works even on pages that have no image gallery.
    (function () {
        var vids = document.querySelectorAll('.project-case-study .project-inline-video video, .project-case-study .stage video');
        if (!vids.length) return;

        var iconX = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x-icon lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

        var vOverlay = document.createElement('div');
        vOverlay.className = 'lightbox';
        vOverlay.innerHTML =
            '<video class="lightbox-img" loop playsinline muted></video>' +
            '<button class="lightbox-btn lightbox-close" data-lb-close>' + iconX + '</button>';
        document.body.appendChild(vOverlay);

        var lbVideo = vOverlay.querySelector('video');

        // Set only the width to the video's fitted width; height stays auto so the
        // box keeps the video's aspect ratio exactly — no letterbox, no stretch —
        // which puts the corner rounding on the picture's own edges.
        function sizeLbVideo() {
            var vw = lbVideo.videoWidth;
            var vh = lbVideo.videoHeight;
            if (!vw || !vh) return;
            var scale = Math.min(window.innerWidth / vw, (window.innerHeight * 0.85) / vh, 1);
            lbVideo.style.width = Math.round(vw * scale) + 'px';
        }
        lbVideo.addEventListener('loadedmetadata', sizeLbVideo);
        window.addEventListener('resize', function () {
            if (vOverlay.classList.contains('open')) sizeLbVideo();
        });

        function openVideo(el) {
            var source = el.querySelector('source');
            lbVideo.style.width = '';
            lbVideo.src = source ? source.src : (el.currentSrc || el.src);
            vOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
            lbVideo.currentTime = 0;
            lbVideo.play().catch(function () {});
            sizeLbVideo();
        }

        function closeVideo() {
            vOverlay.classList.remove('open');
            document.body.style.overflow = '';
            lbVideo.pause();
        }

        Array.prototype.forEach.call(vids, function (v) {
            v.addEventListener('click', function () { if (!isPhone()) openVideo(v); });
        });

        vOverlay.querySelector('[data-lb-close]').addEventListener('click', function (e) {
            e.stopPropagation();
            closeVideo();
        });

        vOverlay.addEventListener('click', function (e) {
            if (e.target === vOverlay || e.target === lbVideo) closeVideo();
        });

        document.addEventListener('keydown', function (e) {
            if (vOverlay.classList.contains('open') && e.key === 'Escape') closeVideo();
        });
    })();

    var galleries = document.querySelectorAll('.project-images');
    if (!galleries.length) return;

    // Each gallery gets its own set in the viewer, so arrows only step through that strip.
    var images = [];

    var iconLeft = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left-icon lucide-arrow-left"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>';
    var iconRight = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right-icon lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
    var iconClose = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x-icon lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

    var overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.innerHTML =
        '<img class="lightbox-img" src="" alt="">' +
        '<div class="lightbox-controls">' +
        '<button class="lightbox-btn" data-lb-prev>' + iconLeft + '</button>' +
        '<span class="lightbox-counter"></span>' +
        '<button class="lightbox-btn" data-lb-next>' + iconRight + '</button>' +
        '</div>' +
        '<button class="lightbox-btn lightbox-close" data-lb-close>' + iconClose + '</button>';
    document.body.appendChild(overlay);

    var img = overlay.querySelector('.lightbox-img');
    var counter = overlay.querySelector('.lightbox-counter');
    var current = 0;

    function show(index) {
        current = ((index % images.length) + images.length) % images.length;
        img.src = images[current].src;
        img.alt = images[current].alt;
        counter.textContent = (current + 1) + ' / ' + images.length;
    }

    // Preload every image in a set as soon as its viewer opens, so swiping never shows a blank
    var preloaded = {};
    function preload(set) {
        set.forEach(function (item) {
            if (preloaded[item.src]) return;
            var im = new Image();
            im.decoding = 'async';
            im.src = item.src;
            preloaded[item.src] = im;
        });
    }
    function ready(src) {
        var im = preloaded[src];
        if (!im || (im.complete && im.naturalWidth)) return Promise.resolve();
        return (im.decode ? im.decode() : new Promise(function (r) { im.onload = r; })).catch(function () {});
    }

    function open(set, index) {
        images = set;
        touch = null;
        resetDrag(false);
        overlay.style.backgroundColor = '';
        preload(set);
        show(index);
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    Array.prototype.forEach.call(galleries, function (gallery) {
        var thumbs = gallery.querySelectorAll('.project-thumb');
        var set = Array.prototype.map.call(thumbs, function (thumb) {
            var img = thumb.querySelector('img');
            return { src: img.currentSrc || img.src, alt: img.alt };
        });
        Array.prototype.forEach.call(thumbs, function (thumb, i) {
            thumb.addEventListener('click', function () {
                if (isPhone()) return;   // phones swipe the strip itself; the viewer is for tablets and desktop
                open(set, i);
            });
        });
    });

    overlay.querySelector('[data-lb-prev]').addEventListener('click', function (e) {
        e.stopPropagation();
        show(current - 1);
    });

    overlay.querySelector('[data-lb-next]').addEventListener('click', function (e) {
        e.stopPropagation();
        show(current + 1);
    });

    overlay.querySelector('[data-lb-close]').addEventListener('click', function (e) {
        e.stopPropagation();
        close();
    });

    // Touch: swipe left or right to change image (the neighbouring images slide in with your finger, like a
    // carousel), or swipe down to close.
    var touch = null, dragged = false;
    var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
    // Reduce Motion: the image still follows your finger, but swipes finish without the glide
    function easeOut() { return reduceMotion.matches ? 'none' : 'transform 0.28s ' + EASE + ', opacity 0.28s'; }
    var GAP = 24;
    // The images either side, parked off screen and shown only while swiping
    function makeSide() {
        var el = document.createElement('img');
        el.className = 'lightbox-img lightbox-side';
        el.alt = '';
        el.setAttribute('aria-hidden', 'true');
        overlay.appendChild(el);
        return el;
    }
    var sidePrev = makeSide(), sideNext = makeSide();
    var centre = { x: 0, y: 0 };
    function wrap(i) { return ((i % images.length) + images.length) % images.length; }
    function placeSides() {
        var r = img.getBoundingClientRect();
        centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        [sidePrev, sideNext].forEach(function (el, k) {
            el.src = images[wrap(current + (k === 0 ? -1 : 1))].src;
            el.style.left = centre.x + 'px';
            el.style.top = centre.y + 'px';
            el.style.visibility = 'visible';
        });
    }
    function hideSides() { sidePrev.style.visibility = sideNext.style.visibility = 'hidden'; }
    function setX(x, animate) {
        var t = animate ? easeOut() : '';
        var w = window.innerWidth;
        img.style.transition = sidePrev.style.transition = sideNext.style.transition = t;
        img.style.transform = 'translateX(' + x + 'px)';
        sidePrev.style.transform = 'translate(-50%, -50%) translateX(' + (x - w - GAP) + 'px)';
        sideNext.style.transform = 'translate(-50%, -50%) translateX(' + (x + w + GAP) + 'px)';
    }
    function setDown(y) {
        img.style.transform = 'translateY(' + y + 'px) scale(' + Math.max(0.85, 1 - y / 1200) + ')';
        overlay.style.backgroundColor = 'color-mix(in srgb, var(--bg) ' + Math.round(75 * Math.max(0, 1 - y / 400)) + '%, transparent)';
    }
    function resetDrag(animate) {
        img.style.transition = animate ? easeOut() : '';
        img.style.transform = '';
        img.style.opacity = '';
        overlay.style.backgroundColor = '';
        if (!animate) hideSides();
        else if (sidePrev.style.visibility === 'visible') { setX(0, true); setTimeout(hideSides, 300); }
    }
    overlay.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1 || e.target.closest('.lightbox-btn')) return;
        var t = e.touches[0];
        touch = { x: t.clientX, y: t.clientY, time: Date.now(), axis: null, dx: 0, dy: 0 };
        dragged = false;
        img.style.transition = '';
    }, { passive: true });
    overlay.addEventListener('touchmove', function (e) {
        if (!touch) return;
        var t = e.touches[0];
        touch.dx = t.clientX - touch.x;
        touch.dy = t.clientY - touch.y;
        if (!touch.axis && Math.abs(touch.dx) + Math.abs(touch.dy) > 10) {
            touch.axis = Math.abs(touch.dx) > Math.abs(touch.dy) ? 'x' : 'y';
            if (touch.axis === 'x' && images.length > 1) placeSides();
        }
        if (!touch.axis) return;
        dragged = true;
        e.preventDefault();
        if (touch.axis === 'x' && images.length > 1) setX(touch.dx, false);
        else if (touch.axis === 'y' && touch.dy > 0) setDown(touch.dy);
    }, { passive: false });
    // iOS sometimes cancels a touch midway (it takes over the gesture): put everything back rather than leave it stuck
    overlay.addEventListener('touchcancel', function () {
        touch = null;
        resetDrag(true);
    });
    overlay.addEventListener('touchend', function () {
        if (!touch) return;
        var t = touch; touch = null;
        var fast = Date.now() - t.time < 250;
        if (t.axis === 'x' && images.length > 1 && (Math.abs(t.dx) > 60 || (fast && Math.abs(t.dx) > 25))) {
            // Carry on the slide: the current image goes off, the neighbour finishes sliding into the middle
            var dir = t.dx < 0 ? 1 : -1;
            var w = window.innerWidth;
            setX(-dir * (w + GAP), true);
            setTimeout(function () {
                // Swap the real image to the one now in the middle, then put everything back without animating
                show(current + dir);
                img.style.transition = sidePrev.style.transition = sideNext.style.transition = '';
                img.style.transform = '';
                hideSides();
            }, 290);
        } else if (t.axis === 'y' && (t.dy > 110 || (fast && t.dy > 40))) {
            img.style.transition = easeOut();
            img.style.transform = 'translateY(' + window.innerHeight * 0.6 + 'px) scale(0.85)';
            img.style.opacity = '0';
            setTimeout(function () { close(); resetDrag(false); }, 220);
        } else {
            resetDrag(true);
        }
    });

    overlay.addEventListener('click', function (e) {
        if (dragged) { dragged = false; return; }   // a swipe isn't a tap
        if (e.target === overlay || e.target === img) close();
    });

    document.addEventListener('keydown', function (e) {
        if (!overlay.classList.contains('open')) return;
        if (e.key === 'ArrowRight') show(current + 1);
        else if (e.key === 'ArrowLeft') show(current - 1);
        else if (e.key === 'Escape') close();
    });

    // Scroll wheel / trackpad: one image per gesture. A single trackpad swipe sends dozens of wheel events,
    // so step once, then ignore the rest until the gesture has stopped for a moment.
    var wheelQuietUntil = 0;
    overlay.addEventListener('wheel', function (e) {
        e.preventDefault();
        var now = Date.now(), quiet = now >= wheelQuietUntil;
        wheelQuietUntil = now + 250;
        if (!quiet || Math.max(Math.abs(e.deltaX), Math.abs(e.deltaY)) < 4) return;
        show(current + ((e.deltaY || e.deltaX) > 0 ? 1 : -1));
    }, { passive: false });
});
