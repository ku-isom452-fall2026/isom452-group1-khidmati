/* ==================================================
   providers.js
   Simple filtering for providers page
   ================================================== */

(function () {

    "use strict";

    const K = window.Khidmati;

    if (K.page !== "providers.html") {
        return;
    }

    const form = document.querySelector(".filters");
    const cards = document.querySelectorAll(".provider-card");

    if (!form || cards.length === 0) {
        return;
    }

    const service = form.elements.service;
    const area = form.elements.area;
    const price = form.elements.price;
    const rating = form.elements.rating;

    function filterProviders() {

        let visibleCount = 0;

        cards.forEach(function (card) {

            const tags = card.querySelectorAll(".tag");

            const cardService =
                tags[0]
                    ? tags[0].textContent.toLowerCase()
                    : "";

            const cardArea =
                tags[1]
                    ? tags[1].textContent.toLowerCase()
                    : "";

            const cardPrice =
                parseFloat(
                    K.toLatinDigits(
                        card.querySelector(".price").textContent
                    ).replace(/[^\d.]/g, "")
                );

            const cardRating =
                parseFloat(
                    K.toLatinDigits(
                        card.querySelector(".rating").textContent
                    ).replace(/[^\d.]/g, "")
                );

            let show = true;

            /* Service Filter */

            if (
                service.value &&
                !cardService.includes(K.t(service.value).toLowerCase())
            ) {
                show = false;
            }

            /* Area Filter */

            if (
                area.value &&
                !cardArea.includes(K.t(area.value).toLowerCase())
            ) {
                show = false;
            }

            /* Price Filter */

            if (
                price.value &&
                cardPrice > parseFloat(price.value)
            ) {
                show = false;
            }

            /* Rating Filter */

            if (
                rating.value &&
                cardRating < parseFloat(rating.value)
            ) {
                show = false;
            }

            if (show) {

                card.style.display = "block";
                visibleCount++;

            } else {

                card.style.display = "none";

            }

        });

        const counter =
            document.querySelector(".provider-count");

        if (counter) {
            const count = K.language === "ar"
                ? new Intl.NumberFormat("ar-KW").format(visibleCount)
                : visibleCount;

            counter.textContent =
                K.t("Showing {count} provider(s)")
                    .replace("{count}", count);

        }

    }

    /* Form Change */

    form.addEventListener(
        "change",
        filterProviders
    );

    /* Form Submit */

    form.addEventListener(
        "submit",
        function (e) {

            e.preventDefault();
            filterProviders();

        }
    );

    /* Reset */

    form.addEventListener(
        "reset",
        function () {

            setTimeout(
                filterProviders,
                100
            );

        }
    );

    /* Read Search Parameters
       from Homepage */

    const params =
        new URLSearchParams(
            window.location.search
        );

    const serviceParam =
        params.get("service");

    const areaParam =
        params.get("area");

    if (serviceParam) {
        service.value = serviceParam;
    }

    if (areaParam) {
        area.value = areaParam;
    }

    /* Initial Filter */

    filterProviders();

})();