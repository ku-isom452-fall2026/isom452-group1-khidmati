/* ==========================================================
   dashboard.js
   Simple dashboard functionality
   ========================================================== */

(function () {
    "use strict";

    const K = window.Khidmati;
    const dashboard = document.querySelector(".dashboard");

    if (!dashboard) return;

    /* ==========================================================
       SIDEBAR ACTIVE LINK
       ========================================================== */

    const menuLinks = document.querySelectorAll(".sidebar a[href^='#']");

    menuLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            menuLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });

    });

    /* ==========================================================
       LOGOUT
       ========================================================== */

    const logoutLinks =
        document.querySelectorAll(".sidebar a[href$='login.html']");

    logoutLinks.forEach(function (link) {

        link.addEventListener("click", async function (event) {
            event.preventDefault();

            if (!K.supabase) {
                K.toast("Authentication service is unavailable. Please try again.", "error");
                return;
            }

            let error;
            try {
                ({ error } = await K.supabase.auth.signOut());
            } catch (signOutError) {
                K.toast(signOutError.message || "Could not sign out. Please try again.", "error");
                return;
            }

            if (error) {
                K.toast(error.message, "error");
                return;
            }

            K.store.remove("khidmati_user");
            K.store.remove("khidmati_authenticated");
            location.href = "login.html";
        });

    });

    /* ==========================================================
       HELPER FUNCTION FOR STATS
       ========================================================== */

    function updateStat(label, change) {

        const stats = document.querySelectorAll(".stat");

        stats.forEach(function (stat) {

            const text =
                stat.querySelector("span").textContent;

            if (text.includes(K.t(label)) || text.includes(label)) {

                const number =
                    stat.querySelector("strong");

                let value =
                    parseInt(K.toLatinDigits(number.textContent), 10) || 0;

                value += change;

                number.textContent = value;
            }

        });

    }

    /* ==========================================================
       CUSTOMER DASHBOARD
       ========================================================== */

    if (K.page === "customer-dashboard.html") {

        const user = K.store.get("khidmati_user");
        const isAuthenticated = K.store.get("khidmati_authenticated");

        if (!user || user.role !== "customer" || isAuthenticated !== true) {
            location.href = "login.html";
            return;
        }

        dashboard.hidden = false;
        const bookings = K.store.get("khidmati_bookings");

        if (user) {

            const heading =
                document.querySelector("#overview h1");

            if (heading) {
                heading.textContent = user.name ?
                    K.t("Hello, ") + user.name :
                    K.t("Hello, Guest");
            }

        }

        const upcomingBody =
            document.querySelector("#upcoming tbody");

        if (upcomingBody && Array.isArray(bookings) && bookings.length) {
            const emptyState = upcomingBody.querySelector(".empty-state");
            if (emptyState) emptyState.remove();

            bookings.forEach(function (booking) {
                if (!booking || typeof booking !== "object") return;
                const row = document.createElement("tr");
                const bookingDate = new Date(booking.date + "T00:00:00");
                const formattedDate = Number.isNaN(bookingDate.getTime()) ?
                    booking.date :
                    bookingDate.toLocaleDateString(
                        K.language === "ar" ? "ar-KW" : undefined, {
                            day: "numeric",
                            month: "short"
                        }
                    );

                [
                    booking.id,
                    booking.service,
                    booking.provider,
                    formattedDate + ", " + booking.time
                ].forEach(function (value) {
                    const cell = document.createElement("td");
                    cell.textContent = value || "";
                    row.appendChild(cell);
                });

                const statusCell = document.createElement("td");
                const status = document.createElement("span");
                const bookingStatus = booking.status || "Requested";
                status.className = bookingStatus === "Accepted" ?
                    "badge badge-success" :
                    bookingStatus === "Declined" ?
                        "badge badge-danger" :
                        "badge badge-warning";
                status.textContent = bookingStatus;
                statusCell.appendChild(status);
                row.appendChild(statusCell);

                const actionCell = document.createElement("td");
                const viewLink = document.createElement("a");
                viewLink.href = "confirmation.html";
                viewLink.className = "btn btn-outline btn-sm";
                viewLink.textContent = "View";
                actionCell.appendChild(viewLink);
                row.appendChild(actionCell);

                upcomingBody.prepend(row);
                if (bookingStatus !== "Declined") {
                    updateStat("Upcoming bookings", 1);
                }
            });
        }

    }

    /* ==========================================================
       PROVIDER DASHBOARD
       ========================================================== */

    if (K.page === "provider-dashboard.html") {

        const requests =
            document.querySelector("#requests");

        if (requests) {
            const requestBody = requests.querySelector("tbody");
            const scheduleBody =
                document.querySelector("#schedule tbody");

            function renderSchedule(bookings) {
                if (!scheduleBody) return;

                const acceptedBookings = bookings.filter(function (booking) {
                    return booking &&
                        typeof booking === "object" &&
                        (booking.status || "Requested") === "Accepted";
                }).sort(function (first, second) {
                    return String(first.date || "").localeCompare(
                        String(second.date || "")
                    );
                });

                scheduleBody.textContent = "";

                if (!acceptedBookings.length) {
                    const row = document.createElement("tr");
                    const cell = document.createElement("td");
                    cell.colSpan = 5;
                    cell.textContent = "No accepted bookings yet.";
                    row.appendChild(cell);
                    scheduleBody.appendChild(row);
                    return;
                }

                acceptedBookings.forEach(function (booking) {
                    const row = document.createElement("tr");
                    const date = new Date(booking.date + "T00:00:00");
                    const day = Number.isNaN(date.getTime()) ?
                        booking.date || "Date not set" :
                        date.toLocaleDateString(
                            K.language === "ar" ? "ar-KW" : undefined, {
                                weekday: "long",
                                month: "short",
                                day: "numeric"
                            }
                        );

                    [day, booking.time, booking.service, booking.area]
                        .forEach(function (value) {
                            const cell = document.createElement("td");
                            cell.textContent = value || "";
                            row.appendChild(cell);
                        });

                    const statusCell = document.createElement("td");
                    const status = document.createElement("span");
                    status.className = "badge badge-success";
                    status.textContent = "Confirmed";
                    statusCell.appendChild(status);
                    row.appendChild(statusCell);
                    scheduleBody.appendChild(row);
                });
            }

            function renderRequests() {
                const bookings = K.store.get("khidmati_bookings");
                const allBookings = Array.isArray(bookings) ? bookings : [];
                const requestsList = allBookings.filter(function (booking) {
                    return booking && (booking.status || "Requested") === "Requested";
                });
                const pendingCount = requestsList.length;

                document.querySelectorAll(".stat").forEach(function (stat) {
                    const label = stat.querySelector("span");
                    if (label &&
                        label.textContent.includes(K.t("New requests"))) {
                        stat.querySelector("strong").textContent = pendingCount;
                    }
                });

                renderSchedule(allBookings);

                if (!requestBody) return;

                requestBody.textContent = "";

                if (!requestsList.length) {
                    const row = document.createElement("tr");
                    const cell = document.createElement("td");
                    cell.colSpan = 9;
                    cell.textContent = "No job requests yet.";
                    row.appendChild(cell);
                    requestBody.appendChild(row);
                    return;
                }

                requestsList.forEach(function (booking) {
                    if (!booking || typeof booking !== "object") return;

                    const row = document.createElement("tr");
                    const bookingDate = new Date(booking.date + "T00:00:00");
                    const formattedDate = Number.isNaN(bookingDate.getTime()) ?
                        booking.date :
                        bookingDate.toLocaleDateString(
                            K.language === "ar" ? "ar-KW" : undefined, {
                                day: "numeric",
                                month: "short"
                            }
                        );

                    [
                        booking.id,
                        booking.customer || "Guest",
                        booking.service,
                        booking.provider,
                        booking.area,
                        formattedDate + ", " + booking.time
                    ].forEach(function (value) {
                        const cell = document.createElement("td");
                        cell.textContent = value || "";
                        row.appendChild(cell);
                    });

                    const typeCell = document.createElement("td");
                    const type = document.createElement("span");
                    type.className = booking.emergency ?
                        "badge badge-danger" :
                        "badge badge-info";
                    type.textContent = booking.emergency ? "Emergency" : "Normal";
                    typeCell.appendChild(type);
                    row.appendChild(typeCell);

                    const statusCell = document.createElement("td");
                    const status = document.createElement("span");
                    const bookingStatus = booking.status || "Requested";
                    status.className = bookingStatus === "Accepted" ?
                        "badge badge-success" :
                        bookingStatus === "Declined" ?
                            "badge badge-danger" :
                            "badge badge-warning";
                    status.textContent = bookingStatus;
                    statusCell.appendChild(status);
                    row.appendChild(statusCell);

                    const actionCell = document.createElement("td");
                    const detailsPanel = document.createElement("details");
                    const detailsToggle = document.createElement("summary");
                    detailsToggle.textContent = "View details";
                    detailsPanel.appendChild(detailsToggle);

                    [
                        ["Address", booking.address],
                        ["Contact", booking.phone],
                        ["Problem", booking.details],
                        ["Payment", booking.payment],
                        ["Estimated price", booking.estimatedPrice]
                    ].forEach(function (item) {
                        const detail = document.createElement("p");
                        detail.textContent =
                            item[0] + ": " + (item[1] || "Not provided");
                        detailsPanel.appendChild(detail);
                    });
                    actionCell.appendChild(detailsPanel);

                    if (bookingStatus === "Requested") {
                        ["Accept", "Decline"].forEach(function (label) {
                            const button = document.createElement("button");
                            button.type = "button";
                            button.className = label === "Accept" ?
                                "btn btn-primary btn-sm" :
                                "btn btn-danger btn-sm";
                            button.dataset.bookingId = booking.id;
                            button.dataset.bookingAction = label.toLowerCase();
                            button.textContent = label;
                            actionCell.appendChild(button);
                        });
                    } else {
                        const noActions = document.createElement("span");
                        noActions.textContent = "-";
                        actionCell.appendChild(noActions);
                    }
                    row.appendChild(actionCell);
                    requestBody.appendChild(row);
                });
            }

            if (requestBody) {
                requests.addEventListener("click", function (e) {
                    const button = e.target.closest("button[data-booking-action]");
                    if (!button) return;

                    const bookingId = button.dataset.bookingId;
                    const action = button.dataset.bookingAction;
                    const bookings = K.store.get("khidmati_bookings");
                    if (!Array.isArray(bookings) ||
                        (action !== "accept" && action !== "decline")) return;

                    const booking = bookings.find(function (item) {
                        return item && item.id === bookingId;
                    });
                    if (!booking ||
                        (booking.status || "Requested") !== "Requested") return;

                    if (action === "decline" &&
                        !confirm(K.t("Decline request from") + " " +
                            (booking.customer || "Guest") + "?")) {
                        return;
                    }

                    booking.status = action === "accept" ?
                        "Accepted" :
                        "Declined";
                    K.store.set("khidmati_bookings", bookings);
                    renderRequests();
                    K.toast(
                        K.t(action === "accept" ?
                            "Request accepted." :
                            "Request declined."),
                        action === "accept" ? "success" : "info"
                    );
                });
            }

            renderRequests();
        }

        /* Availability */

        const availability =
            document.querySelector(
                '#profile select[name="availability"]'
            );

        if (availability) {

            availability.addEventListener("change", function () {

                K.toast(
                    K.t("Availability changed to: ") +
                    availability.value,
                    "info"
                );

            });

        }

        /* Profile Form */

        const profileForm =
            document.querySelector("#profile form");

        if (profileForm) {

            profileForm.addEventListener(
                "khidmati:valid",
                function () {

                    const name =
                        profileForm.elements.name.value;

                    const heading =
                        document.querySelector(
                            "#overview h1"
                        );

                    if (heading) {

                        heading.textContent =
                            K.t("Welcome, ") + name;

                    }

                    K.toast(
                        "Profile saved successfully.",
                        "success"
                    );

                }
            );

        }

    }

    /* ==========================================================
       ADMIN DASHBOARD
       ========================================================== */

    if (K.page === "admin-dashboard.html") {

        const bookingsBody =
            document.querySelector("#bookings tbody");

        if (bookingsBody) {
            const bookings = K.store.get("khidmati_bookings");
            const bookingList = Array.isArray(bookings) ? bookings : [];
            bookingsBody.textContent = "";

            if (!bookingList.length) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 6;
                cell.textContent = "No bookings yet.";
                row.appendChild(cell);
                bookingsBody.appendChild(row);
            } else {
                bookingList.forEach(function (booking) {
                    if (!booking || typeof booking !== "object") return;

                    const row = document.createElement("tr");
                    [
                        booking.id,
                        booking.customer || "Guest",
                        booking.provider,
                        booking.service,
                        booking.estimatedPrice || "To be confirmed by provider"
                    ].forEach(function (value) {
                        const cell = document.createElement("td");
                        cell.textContent = value || "";
                        row.appendChild(cell);
                    });

                    const statusCell = document.createElement("td");
                    const status = document.createElement("span");
                    const bookingStatus = booking.status || "Requested";
                    status.className = bookingStatus === "Accepted" ?
                        "badge badge-success" :
                        bookingStatus === "Declined" ?
                            "badge badge-danger" :
                            "badge badge-warning";
                    status.textContent = bookingStatus;
                    statusCell.appendChild(status);
                    row.appendChild(statusCell);
                    bookingsBody.appendChild(row);
                });
            }
        }

        /* Provider Verification */

        const verification =
            document.querySelector("#verification");

        if (verification) {

            verification.addEventListener(
                "click",
                function (e) {

                    const button =
                        e.target.closest("a.btn");

                    if (!button) return;

                    e.preventDefault();

                    const row =
                        button.closest("tr");

                    const actionCell =
                        button.closest("td");

                    const providerName =
                        row.children[0].textContent;

                    /* Approve */

                    if (button.classList.contains("btn-primary")) {

                        actionCell.innerHTML =
                            '<span class="badge badge-success">Approved</span>';

                        updateStat(
                            "Verified providers",
                            1
                        );

                        K.toast(
                            providerName +
                            " approved.",
                            "success"
                        );
                    }

                    /* Reject */

                    if (button.classList.contains("btn-danger")) {

                        const answer = confirm(
                            K.t("Reject") + " " +
                            providerName +
                            "?"
                        );

                        if (!answer) return;

                        actionCell.innerHTML =
                            '<span class="badge badge-danger">Rejected</span>';

                        K.toast(
                            providerName +
                            " rejected.",
                            "info"
                        );
                    }

                }
            );

        }

        /* Complaints */

        const complaints =
            document.querySelector("#complaints");

        if (complaints) {

            complaints.addEventListener(
                "click",
                function (e) {

                    const button =
                        e.target.closest("a.btn");

                    if (!button) return;

                    e.preventDefault();

                    const row =
                        button.closest("tr");

                    const statusCell =
                        row.children[4];

                    const currentText = button.textContent;

                    if (currentText === K.t("Open") || currentText === "Open") {

                        statusCell.innerHTML =
                            '<span class="badge badge-success">Resolved</span>';

                        button.textContent =
                            K.t("Reopen");

                        updateStat(
                            "Open complaints",
                            -1
                        );

                    } else {

                        statusCell.innerHTML =
                            '<span class="badge badge-warning">Open</span>';

                        button.textContent =
                            K.t("Open");

                        updateStat(
                            "Open complaints",
                            1
                        );

                    }

                }
            );

        }

        /* Add Categories */

        const categoryForm =
            document.querySelector("#categories form");

        if (categoryForm) {

            categoryForm.addEventListener(
                "khidmati:valid",
                function () {

                    const english =
                        categoryForm.elements["name-en"].value;

                    const arabic =
                        categoryForm.elements["name-ar"].value;

                    let list =
                        document.querySelector(
                            "#category-list"
                        );

                    if (!list) {

                        const box =
                            document.createElement("div");

                        box.innerHTML =
                            "<h3>Added Categories</h3><ul id='category-list'></ul>";

                        categoryForm.after(box);

                        list =
                            document.querySelector(
                                "#category-list"
                            );
                    }

                    const item =
                        document.createElement("li");

                    item.textContent =
                        english +
                        " - " +
                        arabic;

                    list.appendChild(item);

                    categoryForm.reset();

                    K.toast(
                        "Category added.",
                        "success"
                    );

                }
            );

        }

    }

})();