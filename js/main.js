'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // Prevent inspection / basic source stealing
    document.addEventListener('contextmenu', e => e.preventDefault());
    
    document.addEventListener('keydown', e => {
        // Disable F12
        if (e.key === 'F12') {
            e.preventDefault();
            return false;
        }
        // Disable Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (Chrome/Firefox devtools)
        if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) {
            e.preventDefault();
            return false;
        }
        // Disable Cmd+Opt+I, Cmd+Opt+J, Cmd+Opt+C (Mac devtools)
        if (e.metaKey && e.altKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) {
            e.preventDefault();
            return false;
        }
        // Disable Ctrl+U or Cmd+U (View Source)
        if ((e.ctrlKey || e.metaKey) && (e.key === 'U' || e.key === 'u')) {
            e.preventDefault();
            return false;
        }
        // Disable Ctrl+S or Cmd+S (Save Page)
        if ((e.ctrlKey || e.metaKey) && (e.key === 'S' || e.key === 's')) {
            e.preventDefault();
            return false;
        }
    });

    // Sanitization utility
    function sanitizeInput(str, maxLen = 500) {
        if (typeof str !== 'string') return '';
        return str.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
    }

    // Submission rate limiter (5s cooldown)
    const cooldowns = new Map();
    function isRateLimited(formId, duration = 5000) {
        const now = Date.now();
        const last = cooldowns.get(formId) || 0;
        if (now - last < duration) return true;
        cooldowns.set(formId, now);
        return false;
    }

    // Bot detection honeypot check
    function checkHoneypot(form) {
        const hp = form.querySelector('.hp-field');
        return !(hp && hp.value.length > 0);
    }

    // Sticky header & active nav highlights
    const header = document.getElementById('site-header');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 40);
        }

        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 120) {
                current = sec.id;
            }
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    });

    // Mobile drawer navigation
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileClose = document.getElementById('mobile-menu-close');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function openMenu() {
        if (!mobileDrawer) return;
        mobileDrawer.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function closeMenu() {
        if (!mobileDrawer) return;
        mobileDrawer.classList.remove('open');
        document.body.style.overflow = '';
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMenu);
    if (mobileClose) mobileClose.addEventListener('click', closeMenu);
    mobileLinks.forEach(l => l.addEventListener('click', closeMenu));

    if (mobileDrawer) {
        mobileDrawer.addEventListener('click', e => {
            if (e.target === mobileDrawer) closeMenu();
        });
    }

    // Render photo strip safely to prevent XSS
    const photoStrip = document.getElementById('gallery-strip');

    if (photoStrip && typeof GALLERY_IMAGES !== 'undefined' && GALLERY_IMAGES.length > 0) {
        const total = GALLERY_IMAGES.length;
        const picks = [
            GALLERY_IMAGES[Math.floor(total * 0.1)],
            GALLERY_IMAGES[Math.floor(total * 0.5)],
            GALLERY_IMAGES[Math.floor(total * 0.85)]
        ].filter(Boolean);

        picks.forEach((imgData, idx) => {
            const card = document.createElement('div');
            card.className = 'photo-strip-card';
            card.setAttribute('data-index', String(idx));

            const img = document.createElement('img');
            img.src = imgData.thumbnail;
            img.alt = 'Huafrid Billimoria training';
            img.loading = 'lazy';

            const expand = document.createElement('div');
            expand.className = 'photo-strip-expand';
            const icon = document.createElement('i');
            icon.className = 'fa-solid fa-expand';
            expand.appendChild(icon);

            card.appendChild(img);
            card.appendChild(expand);
            card.addEventListener('click', () => openLightbox(idx, picks));
            photoStrip.appendChild(card);
        });
    }

    // Lightbox behavior
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-main-img');
    const lightboxClose = document.getElementById('lightbox-close-btn');
    const lightboxPrev = document.getElementById('lightbox-prev-btn');
    const lightboxNext = document.getElementById('lightbox-next-btn');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxLoader = document.getElementById('lightbox-loader');

    let lbImages = [];
    let lbCurrent = 0;

    function openLightbox(index, images) {
        if (!lightbox) return;
        lbImages = images;
        lbCurrent = index;
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        loadLightboxImage();
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lightboxImg) {
            lightboxImg.classList.remove('loaded');
            lightboxImg.src = '';
        }
    }

    function loadLightboxImage() {
        if (!lightboxImg || !lbImages.length) return;
        const imgData = lbImages[lbCurrent];
        if (!imgData) return;
        if (lightboxLoader) lightboxLoader.classList.add('active');
        lightboxImg.classList.remove('loaded');
        lightboxImg.src = imgData.full;
        lightboxImg.onload = () => {
            if (lightboxLoader) lightboxLoader.classList.remove('active');
            lightboxImg.classList.add('loaded');
        };
        if (lightboxCounter) {
            lightboxCounter.textContent = `${lbCurrent + 1} of ${lbImages.length}`;
        }
    }

    function navigateLightbox(dir) {
        lbCurrent = (lbCurrent + dir + lbImages.length) % lbImages.length;
        loadLightboxImage();
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', e => { e.stopPropagation(); navigateLightbox(-1); });
    if (lightboxNext) lightboxNext.addEventListener('click', e => { e.stopPropagation(); navigateLightbox(1); });
    
    if (lightbox) {
        lightbox.addEventListener('click', e => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) closeLightbox();
        });
    }

    document.addEventListener('keydown', e => {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigateLightbox(-1);
        if (e.key === 'ArrowRight') navigateLightbox(1);
    });

    // Inquiry Form
    const inquiryForm = document.getElementById('sponsorship-inquiry-form');
    const formSuccess = document.getElementById('form-success');
    const resetFormBtn = document.getElementById('reset-form-btn');

    if (inquiryForm && formSuccess) {
        inquiryForm.addEventListener('submit', e => {
            e.preventDefault();

            if (!checkHoneypot(inquiryForm)) return;
            if (isRateLimited('inquiry-form')) return;

            const name = document.getElementById('form-name');
            const org = document.getElementById('form-org');
            const email = document.getElementById('form-email');
            const msg = document.getElementById('form-message');

            if (name) name.value = sanitizeInput(name.value, 100);
            if (org) org.value = sanitizeInput(org.value, 150);
            if (email) email.value = sanitizeInput(email.value, 254);
            if (msg) msg.value = sanitizeInput(msg.value, 2000);

            const submitBtn = document.getElementById('submit-inquiry-btn');
            const span = submitBtn ? submitBtn.querySelector('span') : null;

            if (submitBtn) {
                submitBtn.disabled = true;
                if (span) span.textContent = 'Sending…';
            }

            setTimeout(() => {
                inquiryForm.style.display = 'none';
                formSuccess.style.display = 'flex';
                inquiryForm.reset();
                if (submitBtn) {
                    submitBtn.disabled = false;
                    if (span) span.textContent = 'Submit Inquiry';
                }
            }, 1400);
        });

        if (resetFormBtn) {
            resetFormBtn.addEventListener('click', () => {
                formSuccess.style.display = 'none';
                inquiryForm.style.display = 'flex';
            });
        }
    }

    // Media kit modal & download
    const modal = document.getElementById('media-kit-modal');
    const modalClose = document.getElementById('modal-close-btn');
    const downloadForm = document.getElementById('media-kit-download-form');
    const downloadSuccess = document.getElementById('download-success-msg');
    const directLink = document.getElementById('direct-download-link');
    const downloadBtns = document.querySelectorAll('.download-media-kit-btn');

    function openModal(e) {
        e.preventDefault();
        if (!modal) return;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (downloadForm) downloadForm.style.display = 'flex';
        if (downloadSuccess) downloadSuccess.style.display = 'none';
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    downloadBtns.forEach(btn => btn.addEventListener('click', openModal));
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
    });

    function triggerFileDownload() {
        const text = 'Huafrid Billimoria Digital Media Kit — LA28 Campaign';
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Huafrid_Billimoria_Media_Kit_2026.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    if (downloadForm && downloadSuccess) {
        downloadForm.addEventListener('submit', e => {
            e.preventDefault();

            if (!checkHoneypot(downloadForm)) return;
            if (isRateLimited('media-kit-form')) return;

            const name = document.getElementById('mk-name');
            const email = document.getElementById('mk-email');
            const org = document.getElementById('mk-org');

            if (name) name.value = sanitizeInput(name.value, 100);
            if (email) email.value = sanitizeInput(email.value, 254);
            if (org) org.value = sanitizeInput(org.value, 150);

            const submitBtn = downloadForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = 'Preparing… <i class="fa-solid fa-spinner fa-spin" style="margin-left: 8px;"></i>';
            }
            setTimeout(() => {
                downloadForm.style.display = 'none';
                downloadSuccess.style.display = 'flex';
                triggerFileDownload();
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = 'Download PDF Media Kit <i class="fa-solid fa-download" style="margin-left: 8px;"></i>';
                }
            }, 1000);
        });
    }

    if (directLink) {
        directLink.addEventListener('click', e => { e.preventDefault(); triggerFileDownload(); });
    }

});
