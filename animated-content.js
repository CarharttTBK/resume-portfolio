/*
  Animated Content: plain JavaScript port of the "AnimatedContent" component
  from React Bits (https://reactbits.dev/c/animations/animated-content).
  Needs GSAP and ScrollTrigger to be loaded first (see index.html).

  Usage in HTML: add  data-animate  to any element, plus optional settings such as
    data-animate-distance="60"  data-animate-direction="horizontal"  data-animate-stagger="0.1"
  With a stagger, the element's children animate one after another.
*/
(function () {
  if (!window.gsap || !window.ScrollTrigger) {
    console.warn("AnimatedContent: GSAP / ScrollTrigger did not load, animations are skipped.");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const WIPES = {
    up: "linear-gradient(to top, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    down: "linear-gradient(to bottom, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    left: "linear-gradient(to left, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    right: "linear-gradient(to right, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    center: "radial-gradient(farthest-corner at 50% 50%, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))"
  };

  const DEFAULTS = {
    container: null,
    distance: 100,
    direction: "vertical",
    reverse: false,
    duration: 0.8,
    ease: "power3.out",
    initialOpacity: 0,
    animateOpacity: true,
    scale: 1,
    blur: 0,
    rotate: 0,
    tilt: 0,
    wipe: "none",
    threshold: 0.1,
    delay: 0,
    stagger: 0,
    staggerFrom: "start",
    trigger: "scroll",
    once: true,
    scrub: false,
    disappearAfter: 0,
    disappearDuration: 0.5,
    disappearEase: "power3.in",
    onStart: null,
    onComplete: null,
    onDisappearanceComplete: null
  };

  function animateContent(el, userOptions) {
    const o = Object.assign({}, DEFAULTS, userOptions);
    const {
      distance, direction, reverse, duration, ease, initialOpacity, animateOpacity,
      scale, blur, rotate, tilt, wipe, threshold, delay, stagger, staggerFrom,
      trigger, once, scrub, disappearAfter, disappearDuration, disappearEase
    } = o;

    let scroller = o.container || null;
    if (typeof scroller === "string") scroller = document.querySelector(scroller);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const targets = stagger > 0 && el.children.length ? Array.from(el.children) : [el];
      const horizontal = direction === "horizontal";
      const axis = horizontal ? "x" : "y";
      const sign = reverse ? -1 : 1;
      const mask = WIPES[wipe];

      gsap.set(el, { visibility: "visible" });

      if (reduce) {
        if (o.onComplete) o.onComplete();
        return;
      }

      const from = {
        [axis]: distance * sign,
        scale,
        opacity: animateOpacity ? initialOpacity : 1
      };
      const to = { [axis]: 0, scale: 1, opacity: 1, duration, ease };

      if (blur > 0) {
        from.filter = `blur(${blur}px)`;
        to.filter = "blur(0px)";
      }
      if (rotate) {
        from.rotation = rotate * sign;
        to.rotation = 0;
      }
      if (tilt) {
        const tiltAxis = horizontal ? "rotationY" : "rotationX";
        from[tiltAxis] = horizontal ? -tilt * sign : tilt * sign;
        to[tiltAxis] = 0;
        from.transformPerspective = 900;
        to.transformPerspective = 900;
      }
      if (mask) {
        gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
        from["--ac-wipe"] = 0;
        to["--ac-wipe"] = 1;
      }
      if (stagger > 0) to.stagger = { each: stagger, from: staggerFrom };

      // After the animation, remove the inline styles so your normal CSS (like hover effects) works again
      const settle = () => {
        if (scrub) return;
        gsap.set(targets, {
          clearProps: mask ? "filter,transform,maskImage,webkitMaskImage" : "filter,transform"
        });
      };

      const disappear = () => {
        if (disappearAfter <= 0) return;
        const out = {
          [axis]: -distance * sign,
          scale: 0.8,
          opacity: animateOpacity ? initialOpacity : 0,
          delay: disappearAfter,
          duration: disappearDuration,
          ease: disappearEase,
          onComplete: () => { if (o.onDisappearanceComplete) o.onDisappearanceComplete(); }
        };
        if (blur > 0) out.filter = `blur(${blur}px)`;
        if (stagger > 0) out.stagger = { each: stagger, from: staggerFrom };
        gsap.to(targets, out);
      };

      const tl = gsap.timeline({
        paused: true,
        onStart: () => { if (o.onStart) o.onStart(); },
        onComplete: () => {
          if (o.onComplete) o.onComplete();
          settle();
          if (once && !scrub) disappear();
        }
      });
      tl.fromTo(targets, from, to, scrub ? 0 : Math.max(delay, 0));

      if (trigger === "mount") {
        tl.play();
        return;
      }

      const start = `top ${(1 - threshold) * 100}%`;

      if (scrub) {
        ScrollTrigger.create({
          trigger: el,
          scroller,
          start,
          end: `top ${Math.max((1 - threshold) * 100 - 45, 5)}%`,
          scrub: scrub === true ? true : Math.max(Number(scrub) || 0, 0.01),
          animation: tl
        });
        return;
      }

      ScrollTrigger.create({
        trigger: el,
        scroller,
        start,
        once,
        onEnter: () => tl.play(),
        onLeaveBack: once
          ? undefined
          : () => {
              if (mask) gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
              tl.reverse();
            }
      });
    }, el);

    return { revert: () => ctx.revert() };
  }

  /*---------- Read settings from data-animate-* attributes ----------*/
  const NUMBERS = ["distance", "duration", "initialOpacity", "scale", "blur", "rotate", "tilt",
    "threshold", "delay", "stagger", "disappearAfter", "disappearDuration"];
  const BOOLEANS = ["reverse", "animateOpacity", "once"];
  const STRINGS = ["direction", "ease", "wipe", "staggerFrom", "trigger", "disappearEase"];
  const key = name => "animate" + name.charAt(0).toUpperCase() + name.slice(1);

  function optionsFromData(el) {
    const out = {};
    NUMBERS.forEach(n => {
      const v = el.dataset[key(n)];
      if (v !== undefined && v !== "" && !isNaN(Number(v))) out[n] = Number(v);
    });
    BOOLEANS.forEach(n => {
      const v = el.dataset[key(n)];
      if (v !== undefined) out[n] = v !== "false";
    });
    STRINGS.forEach(n => {
      const v = el.dataset[key(n)];
      if (v) out[n] = v;
    });
    const scrubValue = el.dataset.animateScrub;
    if (scrubValue !== undefined) out.scrub = scrubValue === "true" ? true : Number(scrubValue) || false;
    return out;
  }

  function initAnimatedContent(defaults) {
    const items = Array.from(document.querySelectorAll("[data-animate]")).map(el =>
      animateContent(el, Object.assign({}, defaults, optionsFromData(el)))
    );
    // Images change the page height once they load, so recalculate the trigger positions
    window.addEventListener("load", () => ScrollTrigger.refresh());
    return items;
  }

  window.animateContent = animateContent;
  window.initAnimatedContent = initAnimatedContent;
})();
