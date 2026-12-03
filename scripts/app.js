const cursor = document.getElementById("cursor");
const pointer = matchMedia("(hover: hover) and (pointer: fine)");

if (cursor) {
  const tooltip = cursor.querySelector(".cursor-tooltip");
  let x = 0;
  let y = 0;
  let cursorX = 0;
  let cursorY = 0;
  let frame = 0;

  function updateHover(target) {
    const active = Boolean(target?.closest("a, i, .ham-menu, .logo-img"));
    const overWork = Boolean(tooltip && target?.closest(".work-card"));
    cursor.classList.toggle("cursor-active", active);
    cursor.classList.toggle("cursor-over-work", overWork);
    if (overWork) {
      cursor.classList.toggle("cursor-tooltip-left", x + tooltip.offsetWidth + 32 > document.documentElement.clientWidth);
      cursor.classList.toggle("cursor-tooltip-above", y + tooltip.offsetHeight + 24 > innerHeight);
    }
  }

  function draw() {
    cursorX += (x - cursorX) * 0.2;
    cursorY += (y - cursorY) * 0.2;
    const moving = Math.abs(x - cursorX) + Math.abs(y - cursorY) > 0.5;
    cursor.style.left = `${moving ? cursorX : x}px`;
    cursor.style.top = `${moving ? cursorY : y}px`;
    frame = moving ? requestAnimationFrame(draw) : 0;
  }

  document.addEventListener("pointermove", (event) => {
    if (!pointer.matches || event.pointerType === "touch") return;
    x = event.clientX;
    y = event.clientY;
    if (!cursor.classList.contains("cursor-visible")) {
      cursorX = x;
      cursorY = y;
      cursor.classList.add("cursor-visible");
    }
    updateHover(event.target);
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });

  document.addEventListener("scroll", () => {
    if (cursor.classList.contains("cursor-visible")) updateHover(document.elementFromPoint(x, y));
  }, { passive: true });

  function hideCursor() {
    cursor.classList.remove("cursor-visible", "cursor-active", "cursor-over-work");
    cancelAnimationFrame(frame);
    frame = 0;
  }

  document.documentElement.addEventListener("pointerleave", hideCursor);
  window.addEventListener("blur", hideCursor);
  pointer.addEventListener("change", hideCursor);
}

//! Email.js
const btn = document.getElementById("send_email");

document.getElementById("form")?.addEventListener("submit", function (event) {
  event.preventDefault();

  btn.value = "Sending...";

  const serviceID = "service_adhk7oz";
  const templateID = "template_im542yk";

  emailjs.sendForm(serviceID, templateID, this).then(
    () => {
      btn.value = "Send Email";
      alert("Sent Successfully!");
      document.getElementById("form").reset();
    },
    (err) => {
      btn.value = "Send it";
      alert(JSON.stringify(err));
    },
  );
});

// function sendEmail() {
//     const form = document.getElementById('form');
//     const btn = form.querySelector('[type="submit"]');

//     form.addEventListener('submit', function(event) {
//         event.preventDefault();

//         btn.value = 'Sending...';

//         const serviceID = 'service_adhk7oz';
//         const templateID = 'template_53hzn2b';

//         emailjs.sendForm(serviceID, templateID, this)
//         .then(() => {
//             btn.value = 'Send Email';
//             alert('Sent Successfully!');
//             form.reset();
//         }, (err) => {
//             btn.value = 'Send it';
//             alert(JSON.stringify(err));
//         });
//     });
// }
