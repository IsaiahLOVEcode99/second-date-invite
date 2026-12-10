(() => {
  const button = document.querySelector(".envelope-toggle");
  const envelope = button.querySelector(".addressed-envelope");
  const hint = button.querySelector(".envelope-hint");

  button.addEventListener("click", () => {
    const open = envelope.dataset.open === "false";
    envelope.dataset.open = String(open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open
      ? "A heart for Ayesha. Close the envelope from Isaiah"
      : "Open the envelope to Ayesha from Isaiah");
    hint.textContent = open ? "Tap to close" : "Tap to open";
  });
})();
