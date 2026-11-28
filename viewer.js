document.querySelectorAll(".compare-image").forEach(frame => {
  const control = frame.querySelector("input");
  control.addEventListener("input", () => {
    frame.style.setProperty("--native", control.value + "%");
  });
});
