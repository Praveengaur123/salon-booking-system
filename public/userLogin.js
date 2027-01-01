document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginCred");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await axios.post("/userLogin", {
        userEmail: document.getElementById("userEmail").value,
        userPassword: document.getElementById("userPassword").value,
      });
      const d = r.data;
      if (!d.success) return alert(d.message);
      localStorage.setItem("token", d.token);
      localStorage.setItem("userEmail", d.userEmail);
      localStorage.setItem("role", d.role);
      location.href = d.redirectUrl;
    } catch (err) {
      alert(err.response?.data?.message || "Login failed.");
    }
  });
});
