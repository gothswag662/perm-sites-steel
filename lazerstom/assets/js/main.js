/* Steel Gradient — Фанки Таун */
(function () {
    "use strict";

    var root = document.documentElement;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ---------------------------------------------------------------------
       Тема
       --------------------------------------------------------------------- */
    var themeToggle = document.getElementById("themeToggle");
    var themeMeta = document.querySelector('meta[name="theme-color"]');

    function currentTheme() {
        return root.getAttribute("data-theme") === "light" ? "light" : "dark";
    }

    function syncTheme() {
        var light = currentTheme() === "light";
        if (themeToggle) {
            themeToggle.setAttribute("aria-label", light ? "Включить тёмную тему" : "Включить светлую тему");
        }
        if (themeMeta) {
            themeMeta.setAttribute("content", light ? "#F5F8FC" : "#071224");
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {
            var next = currentTheme() === "light" ? "dark" : "light";
            root.setAttribute("data-theme", next);
            try {
                localStorage.setItem("theme", next);
            } catch (e) { /* ignore */ }
            syncTheme();
        });
    }
    syncTheme();

    /* ---------------------------------------------------------------------
       Мобильное меню
       --------------------------------------------------------------------- */
    var burger = document.getElementById("burger");
    var mobileMenu = document.getElementById("mobileMenu");
    var menuClose = document.getElementById("menuClose");

    function openMenu() {
        if (!mobileMenu) {
            return;
        }
        mobileMenu.classList.add("is-open");
        mobileMenu.setAttribute("aria-hidden", "false");
        if (burger) {
            burger.setAttribute("aria-expanded", "true");
        }
        document.body.classList.add("no-scroll");
    }

    function closeMenu() {
        if (!mobileMenu) {
            return;
        }
        mobileMenu.classList.remove("is-open");
        mobileMenu.setAttribute("aria-hidden", "true");
        if (burger) {
            burger.setAttribute("aria-expanded", "false");
        }
        if (lightbox && !lightbox.hidden) {
            return;
        }
        document.body.classList.remove("no-scroll");
    }

    if (burger) {
        burger.addEventListener("click", function () {
            if (mobileMenu && mobileMenu.classList.contains("is-open")) {
                closeMenu();
            } else {
                openMenu();
            }
        });
    }

    if (menuClose) {
        menuClose.addEventListener("click", closeMenu);
    }

    if (mobileMenu) {
        mobileMenu.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                closeMenu();
            }
        });
    }

    /* ---------------------------------------------------------------------
       Появление секций
       --------------------------------------------------------------------- */
    var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

    revealItems.forEach(function (el) {
        var grid = el.closest(".grid, .gallery-grid, .prices, .faq");
        if (!grid) {
            return;
        }
        var siblings = Array.prototype.filter.call(grid.children, function (child) {
            return child.classList && child.classList.contains("reveal");
        });
        var index = siblings.indexOf(el);
        if (index > 0) {
            el.style.transitionDelay = Math.min(index, 5) * 80 + "ms";
        }
    });

    function showAllReveals() {
        revealItems.forEach(function (el) {
            el.classList.add("is-visible");
        });
    }

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
        showAllReveals();
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
        revealItems.forEach(function (el) {
            revealObserver.observe(el);
        });
        window.addEventListener("load", function () {
            window.setTimeout(showAllReveals, 2000);
        });
    }

    /* ---------------------------------------------------------------------
       Счётчики в hero
       --------------------------------------------------------------------- */
    var counters = Array.prototype.slice.call(document.querySelectorAll(".metric__value"));

    function formatCounter(value, decimals) {
        return value.toFixed(decimals).replace(".", ",");
    }

    function runCounter(el) {
        var target = parseFloat(el.getAttribute("data-count")) || 0;
        var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
        if (reduceMotion.matches) {
            el.textContent = formatCounter(target, decimals);
            return;
        }
        var started = null;
        var duration = 1200;

        function tick(timestamp) {
            if (started === null) {
                started = timestamp;
            }
            var progress = Math.min((timestamp - started) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = formatCounter(target * eased, decimals);
            if (progress < 1) {
                window.requestAnimationFrame(tick);
            } else {
                el.textContent = formatCounter(target, decimals);
            }
        }
        window.requestAnimationFrame(tick);
    }

    if (counters.length) {
        if (reduceMotion.matches || !("IntersectionObserver" in window)) {
            counters.forEach(runCounter);
        } else {
            var counterObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        runCounter(entry.target);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.6 });
            counters.forEach(function (el) {
                counterObserver.observe(el);
            });
            window.addEventListener("load", function () {
                window.setTimeout(function () {
                    counters.forEach(function (el) {
                        if (el.textContent.trim() === "0") {
                            el.textContent = formatCounter(
                                parseFloat(el.getAttribute("data-count")) || 0,
                                parseInt(el.getAttribute("data-decimals"), 10) || 0
                            );
                        }
                    });
                }, 2200);
            });
        }
    }

    /* ---------------------------------------------------------------------
       FAQ — по одному открытому
       --------------------------------------------------------------------- */
    var faqButtons = Array.prototype.slice.call(document.querySelectorAll(".faq__button"));

    function setPanelHeight(panel, open) {
        if (!panel) {
            return;
        }
        if (open) {
            panel.style.maxHeight = panel.scrollHeight + "px";
        } else {
            panel.style.maxHeight = "0px";
        }
    }

    function closeFaq(button) {
        var panel = document.getElementById(button.getAttribute("aria-controls"));
        button.setAttribute("aria-expanded", "false");
        var item = button.closest(".faq__item");
        if (item) {
            item.classList.remove("is-open");
        }
        setPanelHeight(panel, false);
    }

    function openFaq(button) {
        var panel = document.getElementById(button.getAttribute("aria-controls"));
        button.setAttribute("aria-expanded", "true");
        var item = button.closest(".faq__item");
        if (item) {
            item.classList.add("is-open");
        }
        setPanelHeight(panel, true);
    }

    faqButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            var isOpen = button.getAttribute("aria-expanded") === "true";
            faqButtons.forEach(function (other) {
                if (other !== button && other.getAttribute("aria-expanded") === "true") {
                    closeFaq(other);
                }
            });
            if (isOpen) {
                closeFaq(button);
            } else {
                openFaq(button);
            }
        });
    });

    function refreshOpenFaq() {
        faqButtons.forEach(function (button) {
            if (button.getAttribute("aria-expanded") === "true") {
                setPanelHeight(document.getElementById(button.getAttribute("aria-controls")), true);
            }
        });
    }

    refreshOpenFaq();
    window.addEventListener("resize", refreshOpenFaq);
    window.addEventListener("load", refreshOpenFaq);

    /* ---------------------------------------------------------------------
       Услуги → подстановка в форму
       --------------------------------------------------------------------- */
    var serviceCards = Array.prototype.slice.call(document.querySelectorAll(".service-card[data-service]"));
    var serviceSelect = document.getElementById("service");

    function pickService(card) {
        var value = card.getAttribute("data-service");
        if (!value) {
            return;
        }
        if (serviceSelect) {
            if (!Array.prototype.some.call(serviceSelect.options, function (option) {
                return option.value === value;
            })) {
                var option = document.createElement("option");
                option.value = value;
                option.textContent = value;
                serviceSelect.appendChild(option);
            }
            serviceSelect.value = value;
        }
        var contacts = document.getElementById("contacts");
        if (contacts) {
            contacts.scrollIntoView({
                behavior: reduceMotion.matches ? "auto" : "smooth",
                block: "start"
            });
        }
        if (serviceSelect) {
            window.setTimeout(function () {
                serviceSelect.focus({ preventScroll: true });
            }, reduceMotion.matches ? 0 : 500);
        }
    }

    serviceCards.forEach(function (card) {
        card.addEventListener("click", function () {
            pickService(card);
        });
    });

    /* ---------------------------------------------------------------------
       Маска телефона
       --------------------------------------------------------------------- */
    var phoneInput = document.getElementById("phone");

    function maskPhone(raw) {
        var digits = (raw || "").replace(/\D/g, "");
        if (digits.length === 0) {
            return "";
        }
        if (digits.charAt(0) === "8") {
            digits = "7" + digits.slice(1);
        }
        if (digits.charAt(0) !== "7") {
            digits = "7" + digits;
        }
        digits = digits.slice(0, 11);
        var out = "+7";
        if (digits.length > 1) {
            out += " (" + digits.slice(1, 4);
        }
        if (digits.length >= 5) {
            out += ") " + digits.slice(4, 7);
        }
        if (digits.length >= 8) {
            out += "-" + digits.slice(7, 9);
        }
        if (digits.length >= 10) {
            out += "-" + digits.slice(9, 11);
        }
        return out;
    }

    if (phoneInput) {
        phoneInput.addEventListener("input", function () {
            phoneInput.value = maskPhone(phoneInput.value);
            phoneInput.removeAttribute("aria-invalid");
            var error = document.getElementById("phoneError");
            if (error) {
                error.hidden = true;
            }
        });
        phoneInput.addEventListener("focus", function () {
            if (!phoneInput.value) {
                phoneInput.value = "+7 (";
            }
        });
        phoneInput.addEventListener("blur", function () {
            if (maskPhone(phoneInput.value) === "+7") {
                phoneInput.value = "";
            }
        });
    }

    /* ---------------------------------------------------------------------
       Форма
       --------------------------------------------------------------------- */
    var leadForm = document.getElementById("leadForm");
    var nameInput = document.getElementById("name");
    var consentInput = document.getElementById("consent");
    var formStatus = document.getElementById("formStatus");

    function setFieldError(input, error, invalid) {
        if (input) {
            if (invalid) {
                input.setAttribute("aria-invalid", "true");
            } else {
                input.removeAttribute("aria-invalid");
            }
        }
        if (error) {
            error.hidden = !invalid;
        }
    }

    function validateForm() {
        var ok = true;

        var nameError = document.getElementById("nameError");
        var nameInvalid = !nameInput || nameInput.value.trim().length < 2;
        setFieldError(nameInput, nameError, nameInvalid);
        if (nameInvalid) {
            ok = false;
        }

        var phoneError = document.getElementById("phoneError");
        var digits = phoneInput ? phoneInput.value.replace(/\D/g, "") : "";
        var phoneInvalid = digits.length !== 11;
        setFieldError(phoneInput, phoneError, phoneInvalid);
        if (phoneInvalid) {
            ok = false;
        }

        var consentError = document.getElementById("consentError");
        var consentInvalid = !consentInput || !consentInput.checked;
        if (consentError) {
            consentError.hidden = !consentInvalid;
        }
        if (consentInput) {
            if (consentInvalid) {
                consentInput.setAttribute("aria-invalid", "true");
            } else {
                consentInput.removeAttribute("aria-invalid");
            }
        }
        if (consentInvalid) {
            ok = false;
        }

        return ok;
    }

    if (nameInput) {
        nameInput.addEventListener("input", function () {
            nameInput.removeAttribute("aria-invalid");
            var error = document.getElementById("nameError");
            if (error) {
                error.hidden = true;
            }
        });
    }

    if (consentInput) {
        consentInput.addEventListener("change", function () {
            consentInput.removeAttribute("aria-invalid");
            var error = document.getElementById("consentError");
            if (error) {
                error.hidden = true;
            }
        });
    }

    if (leadForm) {
        leadForm.addEventListener("submit", function (event) {
            var isValid = validateForm();
            if (!isValid) {
                event.preventDefault();
                var firstInvalid = leadForm.querySelector('[aria-invalid="true"]');
                if (firstInvalid) {
                    firstInvalid.focus();
                }
                return;
            }

            var action = leadForm.getAttribute("action") || "";
            var isDemo = action.indexOf("VASH_ID") !== -1 || action.indexOf("{{") !== -1;
            if (isDemo) {
                event.preventDefault();
                if (formStatus) {
                    formStatus.hidden = false;
                    formStatus.textContent = "Заявка отправлена! Свяжемся с вами в рабочее время.";
                }
                leadForm.reset();
                if (phoneInput) {
                    phoneInput.value = "";
                }
                var errors = leadForm.querySelectorAll(".field__error");
                Array.prototype.forEach.call(errors, function (node) {
                    node.hidden = true;
                });
                window.setTimeout(function () {
                    if (formStatus) {
                        formStatus.hidden = true;
                    }
                }, 9000);
            }
        });
    }

    /* ---------------------------------------------------------------------
       Лайтбокс
       --------------------------------------------------------------------- */
    var lightbox = document.getElementById("lightbox");
    var lightboxImg = document.getElementById("lightboxImg");
    var lightboxCaption = document.getElementById("lightboxCaption");
    var lightboxClose = document.getElementById("lightboxClose");
    var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));

    function openLightbox(item) {
        if (!lightbox || !lightboxImg) {
            return;
        }
        var img = item.querySelector("img");
        var caption = item.getAttribute("data-caption") || (img ? img.alt : "");
        lightboxImg.src = img ? (img.currentSrc || img.getAttribute("src")) : "";
        lightboxImg.alt = img ? img.alt : "";
        if (lightboxCaption) {
            lightboxCaption.textContent = caption;
        }
        lightbox.hidden = false;
        document.body.classList.add("no-scroll");
        if (lightboxClose) {
            lightboxClose.focus();
        }
    }

    function closeLightbox() {
        if (!lightbox) {
            return;
        }
        lightbox.hidden = true;
        if (lightboxImg) {
            lightboxImg.src = "";
        }
        if (!mobileMenu || !mobileMenu.classList.contains("is-open")) {
            document.body.classList.remove("no-scroll");
        }
    }

    galleryItems.forEach(function (item) {
        item.addEventListener("click", function () {
            openLightbox(item);
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener("click", closeLightbox);
    }

    if (lightbox) {
        lightbox.addEventListener("click", function (event) {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });
    }

    /* ---------------------------------------------------------------------
       Esc и ресайз
       --------------------------------------------------------------------- */
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            if (lightbox && !lightbox.hidden) {
                closeLightbox();
            }
            if (mobileMenu && mobileMenu.classList.contains("is-open")) {
                closeMenu();
            }
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 900 && mobileMenu && mobileMenu.classList.contains("is-open")) {
            closeMenu();
        }
    });
})();
