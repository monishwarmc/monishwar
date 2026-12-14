// Optional. Add this listener inside a project you control, setting the
// exact production origin of the portfolio before deploying that project.
window.addEventListener("message", (event) => {
  if (
    event.origin !== "https://your-portfolio.example" ||
    event.source !== window.parent
  )
    return;
  if (
    event.data?.type !== "portfolio:scroll" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  window.scrollBy({ top: 230, behavior: "smooth" });
});
