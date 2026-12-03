const form = document.querySelector("#form");
const sendButton = document.querySelector("#send_email");
const formStatus = document.querySelector("#form-status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sendButton.disabled) return;
  sendButton.disabled = true;
  formStatus.textContent = "Sending…";
  try {
    await window.emailjs.sendForm("service_adhk7oz", "template_im542yk", form, "aI7QUWYpkLZMaCxeG");
    form.reset();
    formStatus.textContent = "Your message was sent.";
  } catch {
    formStatus.textContent = "The message couldn’t be sent. Please try again or use the email link.";
  } finally {
    sendButton.disabled = false;
  }
});
