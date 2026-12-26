async function api(url, method = "GET", data) {
  const options = {
    method,
    credentials: "same-origin",
    headers: { Accept: "application/json" }
  };
  if (data !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Serveur inaccessible. Vérifiez que le serveur est démarré.");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    const message = response.status >= 500
      ? "Le serveur rencontre un problème. Réessayez dans un instant."
      : "Réponse inattendue du serveur.";
    const error = new Error(result?.message || message);
    error.status = response.status;
    throw error;
  }
  return result.data;
}

async function utilisateurActuel() {
  const data = await api("/api/auth/me");
  return data.utilisateur;
}
