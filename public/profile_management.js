document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  if (!token) return (location.href = "/login");
  const headers = { Authorization: `Bearer ${token}` };
  try {
    const r = await axios.get("/profile_management/0", { headers });
    const u = r.data.userData;
    const table = document.getElementById("userDataTable");
    table.innerHTML = `<tr><td>Name</td><td><input id="profileName" value="${u.userName}"></td></tr><tr><td>Email</td><td>${u.userEmail}</td></tr><tr><td>Phone</td><td><input id="profilePhone" value="${u.userPhone}"></td></tr><tr><td>Role</td><td>${u.role}</td></tr>`;
    const b = document.createElement("button");
    b.textContent = "Save changes";
    b.onclick = async () => {
      try {
        const x = await axios.put(
          "/profile_management",
          {
            userName: document.getElementById("profileName").value,
            userPhone: document.getElementById("profilePhone").value,
          },
          { headers },
        );
        alert(x.data.message);
      } catch (e) {
        alert(e.response?.data?.message || "Update failed.");
      }
    };
    document.getElementById("profileDetails").appendChild(b);
  } catch (e) {
    alert(e.response?.data?.message || "Could not load profile.");
  }
});
