const BASE_URL = 'http://localhost:5000';
const token = localStorage.getItem('token');

async function loadDashboard() {
  try {
    const response = axios.get(`${BASE_URL}/admin/dashboard`, {
      headers: {
        Authorization: token
      }
    });

    const data = await response.json();

    document.getElementById('users').innerText = data.totalUsers;
    document.getElementById('appointments').innerText = data.totalAppointments;
    document.getElementById('services').innerText = data.totalServices;
    document.getElementById('staff').innerText = data.totalStaff;
  } catch (err) {
    console.log(err);
  }
}

async function loadUsers() {
  try {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      headers: {
        Authorization: token
      }
    });

    const users = await response.json();

    const userTable = document.getElementById('userTable');

    userTable.innerHTML = '';

    users.forEach(user => {
      userTable.innerHTML += `
        <tr>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td>${user.role}</td>
          <td>
            <button onclick="deleteUser(${user.id})">
              Delete
            </button>
          </td>
        </tr>
      `;
    });
  } catch (err) {
    console.log(err);
  }
}

async function deleteUser(id) {
  try {
    await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: token
      }
    });

    alert('User deleted');

    loadUsers();
  } catch (err) {
    console.log(err);
  }
}

loadDashboard();
loadUsers();