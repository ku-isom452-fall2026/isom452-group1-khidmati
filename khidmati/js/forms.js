(function () {

    const K = window.Khidmati;
    const page = K.page;

    /* LOGIN */

    if (page === "login.html") {

        const form = document.querySelector("form");

        form.addEventListener("khidmati:valid", function () {

            const email = form.elements.email.value;
            const role = form.elements.role.value;
            const registeredUser = K.store.get("khidmati_user");
            const isSameAccount = registeredUser &&
                String(registeredUser.email).toLowerCase() === email.toLowerCase();
            const name = isSameAccount ?
                registeredUser.name :
                K.nameFromEmail(email);

            K.store.set("khidmati_user", {
                name: name,
                email: email,
                role: role
            });
            K.store.set("khidmati_authenticated", true);

            K.toast("Login successful!", "success");

            if (role === "customer") {
                location.href = "customer-dashboard.html";
            }

            if (role === "provider") {
                location.href = "provider-dashboard.html";
            }

            if (role === "admin") {
                location.href = "admin-dashboard.html";
            }

        });

    }

    /* REGISTER */

    if (page === "register.html") {

        const form = document.querySelector("form");

        form.addEventListener("khidmati:valid", function () {

            K.store.set("khidmati_user", {

                name: form.elements.name.value,
                email: form.elements.email.value,
                phone: form.elements.phone.value,
                role: form.elements["account-type"].value

            });
            K.store.remove("khidmati_authenticated");

            K.toast("Account created!", "success");

            location.href = "login.html";

        });

    }

    /* PROVIDER APPLICATION */

    if (page === "become-provider.html") {

        const form = document.querySelector("form");

        form.addEventListener("khidmati:valid", function () {

            K.toast("Application submitted!", "success");

            form.reset();

        });

    }

    /* SERVICES SEARCH */

    if (page === "services.html") {

        const searchInput =
            document.querySelector(".search-bar input");

        const cards =
            document.querySelectorAll(".service-card");

        searchInput.addEventListener("input", function () {

            const text =
                K.t(searchInput.value).toLowerCase();

            cards.forEach(function (card) {

                if (
                    card.textContent
                        .toLowerCase()
                        .includes(text)
                ) {

                    card.style.display = "block";

                } else {

                    card.style.display = "none";

                }

            });

        });

    }

    /* BOOKING */

    if (page === "booking.html") {

        const form = document.querySelector("form");

        form.addEventListener("khidmati:valid", function () {
            const user = K.store.get("khidmati_user");

            const booking = {
                id: "KH-" + Date.now(),
                customer: user && user.name ? user.name : "Guest",
                service: form.elements.service.value,
                provider: form.elements.provider.value,
                area: form.elements.area.value,
                date: form.elements.date.value,
                time: form.elements.time.value,
                phone: form.elements.phone.value,
                details: form.elements.details.value,
                emergency: form.elements.emergency.checked,
                address: [
                    form.elements.area.value,
                    "Block " + form.elements.block.value,
                    "Street " + form.elements.street.value,
                    "Building " + form.elements.building.value,
                    form.elements.floor.value &&
                        "Floor " + form.elements.floor.value
                ].filter(Boolean).join(", "),
                payment: form.elements.payment.value === "knet" ?
                    "K-Net" :
                    "Cash after the job",
                estimatedPrice: "To be confirmed by provider"
            };
            booking.status = "Requested";

            const bookings = K.store.get("khidmati_bookings");
            const savedBookings = Array.isArray(bookings) ? bookings : [];
            savedBookings.unshift(booking);
            K.store.set("khidmati_bookings", savedBookings);

            K.session.set(
                "khidmati_booking",
                booking
            );

            K.toast(
                "Booking request sent!",
                "success"
            );

            location.href =
                "confirmation.html";

        });

    }

    /* CONFIRMATION */

    if (page === "confirmation.html") {

        const booking =
            K.session.get(
                "khidmati_booking"
            );

        if (booking) {

            const date = new Date(booking.date + "T00:00:00");
            const formattedDate = Number.isNaN(date.getTime()) ?
                booking.date :
                date.toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                });
            const summary = {
                "#booking-number": booking.id,
                "#service": booking.service,
                "#provider": booking.provider,
                "#date-time": formattedDate + ", " + booking.time,
                "#address": booking.address,
                "#payment": booking.payment,
                "#estimated-price": booking.estimatedPrice
            };

            Object.keys(summary).forEach(function (selector) {
                const field = document.querySelector(selector);
                if (field) field.textContent = summary[selector] || "-";
            });

        }

    }

    /* CONTACT */

    if (page === "contact.html") {

        const form =
            document.querySelector("form");

        form.addEventListener(
            "khidmati:valid",
            function () {

                K.toast(
                    "Message sent!",
                    "success"
                );

                form.reset();

            }
        );

    }

})();