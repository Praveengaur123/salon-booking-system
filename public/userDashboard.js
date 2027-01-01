document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  
  if (!token) return (location.href = "/login");
  const headers = { Authorization: `Bearer ${token}` };
  try {
    
        const me = await axios.get("/userDashboard", { headers });

        // console.log("Dashboard response:", me.data);

        const user = me.data.userData;

        if (!user) {
          throw new Error("Dashboard API did not return userData.");
        }

        const heading = document.getElementById("userNameHeading");

        if (heading) {
          heading.textContent = `Welcome ${user.userName || "User"}`;
        }
    const r = await axios.get("/getServices");
    const table = document.getElementById("servicesList");
    table.querySelectorAll("tr:not(:first-child)").forEach((x) => x.remove());
    for (const s of r.data.services) {
      const tr = document.createElement("tr");
      const staffOptions = (s.Staffs || [])
        .map((st) => `<option value="${st.id}">${st.staffName}</option>`)
        .join("");
      tr.innerHTML = `<td>${s.service_name}</td>
      <td>${s.description}</td><td>${s.duration}</td>
      <td>₹${s.price}</td>
      <td><select class="staffSelect">
      <option value="">Select staff</option>${staffOptions}
      </select></td>
      <td><button class="bookBtn" data-id="${s.id}">Book</button></td>`;
      table.appendChild(tr);
    }
const bookingModal = document.getElementById("bookingModal");
const bookingForm = document.getElementById("bookingForm");
const bookingError = document.getElementById("bookingError");

const dateInput = document.getElementById("appointmentDate");

dateInput.min = new Date().toLocaleDateString("en-CA");

function closeBookingModal() {
  bookingModal.classList.add("hidden");
  bookingForm.reset();
  bookingError.textContent = "";
}

// Open booking modal
table.addEventListener("click", (e) => {
  const button = e.target.closest(".bookBtn");

  if (!button) return;

  const row = button.closest("tr");
  const staffId = row.querySelector(".staffSelect").value;

  if (!staffId) {
    alert("Please select a staff member.");
    return;
  }

  document.getElementById("bookingServiceId").value =
    button.dataset.id;

  document.getElementById("bookingStaffId").value = staffId;

  bookingModal.classList.remove("hidden");
});

// Close modal
document.getElementById("closeBookingModal").onclick =
  closeBookingModal;

document.getElementById("cancelBooking").onclick =
  closeBookingModal;

bookingModal.addEventListener("click", (e) => {
  if (e.target === bookingModal) {
    closeBookingModal();
  }
});

// Submit booking
bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  bookingError.textContent = "";

  const serviceId =
    document.getElementById("bookingServiceId").value;

  const staffId =
    document.getElementById("bookingStaffId").value;

  const date = dateInput.value;

  const time =
    document.getElementById("appointmentTime").value;

  if (!date || !time) {
    bookingError.textContent = "Please select date and time.";
    return;
  }

  const submitButton =
    document.getElementById("confirmBooking");

  submitButton.disabled = true;
  submitButton.textContent = "Processing...";

  try {
    const orderRes = await axios.post(
      "/createOrder",
      {
        serviceId,
        staffId,
        appointment_date: date,
        appointment_time: time,
      },
      { headers }
    );

    const { order, keyId } = orderRes.data;

    const checkout = new Razorpay({
      key: keyId,
      amount: order.amount,
      currency: order.currency,
      name: "SelfCare Salon",
      description: "Salon appointment",
      order_id: order.id,

      handler: async (response) => {
        try {
          const saved = await axios.post(
            "/saveBooking",
            {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            },
            { headers }
          );

          alert(saved.data.message);
          location.reload();

        } catch (err) {
          alert(
            err.response?.data?.message ||
            "Payment verification failed. Please contact support."
          );
        }
      },

      modal: {
        ondismiss: () => {
          submitButton.disabled = false;
          submitButton.textContent = "Continue to Payment";

          alert(
            "Checkout closed. Your pending appointment will remain subject to its expiry policy."
          );
        },
      },

      theme: {
        color: "#3399cc",
      },
    });

    closeBookingModal();
    checkout.open();

  } catch (err) {
    bookingError.textContent =
      err.response?.data?.message ||
      "Could not start booking.";

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Continue to Payment";
  }
});
    const ap = await axios.get("/myAppointments", { headers });
    const target = document.getElementById("myAppointments");
    if (target)
      target.innerHTML =
        (ap.data.appointments || [])
          .map(
            (a) =>
              `<li>${a.serviceName} — ${a.appointment_date} ${a.appointment_time} — ${a.status} / ${a.payment_status}</li>`,
          )
          .join("") || "<li>No appointments yet.</li>";
    const profile = document.getElementById("profile");
    if (profile)
      profile.onclick = () => (location.href = "/profile_management");
  } catch (err) {
    if (err.response?.status === 401) {
      localStorage.clear();
      location.href = "/login";
    } else console.error(err);
  }
});
