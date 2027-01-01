document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) {
    location.href = "/login";
    return;
  }
  const headers = { Authorization: `Bearer ${token}` };
  const get = async (url) => (await axios.get(url, { headers })).data;
  async function load() {
    try {
      const d = await get("/admin/dashboard");
      for (const [id, key] of [
        ["users", "totalUsers"],
        ["appointments", "totalAppointments"],
        ["services", "totalServices"],
        ["staff", "totalStaff"],
      ]) {
        const el = document.getElementById(id);
        if (el) el.textContent = d[key];
      }
      const users = await get("/admin/users");
      const ut = document.getElementById("userTable");
      if (ut)
        ut.innerHTML = users
          .map(
            (u) =>
              `<tr><td>${u.userName}</td><td>${u.userEmail}</td><td>${u.role}</td><td><button data-delete-user="${u.id}">Delete</button></td></tr>`,
          )
          .join("");
      const sd = await get("/admin/getService");
      const st = document.getElementById("serviceTable");
      if (st)
        st.innerHTML = sd.services
          .map(
            (s) =>
              `<tr><td>${s.service_name}</td><td>${s.description}</td><td>${s.duration}</td><td>${s.price}</td><td>${(s.Staffs || []).map((x) => x.staffName).join(", ")}</td><td></td><td></td><td><button data-delete-service="${s.id}">Deactivate</button></td></tr>`,
          )
          .join("");
      const ap = await get("/admin/appointments");
      const target = document.getElementById("appointmentTable");
      if (target)
        target.innerHTML = ap
          .map(
            (a) =>
              `<tr><td>${a.user?.userName || ""}</td><td>${a.serviceName}</td><td>${a.appointment_date} ${a.appointment_time}</td><td>${a.status}</td><td>${a.payment_status}</td></tr>`,
          )
          .join("");
    } catch (e) {
      console.error(e);
      if (e.response?.status === 401 || e.response?.status === 403)
        location.href = "/login";
    }
  }
  document
    .getElementById("addService")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await axios.post(
          "/listServices",
          {
            service_name: document.getElementById("service_name").value,
            description: document.getElementById("serviceDescription").value,
            duration: Number(document.getElementById("serviceDuration").value),
            price: Number(document.getElementById("servicePrice").value),
          },
          { headers },
        );
        e.target.reset();
        await load();
        alert("Service added.");
      } catch (err) {
        alert(err.response?.data?.message || "Could not add service.");
      }
    });

// adding staff
const staffModal = document.getElementById("staffModal");
const staffForm = document.getElementById("staffForm");
const staffServices = document.getElementById("staffServices");
const staffFormError = document.getElementById("staffFormError");
const submitStaffForm = document.getElementById("submitStaffForm");

// Open modal
document.getElementById("addStaff")?.addEventListener("click", async () => {
  staffModal.hidden = false;
  staffFormError.textContent = "";

  staffForm.reset();

  document.getElementById("availableFrom").value = "09:00";
  document.getElementById("availableTo").value = "18:00";

  staffServices.innerHTML = "<option>Loading services...</option>";

  try {
    const response = await get("/admin/getService");

    staffServices.innerHTML = "";

    if (!response.services || response.services.length === 0) {
      staffServices.innerHTML =
        '<option disabled>No services available. Create a service first.</option>';
      return;
    }

    response.services.forEach((service) => {
      const option = document.createElement("option");

      option.value = service.id;
      option.textContent = service.service_name;

      staffServices.appendChild(option);
    });
  } catch (error) {
    staffServices.innerHTML =
      '<option disabled>Unable to load services</option>';

    staffFormError.textContent =
      error.response?.data?.message || "Could not load services.";
  }
});

// Close modal
function closeStaffModal() {
  staffModal.hidden = true;
  staffFormError.textContent = "";
}

document
  .getElementById("closeStaffModal")
  ?.addEventListener("click", closeStaffModal);

document
  .getElementById("cancelStaffModal")
  ?.addEventListener("click", closeStaffModal);

// Close when clicking outside the form
staffModal?.addEventListener("click", (event) => {
  if (event.target === staffModal) {
    closeStaffModal();
  }
});

// Create staff account
staffForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  staffFormError.textContent = "";

  const userName = document.getElementById("staffName").value.trim();
  const userEmail = document.getElementById("staffEmail").value.trim();
  const userPhone = document.getElementById("staffPhone").value.trim();
  const userPassword = document.getElementById("staffPassword").value;

  const available_from = document.getElementById("availableFrom").value;
  const available_to = document.getElementById("availableTo").value;

  const serviceIds = Array.from(staffServices.selectedOptions)
    .map((option) => Number(option.value));

  if (!userName || !userEmail || !userPhone || !userPassword) {
    staffFormError.textContent = "Please complete all required fields.";
    return;
  }

  if (!/^[0-9]{10,15}$/.test(userPhone)) {
    staffFormError.textContent = "Enter a valid phone number.";
    return;
  }

  if (userPassword.length < 8) {
    staffFormError.textContent =
      "Password must contain at least 8 characters.";
    return;
  }

  if (serviceIds.length === 0) {
    staffFormError.textContent = "Please select at least one service.";
    return;
  }

  if (available_from >= available_to) {
    staffFormError.textContent =
      "Available until time must be later than available from time.";
    return;
  }

  const payload = {
    userName,
    userEmail,
    userPhone,
    userPassword,
    serviceIds,
    available_from,
    available_to,
  };

  try {
    submitStaffForm.disabled = true;
    submitStaffForm.textContent = "Creating Account...";

    await axios.post("/admin/addStaff", payload, { headers });

    alert("Staff account created successfully!");

    closeStaffModal();

    await load();
  } catch (error) {
    staffFormError.textContent =
      error.response?.data?.message || "Could not create staff account.";
  } finally {
    submitStaffForm.disabled = false;
    submitStaffForm.textContent = "Create Staff Account";
  }
});


  document.body.addEventListener("click", async (e) => {
    if (e.target.dataset.deleteUser) {
      if (confirm("Delete this user?")) {
        await axios.delete(`/admin/users/${e.target.dataset.deleteUser}`, {
          headers,
        });
        load();
      }
    }
    if (e.target.dataset.deleteService) {
      if (confirm("Deactivate this service?")) {
        await axios.delete(`/services/${e.target.dataset.deleteService}`, {
          headers,
        });
        load();
      }
    }
  });
  load();
});
