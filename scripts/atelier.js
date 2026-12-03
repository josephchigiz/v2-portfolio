const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const lenis = window.Lenis && new window.Lenis({
      autoRaf: false,
      duration: 1.1,
      lerp: 0,
      easing: (value) => value === 1 ? 1 : 1 - Math.pow(2, -10 * value),
      wheelMultiplier: 1,
    });
    const tick = (time) => lenis?.raf(time * 1000);
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    gsap.utils.toArray("[data-speed]").forEach((element) => {
      gsap.to(element, {
        y: () => Math.min(innerHeight, 760) * (1 - Number(element.dataset.speed)),
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    });
    gsap.utils.toArray("[data-reveal], .card, .contact-inner").forEach((element) => {
      gsap.from(element, {
        y: 22, duration: 0.65, ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 95%", once: true },
      });
    });

    const hover = matchMedia("(hover: hover) and (pointer: fine)");
    const splitCleanups = [];
    if (hover.matches) {
      document.querySelector(".grain defs").insertAdjacentHTML("beforeend", `
        <filter id="red-channel" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>
        <filter id="blue-channel" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter>
      `);
      document.querySelectorAll(".split").forEach((frame) => {
        const image = frame.querySelector("img");
        const channels = ["red", "blue"].map((color) => {
          const channel = document.createElement("span");
          const copy = image.cloneNode();
          copy.alt = "";
          channel.className = `channel channel-${color}`;
          channel.setAttribute("aria-hidden", "true");
          channel.append(copy);
          frame.append(channel);
          return channel;
        });
        const enter = () => gsap.to(channels, {
          x: (index) => index ? 6 : -6, y: (index) => index ? -2 : 2,
          skewX: 2, opacity: 0.62, duration: 0.5, ease: "power3.out", overwrite: true,
        });
        const leave = () => gsap.to(channels, {
          x: 0, y: 0, skewX: 0, opacity: 0, duration: 0.6, ease: "power3.out", overwrite: true,
        });
        frame.addEventListener("pointerenter", enter);
        frame.addEventListener("pointerleave", leave);
        splitCleanups.push(() => {
          frame.removeEventListener("pointerenter", enter);
          frame.removeEventListener("pointerleave", leave);
          gsap.killTweensOf(channels);
          channels.forEach((channel) => channel.remove());
        });
      });
    }

    const loader = document.querySelector(".loader");
    let cleanupLoader = () => {};
    if (loader && !location.hash && !history.state?.atelierIntroPlayed) {
      history.replaceState({ ...history.state, atelierIntroPlayed: true }, "");
      const button = loader.querySelector("button");
      const terminal = loader.querySelector(".terminal");
      const counter = terminal.querySelector("strong");
      const progress = { value: 0 };
      const page = [...document.querySelectorAll("body > .skip, header, main, footer")];
      loader.hidden = false;
      document.body.classList.add("loading");
      page.forEach((element) => { element.inert = true; });
      lenis?.stop();
      window.scrollTo(0, 0);
      let exiting = false;
      let wipe;
      const finish = () => {
        intro.kill();
        wipe?.kill();
        unlock.kill();
        button.removeEventListener("click", skip);
        loader.hidden = true;
        document.body.classList.remove("loading");
        page.forEach((element) => { element.inert = false; });
        lenis?.start();
      };
      const exit = () => {
        if (exiting) return;
        exiting = true;
        intro.kill();
        wipe = gsap.to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "power4.inOut", onComplete: finish });
      };
      const skip = () => exit();
      button.addEventListener("click", skip);
      const unlock = gsap.delayedCall(0.6, () => { button.disabled = false; });
      const intro = gsap.timeline({ onComplete: exit });
      intro.fromTo(terminal, { scale: 0.4 }, { scale: 1, duration: 1.8, ease: "expo.inOut" }, 0);
      intro.to(progress, {
        value: 100, duration: 1.8, ease: "expo.inOut",
        onUpdate: () => { counter.textContent = `${String(Math.round(progress.value)).padStart(3, "0")}%`; },
      }, 0);
      intro.to({}, { duration: 0.2 });
      cleanupLoader = finish;
    }

    return () => {
      cleanupLoader();
      splitCleanups.forEach((cleanup) => cleanup());
      document.querySelector("#red-channel")?.remove();
      document.querySelector("#blue-channel")?.remove();
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  });
}
