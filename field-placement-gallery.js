(() => {
  const track = document.getElementById("artifact-track");
  const dialog = document.querySelector(".artifact-lightbox");

  if (!track || !dialog) return;

  const previousButton = document.querySelector(".artifact-gallery-arrow.previous");
  const nextButton = document.querySelector(".artifact-gallery-arrow.next");
  const scrollStep = () => {
    const slide = track.querySelector(".artifact-slide");
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    return slide ? slide.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
  };

  const updateArrowStates = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (previousButton) previousButton.disabled = track.scrollLeft <= 1;
    if (nextButton) nextButton.disabled = track.scrollLeft >= maxScroll - 1;
  };

  document.querySelectorAll(".artifact-gallery-arrow").forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.classList.contains("next") ? 1 : -1;
      track.scrollBy({ left: direction * scrollStep(), behavior: "smooth" });
    });
  });

  track.addEventListener("scroll", () => window.requestAnimationFrame(updateArrowStates), { passive: true });
  window.addEventListener("resize", updateArrowStates);
  updateArrowStates();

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
