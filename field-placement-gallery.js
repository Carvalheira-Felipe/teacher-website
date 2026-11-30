(() => {
  const track = document.getElementById("artifact-track");
  const dialog = document.querySelector(".artifact-lightbox");

  if (!track || !dialog) return;

  const scrollStep = () => Math.max(track.clientWidth * 0.82, 260);

  document.querySelectorAll(".artifact-gallery-arrow").forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.classList.contains("next") ? 1 : -1;
      track.scrollBy({ left: direction * scrollStep(), behavior: "smooth" });
    });
  });

  track.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    track.scrollBy({
      left: (event.key === "ArrowRight" ? 1 : -1) * scrollStep(),
      behavior: "smooth",
    });
  });

  const lightboxImage = dialog.querySelector(".artifact-lightbox-image");
  const lightboxLabel = dialog.querySelector("#artifact-lightbox-label");
  const closeButton = dialog.querySelector(".artifact-lightbox-close");

  track.addEventListener("click", (event) => {
    const trigger = event.target.closest(".artifact-open");
    if (!trigger) return;

    lightboxImage.src = trigger.dataset.image;
    lightboxImage.alt = trigger.dataset.label;
    lightboxLabel.textContent = trigger.dataset.label;
    dialog.showModal();
    closeButton.focus();
  });

  closeButton.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
  });
})();
