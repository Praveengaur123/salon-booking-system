document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signUpForm");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      userName: document.getElementById("userName").value,
      userEmail: document.getElementById("userEmail").value,
      userPhone: document.getElementById("userPhone").value,
      userPassword: document.getElementById("userPassword").value,
    };
    try {
      const r = await axios.post("/newUser", data);
      alert(r.data.message);
      if (r.data.success) location.href = "/login";
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed.");
    }
  });
});
