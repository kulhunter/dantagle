(async () => {
  if (location.origin !== "https://dantagle.cl") return;
  const form = document.getElementById("checkout-form");
  const email = document.getElementById("checkout-email");
  const submit = document.getElementById("checkout-submit");
  const closed = document.getElementById("checkout-closed");
  const status = document.getElementById("checkout-info");
  try {
    const response = await fetch("/la-norma-de-3/pago/disponibilidad", {
      credentials: "same-origin", mode: "same-origin", cache: "no-store",
      redirect: "error", headers: { Accept: "application/json" }
    });
    if (!response.ok || !/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type") || "")) return;
    const offer = await response.json();
    if (!offer || offer.available !== true || offer.amount !== 7990 || offer.currency !== "CLP") return;
    status.textContent = "Pago único de $7.990 CLP mediante Flow. El acceso se habilita una vez confirmado el pago.";
    closed.hidden = true;
    email.disabled = false;
    submit.disabled = false;
    form.hidden = false;
  } catch { /* The default UI remains closed if availability cannot be verified. */ }
})();
