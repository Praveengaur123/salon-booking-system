async function loadServices() {
  try {
    const r = await fetch("/getServices");
    const d = await r.json();
    const el = document.getElementById("services");
    if (el)
      el.innerHTML = (d.services || [])
        .map(
          (s) =>
            `<article><h3>${s.service_name}</h3><p>${s.description}</p><p>${s.duration} minutes · ₹${s.price}</p></article>`,
        )
        .join("");
  } catch (e) {
    console.error(e);
  }
}
async function signup() {
  location.href = "/signup";
}
async function login() {
  location.href = "/login";
}
document.addEventListener("DOMContentLoaded", loadServices);
