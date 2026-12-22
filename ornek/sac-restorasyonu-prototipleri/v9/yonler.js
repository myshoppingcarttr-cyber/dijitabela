const itinerary = document.querySelector("[data-itinerary]");
if (itinerary) {
  const buttons = [...itinerary.querySelectorAll("[data-trip-index]")];
  const panes = [...itinerary.querySelectorAll("[data-trip-pane]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const item of buttons) {
        item.setAttribute("aria-pressed", String(item === button));
      }
      for (const pane of panes) {
        pane.hidden = pane.dataset.tripPane !== button.dataset.tripIndex;
      }
    });
  }
}
