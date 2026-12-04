function initPageTransition() {
  let pageTransitionTl = gsap.timeline({
    onStart: () => {
      gsap.set(".transition_wrap", { display: "block" });
    },
    onComplete: () => {
      gsap.set(".transition_wrap", { display: "none" });
    },
    defaults: {
      ease: "linear"
    }
  });

  // Play the timeline only after the layout is ready
  pageTransitionTl.to(".transition_layout", {
    // opacity: 0,
    transformOrigin: "top center",
    scaleY: 0,
    duration: 0.5,
    ease: "expo.inOut"
  });

  // Pre-process all valid links
  const validLinks = Array.from(document.querySelectorAll("a")).filter(link => {
    const href = link.getAttribute("href") || "";
    const hostname = new URL(link.href, window.location.origin).hostname;

    return (
      hostname === window.location.hostname && // Same domain
      !href.startsWith("#") && // Not an anchor link
      link.getAttribute("target") !== "_blank" && // Not opening in a new tab
      !link.hasAttribute("data-transition-prevent") // No 'data-transition-prevent' attribute
    );
  });

  // Add event listeners to pre-processed valid links
  validLinks.forEach(link => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const destination = link.href;

      // Show loading layout with animation
      gsap.set(".transition_wrap", { display: "block" });
      gsap.fromTo(
        ".transition_layout", { scaleY: 0 },
        {
          transformOrigin: "bottom center",
          scaleY: 1,
          duration: .5,
          ease: "expo.inOut",
          onComplete: () => {
            window.location.href = destination;
          }
        }
      );
    });
  });
}

function initPageLoad() {

  gsap.set(".load_wrap", { display: 'flex' })

  let pageLoadTl = gsap.timeline();

  pageLoadTl
    .from(".load_letter", {
      yPercent: 150,
      stagger: 0.1,
      ease: "expo.inOut",
      duration: 1.5,
    }, "+=0.1")
    .to(".load_letter", {
      yPercent: -150,
      stagger: 0.1,
      ease: "expo.inOut",
      duration: 1,
    }, "+=0.1")
    .set(".transition_wrap", { display: "none" })
    .to(".load_wrap", {
      ease: "expo.inOut",
      autoAlpha: 0,
      duration: 1,
    })
    .set(".load_wrap", { display: "none" });

  sessionStorage.setItem('load', 'true');
}

if (sessionStorage.getItem('load') == null) {
  initPageLoad();
} else {
  initPageTransition();
}

function initStickyTitleScroll() {
  document.querySelectorAll('[data-sticky-title="wrap"]').forEach((
    t => {
      const e = Array.from(t.querySelectorAll('[data-sticky-title="heading"]')),
        o = gsap.timeline({
          scrollTrigger: {
            trigger: t,
            start: "top 40%",
            end: "bottom bottom",
            scrub: !0
          }
        }),
        a = .7,
        r = .7,
        i = .15;
      e.forEach(((t, n) => {
        t.setAttribute("aria-label", t.textContent);
        const s =
          new SplitText(t, { type: "words,chars" });
        s.words.forEach((t => t.setAttribute("aria-hidden", "true"))), gsap.set(
          t, { visibility: "visible" });
        const l = gsap.timeline();
        l.from(s.chars, {
            autoAlpha: 0,
            stagger: { amount: a, from: "start" },
            duration: a
          }), n < e.length - 1 && l.to(s.chars, {
            autoAlpha: 0,
            stagger: { amount: r, from: "end" },
            duration: r
          }), 0 === n ? o.add(l) : o
          .add(l, `-=${i}`)
      }))
    }))
}

function initCardScroll() {
  document.querySelectorAll('[data-card-scroll="wrap"]').forEach((
    t => {
      const e = t.querySelectorAll('[data-card-scroll="card"]');
      gsap.timeline({
        scrollTrigger: {
          trigger: t,
          start: "top 90%",
          end: "bottom top",
          toggleActions: "play none none reverse"
        }
      }).from(e, {
        y: 80,
        stagger: .1,
        ease: "back.out(1.7)"
      })
    }))
}

