/* ==================================================
   validation.js
   Simple Form Validation
   ================================================== */

(function () {

    "use strict";

    const K = window.Khidmati;

    const forms = document.querySelectorAll(
        "form:not(.filters):not(.hero-search)"
    );

    forms.forEach(function (form) {

        form.addEventListener("submit", function (e) {

            e.preventDefault();

            clearErrors(form);

            let valid = true;

            const fields = form.querySelectorAll(
                "input, select, textarea"
            );

            fields.forEach(function (field) {

                if (!validateField(field)) {
                    valid = false;
                }

            });

            /* Confirm Password */

            const password =
                form.querySelector(
                    'input[name="password"]'
                );

            const confirm =
                form.querySelector(
                    'input[name="confirm"]'
                );

            if (
                password &&
                confirm &&
                confirm.value !== "" &&
                password.value !== confirm.value
            ) {

                showError(
                    confirm,
                    "Passwords do not match."
                );

                valid = false;
            }

            /* At least one service selected */

            const services =
                form.querySelectorAll(
                    'input[name="services"]:checked'
                );

            const serviceCheckbox =
                form.querySelector(
                    'input[name="services"]'
                );

            if (
                serviceCheckbox &&
                services.length === 0
            ) {

                showError(
                    serviceCheckbox,
                    "Select at least one service."
                );

                valid = false;
            }

            if (valid) {

                form.dispatchEvent(
                    new CustomEvent(
                        "khidmati:valid"
                    )
                );

            }

        });

    });

    /* ===================================
       Validate Single Field
       =================================== */

    function validateField(field) {

        let error = "";

        const value = field.value.trim();

        /* Skip buttons */

        if (
            field.type === "submit" ||
            field.type === "button" ||
            field.type === "reset" ||
            field.type === "hidden"
        ) {

            return true;
        }

        /* Required Fields */

        if (
            field.required &&
            value === "" &&
            field.type !== "checkbox" &&
            field.type !== "radio" &&
            field.type !== "file"
        ) {

            error = "This field is required.";
        }

        /* Required Checkbox */

        if (
            field.required &&
            field.type === "checkbox" &&
            !field.checked
        ) {

            error =
                "Please tick this box.";
        }

        /* Email */

        if (
            !error &&
            field.type === "email" &&
            value !== ""
        ) {

            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(value)) {

                error =
                    "Enter a valid email address.";
            }

        }

        /* Kuwait Phone */

        if (
            !error &&
            field.type === "tel" &&
            value !== ""
        ) {

            const phonePattern =
                /^(\+965)?[24569]\d{7}$/;

            const phone =
                value.replace(/\s/g, "");

            if (!phonePattern.test(phone)) {

                error =
                    "Enter a valid Kuwait phone number.";
            }

        }

        /* Password strength is only enforced when creating a password,
           never when signing in with an existing one. */

        const passwordPolicy =
            field.name === "password" &&
            field.form &&
            field.form.id === "register-form";

        if (
            !error &&
            passwordPolicy &&
            value !== ""
        ) {

            if (value.length < 8) {

                error =
                    "Password must be at least 8 characters.";
            }

            if (
                !error &&
                (!/[A-Za-z]/.test(value) ||
                !/\d/.test(value))
            ) {

                error =
                    "Password must contain letters and numbers.";
            }

        }

        /* Civil ID */

        if (
            !error &&
            field.name === "civil-id" &&
            value !== ""
        ) {

            if (!/^\d{12}$/.test(value)) {

                error =
                    "Civil ID must be 12 digits.";
            }

        }

        /* Booking Number */

        if (
            !error &&
            field.name === "booking" &&
            value !== ""
        ) {

            if (!/^KH-/i.test(value)) {

                error =
                    "Invalid booking number.";
            }

        }

        /* Minimum Length */

        if (
            !error &&
            field.minLength > 0 &&
            value.length > 0 &&
            value.length < field.minLength
        ) {

            error = K.t("Minimum {count} characters required.")
                .replace("{count}", field.minLength);
        }

        /* Number Field */

        if (
            !error &&
            field.type === "number" &&
            value !== ""
        ) {

            const num =
                Number(value);

            if (
                field.min &&
                num < Number(field.min)
            ) {

                error = K.t("Minimum value is {value}.")
                    .replace("{value}", field.min);
            }

            if (
                field.max &&
                num > Number(field.max)
            ) {

                error = K.t("Maximum value is {value}.")
                    .replace("{value}", field.max);
            }

        }

        /* Date */

        if (
            !error &&
            field.type === "date" &&
            value !== ""
        ) {

            const today =
                new Date()
                    .toISOString()
                    .split("T")[0];

            if (value < today) {

                error =
                    "Choose today or a future date.";
            }

        }

        /* File Upload */

        if (
            !error &&
            field.type === "file" &&
            field.files.length > 0
        ) {

            const file =
                field.files[0];

            const maxSize =
                5 * 1024 * 1024;

            if (
                file.size > maxSize
            ) {

                error =
                    "File must be smaller than 5 MB.";
            }

        }

        /* Display Error */

        if (error !== "") {

            showError(
                field,
                error
            );

            return false;
        }

        return true;
    }

    /* ===================================
       Show Error
       =================================== */

    function showError(field, message) {

        field.classList.add(
            "is-invalid"
        );

        const error =
            document.createElement("p");

        error.className =
            "field-error";

        error.textContent =
            message;

        const container =
            field.closest(".form-group") ||
            field.closest("fieldset") ||
            field.parentNode;

        container.appendChild(
            error
        );
    }

    /* ===================================
       Remove Previous Errors
       =================================== */

    function clearErrors(form) {

        const errors =
            form.querySelectorAll(
                ".field-error"
            );

        errors.forEach(function (
            error
        ) {

            error.remove();

        });

        const invalidFields =
            form.querySelectorAll(
                ".is-invalid"
            );

        invalidFields.forEach(
            function (field) {

                field.classList.remove(
                    "is-invalid"
                );

            }
        );
    }

})();