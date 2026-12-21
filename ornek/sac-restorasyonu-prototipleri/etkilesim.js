const dialog = document.querySelector("dialog");
const stage = document.querySelector("#interest");
const feedback = document.querySelector("#feedback");
document.querySelectorAll("[data-contact]").forEach(button => {
  button.addEventListener("click", () => {
    feedback.textContent = "";
    dialog.showModal();
  });
});
document.querySelector("#dismiss").addEventListener("click", () => dialog.close());
document.querySelector("#example").addEventListener("click", () => {
  feedback.textContent = "Önizleme tamamlandı. Herhangi bir bilgi gönderilmedi.";
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
