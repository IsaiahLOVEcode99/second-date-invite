(() => {
  const button = document.querySelector(".envelope-toggle");
  const envelope = button.querySelector(".addressed-envelope");
  const hint = button.querySelector(".envelope-hint");
  const closedLabel = button.getAttribute("aria-label");

  button.addEventListener("click", () => {
    const open = envelope.dataset.open === "false";
    envelope.dataset.open = String(open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open
      ? "A bouquet of pink and white flowers for Ayesha. Close the envelope"
      : closedLabel);
    hint.textContent = open ? "Tap to close" : "Tap to open";
  });
})();
