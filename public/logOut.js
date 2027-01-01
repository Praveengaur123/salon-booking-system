document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("logOutBtn");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    try {
      const token = localStorage.getItem("token");
      if (token)
        await axios.post(
          "/logOut",
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        );
    } catch (e) {
    } finally {
      ["token", "userEmail", "role", "id"].forEach((k) =>
        localStorage.removeItem(k),
      );
      location.href = "/login";
    }
  });
});
