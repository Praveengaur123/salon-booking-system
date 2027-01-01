document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  if (!token) return (location.href = "/login");
  try {
    const r = await axios.get("/myAppointments", {
      headers: { Authorization: `Bearer ${token}` },
    });
    document.getElementById("staffAppointments").innerHTML =
      (r.data.appointments || [])
        .map(
          (a) =>
            `<li>${a.serviceName} — ${a.appointment_date} ${a.appointment_time} — ${a.status}</li>`,
        )
        .join("") || "<li>No appointments assigned.</li>";
  } catch (e) {
    alert(e.response?.data?.message || "Could not load appointments.");
  }
});
