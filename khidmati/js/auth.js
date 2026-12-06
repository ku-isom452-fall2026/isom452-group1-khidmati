(function () {
    "use strict";

    const K = window.Khidmati;
    const config = window.SUPABASE_CONFIG;

    if (!window.supabase || typeof window.supabase.createClient !== "function" || !config) {
        const form = document.querySelector("#login-form, #register-form");
        if (form) showMessage(form, "Supabase could not be loaded. Check your connection and reload.", true);
        K.supabase = null;
        return;
    }

    const client = window.supabase.createClient(config.url, config.publishableKey);
    K.supabase = client;

    const loginForm = document.querySelector("#login-form");
    const registerForm = document.querySelector("#register-form");

    if (loginForm) {
        loginForm.addEventListener("khidmati:valid", async function () {
            await submitForm(loginForm, async function () {
                const { data, error } = await client.auth.signInWithPassword({
                    email: loginForm.elements.email.value.trim(),
                    password: loginForm.elements.password.value
                });
                if (error) throw error;

                await redirectForProfile(data.user);
            });
        });
    }

    if (registerForm) {
        registerForm.addEventListener("khidmati:valid", async function () {
            await submitForm(registerForm, async function () {
                const { data, error } = await client.auth.signUp({
                    email: registerForm.elements.email.value.trim(),
                    password: registerForm.elements.password.value,
                    options: {
                        data: {
                            full_name: registerForm.elements.name.value.trim(),
                            phone: registerForm.elements.phone.value.trim(),
                            area: registerForm.elements.area.value || null,
                            preferred_language: registerForm.elements.language.value,
                            role: registerForm.elements["account-type"].value
                        }
                    }
                });
                if (error) throw error;

                if (data.session && data.user) {
                    await redirectForProfile(data.user);
                } else {
                    showMessage(registerForm, "Account created. Check your email to confirm it before signing in.", false, true);
                }
            });
        });
    }

    async function redirectForProfile(user) {
        const { data: profile, error } = await client
            .from("profiles")
            .select("full_name, role")
            .eq("id", user.id)
            .single();

        const destinations = {
            customer: "customer-dashboard.html",
            provider: "provider-dashboard.html",
            admin: "admin-dashboard.html"
        };

        if (error || !profile || !destinations[profile.role]) {
            await client.auth.signOut();
            throw new Error(error ? error.message : "Your account profile is missing or has an invalid role.");
        }

        K.store.set("khidmati_user", {
            name: profile.full_name,
            email: user.email,
            role: profile.role
        });
        K.store.set("khidmati_authenticated", true);
        location.href = destinations[profile.role];
    }

    async function submitForm(form, submit) {
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        showMessage(form, "");

        try {
            await submit();
        } catch (error) {
            showMessage(form, error.message || "Authentication failed. Please try again.", true);
        } finally {
            button.disabled = false;
        }
    }

    function showMessage(form, message, isError, isSuccess) {
        let alert = form.querySelector(".form-alert");
        if (!alert) {
            alert = document.createElement("p");
            alert.className = "form-alert";
            form.querySelector("h1").insertAdjacentElement("afterend", alert);
        }

        alert.hidden = !message;
        alert.classList.toggle("error", Boolean(isError));
        alert.classList.toggle("success", Boolean(isSuccess));
        alert.setAttribute("role", isError ? "alert" : "status");
        alert.textContent = message;
    }
})();
