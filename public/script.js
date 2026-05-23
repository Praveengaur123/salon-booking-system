const BASE_URL = 'http://localhost:5000';

async function loadServices() {
  const response = await fetch(`${BASE_URL}/services`);

  const services = await response.json();

  const servicesDiv = document.getElementById('services');

  servicesDiv.innerHTML = '';

  services.forEach(service => {
    servicesDiv.innerHTML += `
      <div class="service-card">
        <h3>${service.service_name}</h3>
        <p>${service.description}</p>
        <p>₹${service.price}</p>
      </div>
    `;
  });
}

loadServices();