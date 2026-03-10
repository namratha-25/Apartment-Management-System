
document.addEventListener("DOMContentLoaded", () => {

    // =============================
    // AUTH CHECK (ALL PAGES)
    // =============================
    const user = JSON.parse(localStorage.getItem("user"));

    const protectedPages = [
        "dashboard.html",
        "manage-apartments.html",
        "manage-residents.html",
        "maintenance-requests.html",
        "payments.html",
        "admin-notices.html",
        "admin-reports.html",
        "resident-dashboard.html",
        "resident-maintenance.html",
        "resident-my-requests.html",
        "resident-notices.html",
        "resident-statistics.html"
    ];

    const currentPage = window.location.pathname.split("/").pop();

    if (protectedPages.includes(currentPage) && !user) {
        window.location.href = "index.html";
        return;
    }

    // =============================
    // LOGIN SYSTEM
    // =============================
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value.trim();

            const users = [
                { email: "admin@example.com", password: "admin123", role: "Admin" },
                { email: "manager@example.com", password: "manager123", role: "Manager" },
                { email: "resident1@example.com", password: "res123", role: "Resident" }
            ];

            const found = users.find(
                u => u.email === email && u.password === password
            );

            if (found) {
                localStorage.setItem("user", JSON.stringify(found));

                if (found.role === "Resident") {
                    window.location.href = "resident-dashboard.html";
                } else {
                    window.location.href = "dashboard.html";
                }
            } else {
                document.getElementById("errorMsg").style.display = "block";
            }
        });
    }

    // =============================
    // LOGOUT
    // =============================
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("user");
            window.location.href = "index.html";
        });
    }

    // =============================
    // LOAD MAINTENANCE REQUESTS
    // =============================
    loadRequests();

});

loadResidentPayments();
// =====================================
// FUNCTION: LOAD MAINTENANCE REQUESTS
// =====================================
// =====================================
// FUNCTION: LOAD MAINTENANCE REQUESTS
// =====================================
function loadRequests() {

    const table = document.getElementById("requestTable");
    if (!table) return;

    table.innerHTML = "";

    let requests = JSON.parse(localStorage.getItem("requests")) || [];

    if (requests.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6">No maintenance requests found</td>
            </tr>`;
        return;
    }

    requests.forEach((req, index) => {

        let row = `
            <tr>
                <td>${req.flat}</td>
                <td>${req.issue}</td>
                <td>${req.desc}</td>
                <td>${req.date}</td>
                <td>${req.status || "Pending"}</td>
                <td>
                    <button onclick="updateStatus(${index}, 'In Progress')" 
                        style="padding:4px 8px;font-size:12px;margin:2px;">
                        In Progress
                    </button>

                    <button onclick="updateStatus(${index}, 'Completed')" 
                        style="padding:4px 8px;font-size:12px;margin:2px;background:green;color:white;">
                        Complete
                    </button>

                    <button onclick="deleteRequest(${index})" 
                        style="padding:4px 8px;font-size:12px;margin:2px;background:red;color:white;">
                        Delete
                    </button>
                </td>
            </tr>
        `;

        table.innerHTML += row;
    });
}
// =====================================
// UPDATE STATUS
// =====================================
function updateStatus(index, newStatus) {
    let requests = JSON.parse(localStorage.getItem("requests")) || [];
    requests[index].status = newStatus;
    localStorage.setItem("requests", JSON.stringify(requests));
    loadRequests();
}

// =====================================
// DELETE REQUEST
// =====================================
function deleteRequest(index) {
    let requests = JSON.parse(localStorage.getItem("requests")) || [];
    requests.splice(index, 1);
    localStorage.setItem("requests", JSON.stringify(requests));
    loadRequests();
}
// =====================================
// LOAD RESIDENT PAYMENTS
// =====================================
function loadResidentPayments() {

    const balanceBox = document.getElementById("balanceBox");
    const table = document.getElementById("payTable");

    if (!balanceBox || !table) return;

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "Resident") return;

    let payments = JSON.parse(localStorage.getItem("payments")) || [];

    // Demo Monthly Maintenance
    const monthlyCharge = 2000;

    // Filter by logged-in user email
    let myPayments = payments.filter(p => p.email === user.email);

    let totalPaid = 0;
    myPayments.forEach(p => totalPaid += Number(p.amount));

    let balance = monthlyCharge - totalPaid;
    if (balance < 0) balance = 0;

    // Show Balance Section
    balanceBox.innerHTML = `
        <strong>Monthly Maintenance: ₹${monthlyCharge}</strong><br><br>
        Total Paid: ₹${totalPaid}<br>
        Balance Due: ₹${balance}
        ${balance > 0 ? `<br><button class="pay-btn" onclick="makeUPIPayment(${balance})">Pay via UPI</button>` : ""}
    `;

    // Load Table
    table.innerHTML = "";

    if (myPayments.length === 0) {
        table.innerHTML = `<tr><td colspan="4">No payment history</td></tr>`;
        return;
    }

    myPayments.forEach(p => {
        table.innerHTML += `
            <tr>
                <td>₹${p.amount}</td>
                <td>${p.month}</td>
                <td>${p.year}</td>
                <td>${p.date}</td>
            </tr>
        `;
    });
}

// =====================================
// SIMULATED UPI PAYMENT
// =====================================
function makeUPIPayment(amount) {

    const user = JSON.parse(localStorage.getItem("user"));
    let payments = JSON.parse(localStorage.getItem("payments")) || [];

    alert("Opening UPI Payment (Simulated)...");

    payments.push({
        email: user.email,
        amount: amount,
        month: new Date().toLocaleString('default', { month: 'long' }),
        year: new Date().getFullYear(),
        date: new Date().toLocaleDateString()
    });

    localStorage.setItem("payments", JSON.stringify(payments));

    alert("Payment Successful!");
    loadResidentPayments();
}