function initFadeScroll() {
  document.querySelectorAll('[data-fade-scroll="fade"]').forEach((
    t => {
      gsap.timeline({
        scrollTrigger: {
          trigger: t,
          start: "top 90%",
          end: "bottom top",
          toggleActions: "play none none reverse"
        }
      }).from(t, {
        y: 40,
        autoAlpha: 0,
        ease: "power2.out",
        duration: .3
      })
    }))
}

function initAccordionCSS() {
  document.querySelectorAll("[data-accordion-css-init]").forEach((
    t => {
      const e = "true" === t.getAttribute("data-accordion-close-siblings");
      t.addEventListener("click", (o => {
        const a = o.target.closest(
          "[data-accordion-toggle]");
        if (!a) return;
        const r = a.closest(
          "[data-accordion-status]");
        if (!r) return;
        const i = "active" === r
          .getAttribute("data-accordion-status");
        r.setAttribute("data-accordion-status", i ? "not-active" : "active"), e && !i && t
          .querySelectorAll('[data-accordion-status="active"]').forEach((t => {
            t !== r &&
              t.setAttribute("data-accordion-status", "not-active")
          }))
      }))
    }))
}

function initFilterBasic() {
  // Find all filter groups on the page
  const groups = document.querySelectorAll('[data-filter-group]');

  groups.forEach((group) => {
    const buttons = group.querySelectorAll('[data-filter-target]');
    const items = group.querySelectorAll('[data-filter-name]');
    const transitionDelay = 300; // Delay for transition effect (in milliseconds)

    // Function to update the status and accessibility attributes of items
    const updateStatus = (element, shouldBeActive) => {
      // If the item should be active, set it to "active", otherwise "not-active"
      element.setAttribute('data-filter-status', shouldBeActive ? 'active' : 'not-active');
      element.setAttribute('aria-hidden', shouldBeActive ? 'false' : 'true');
    };

    // Function to handle filtering logic when a button is clicked
    const handleFilter = (target) => {
      // Loop through all items and ensure every item transitions out first
      items.forEach((item) => {
        const shouldBeActive = target === 'All' || item.getAttribute(
          'data-filter-name') === target;
        const currentStatus = item.getAttribute('data-filter-status');

        // Only transition items currently visible (status: active)
        if (currentStatus === 'active') {
          item.setAttribute('data-filter-status', 'transition-out');
          // After the transition delay, set the final status
          setTimeout(() => updateStatus(item, shouldBeActive), transitionDelay);
        } else {
          // For items not currently visible, simply update their status after the delay
          setTimeout(() => updateStatus(item, shouldBeActive), transitionDelay);
        }
      });

      // Update the active status for all buttons
      buttons.forEach((button) => {
        const isActive = button.getAttribute('data-filter-target') === target;
        button.setAttribute('data-filter-status', isActive ? 'active' : 'not-active');
        button.setAttribute('aria-pressed', isActive ? 'true' :
          'false'); // Accessibility: indicate active state
      });
    };

    // Attach click event listeners to each button
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const target = button.getAttribute('data-filter-target');

        // If the button is already active, do nothing
        if (button.getAttribute('data-filter-status') === 'active') return;

        // Trigger the filter logic with the selected target
        handleFilter(target);
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initStickyTitleScroll();
  initCardScroll();
  initFadeScroll();
  initAccordionCSS();
  initFilterBasic();

  const footerWrap = document.querySelector(".footer_wrap");
  const footerGradient = document.querySelector(".footer_gradient_wrap");

  if (footerWrap && footerGradient) {
    gsap.from(footerGradient, {
      scale: 0,
      scrollTrigger: {
        trigger: footerWrap,
        start: "center bottom",
        end: "bottom bottom",
        scrub: 1
      }
    });
  }
  
  const cardMasks = document.querySelectorAll(".full_card_mask");
  
  if (cardMasks.length) {
    cardMasks.forEach((mask) => {
      const wrap = mask.closest(".full_card_wrap") || mask;
      gsap.from(mask, {
        height: "200%",
        scrollTrigger: {
          trigger: wrap,
          start: "90% bottom",
          end: "center center",
          scrub: 1
        }
      });
    });
  }
});
