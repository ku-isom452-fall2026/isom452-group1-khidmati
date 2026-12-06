(function () {
    "use strict";

    const K = window.Khidmati;
    const config = window.SUPABASE_CONFIG;
    const REMEMBER_KEY = "khidmati_remember_me";
    const DASHBOARDS = {
        customer: "customer-dashboard.html",
        provider: "provider-dashboard.html",
        admin: "admin-dashboard.html"
    };
    const DASHBOARD_ROLES = {
        "customer-dashboard.html": "customer",
        "provider-dashboard.html": "provider",
        "admin-dashboard.html": "admin"
    };

    if (!window.supabase || typeof window.supabase.createClient !== "function" || !config) {
        const form = document.querySelector("#login-form, #register-form");
        if (form) showMessage(form, "Supabase could not be loaded. Check your connection and reload.", true);
        K.supabase = null;
        return;
    }

    /* "Remember me" decides whether the Supabase session is kept in
       localStorage (survives closing the browser) or sessionStorage. */
    function rememberMeEnabled() {
        try {
            return window.localStorage.getItem(REMEMBER_KEY) === "true";
        } catch (error) {
            return false;
        }
    }

    function readStorage(storage, key) {
        try {
            return storage.getItem(key);
        } catch (error) {
            return null;
        }
    }

    const authStorage = {
        getItem: function (key) {
            const primary = rememberMeEnabled() ? window.localStorage : window.sessionStorage;
            const secondary = rememberMeEnabled() ? window.sessionStorage : window.localStorage;
            return readStorage(primary, key) || readStorage(secondary, key);
        },
        setItem: function (key, value) {
            const primary = rememberMeEnabled() ? window.localStorage : window.sessionStorage;
            const secondary = rememberMeEnabled() ? window.sessionStorage : window.localStorage;
            try {
                primary.setItem(key, value);
            } catch (error) {
                /* Storage can be blocked; Supabase will simply not persist the session. */
            }
            try {
                secondary.removeItem(key);
            } catch (error) {
                /* Ignore blocked storage. */
            }
        },
        removeItem: function (key) {
            try {
                window.localStorage.removeItem(key);
            } catch (error) {
                /* Ignore blocked storage. */
            }
            try {
                window.sessionStorage.removeItem(key);
            } catch (error) {
                /* Ignore blocked storage. */
            }
        }
    };

    const client = window.supabase.createClient(config.url, config.publishableKey, {
        auth: { storage: authStorage }
    });
    K.supabase = client;
    K.auth = { requireRole: requireRole };

    /* Dashboards stay hidden until the Supabase session and profile role
       have been verified. No local-storage flag is trusted on its own. */
    const protectedRole = DASHBOARD_ROLES[K.page];
    const protectedDashboard = protectedRole ? document.querySelector(".dashboard") : null;
    const cachedBeforeCheck = K.store.get("khidmati_user");
    const cachedFlagBeforeCheck = K.store.get("khidmati_authenticated") === true;
    let checkingDashboard = Boolean(protectedRole);
    let authRedirected = false;

    if (protectedDashboard) protectedDashboard.hidden = true;

    K.auth.ready = protectedRole ?
        requireRole(protectedRole).then(function (profile) {
            if (!profile) return null;

            /* Reload once when the local cache was missing or stale, so
               dashboard.js can render with the verified account details. */
            if (!cachedBeforeCheck ||
                cachedBeforeCheck.role !== protectedRole ||
                cachedBeforeCheck.email !== profile.email ||
                cachedFlagBeforeCheck !== true) {
                authRedirected = true;
                location.reload();
                return null;
            }

            if (protectedDashboard) protectedDashboard.hidden = false;
            return profile;
        }).catch(function () {
            goToLogin("session");
            return null;
        }).finally(function () {
            checkingDashboard = false;
        }) :
        Promise.resolve(null);

    const navList = document.querySelector(".main-nav ul");
    const originalAuthItems = navList ?
        Array.from(new Set(Array.from(navList.querySelectorAll(
            ".nav-auth-start, a[href$='login.html'], a[href$='register.html']"
        )).map(function (element) {
            return element.closest("li");
        }))) :
        [];
    let signedInNavItems = [];
    let signedInLabel;

    const loginForm = document.querySelector("#login-form");
    const registerForm = document.querySelector("#register-form");
    const authReason = new URLSearchParams(location.search).get("reason");
    const authReasonMessages = {
        session: "We could not verify your session. Please sign in again.",
        profile: "We could not find your account profile. Please contact support."
    };

    if (authReason && authReasonMessages[authReason]) {
        const form = loginForm || registerForm;
        if (form) showMessage(form, authReasonMessages[authReason], true);
        try {
            history.replaceState(null, "", location.pathname);
        } catch (error) {
            /* Ignore browsers that block history updates. */
        }
    }

    if (loginForm && loginForm.elements.remember) {
        loginForm.elements.remember.checked = rememberMeEnabled();
    }

    if (navList) {
        navList.addEventListener("click", function (event) {
            const signOutLink = event.target.closest("[data-auth-sign-out]");
            if (signOutLink) {
                signOut(false, event, signOutLink);
                return;
            }

            if (event.target.closest("[data-auth-indicator]")) {
                event.preventDefault();
            }
        });
    }

    document.querySelectorAll(".sidebar a[href$='login.html']").forEach(function (link) {
        link.addEventListener("click", function (event) {
            signOut(true, event, link);
        });
    });

    client.auth.onAuthStateChange(function (_event, session) {
        if (session && session.user) {
            showSignedIn(session.user);
            return;
        }

        showSignedOut();
        clearCachedUser();

        if (DASHBOARD_ROLES[K.page] && !checkingDashboard) {
            goToLogin();
        }
    });

    refreshNavbar();

    if (loginForm) {
        loginForm.addEventListener("khidmati:valid", async function () {
            await submitForm(loginForm, async function () {
                const remember = loginForm.elements.remember;
                if (remember) {
                    try {
                        window.localStorage.setItem(REMEMBER_KEY, remember.checked ? "true" : "false");
                    } catch (error) {
                        /* Remember preference is optional. */
                    }
                }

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

        if (error || !profile || !DASHBOARDS[profile.role]) {
            await client.auth.signOut();
            clearCachedUser();
            throw new Error("Your account profile is missing or has an invalid role. Please contact support.");
        }

        cacheUser(profile, user.email);
        location.href = DASHBOARDS[profile.role];
    }

    async function requireRole(role) {
        let session;

        try {
            const result = await client.auth.getSession();
            if (result.error) throw result.error;
            session = result.data.session;
        } catch (error) {
            goToLogin("session");
            return null;
        }

        if (!session || !session.user) {
            clearCachedUser();
            goToLogin("session");
            return null;
        }

        let profile;

        try {
            const result = await client
                .from("profiles")
                .select("full_name, role")
                .eq("id", session.user.id)
                .single();
            if (result.error) throw result.error;
            profile = result.data;
        } catch (error) {
            try {
                await client.auth.signOut();
            } catch (signOutError) {
                /* Ignore; the cached session is cleared below. */
            }
            clearCachedUser();
            goToLogin("profile");
            return null;
        }

        if (!profile || !DASHBOARDS[profile.role]) {
            try {
                await client.auth.signOut();
            } catch (signOutError) {
                /* Ignore; the cached session is cleared below. */
            }
            clearCachedUser();
            goToLogin("profile");
            return null;
        }

        if (profile.role !== role) {
            goToDashboard(profile.role);
            return null;
        }

        cacheUser(profile, session.user.email);
        return {
            name: profile.full_name,
            email: session.user.email,
            role: profile.role
        };
    }

    async function refreshNavbar() {
        const { data, error } = await client.auth.getSession();
        if (error) {
            K.toast(error.message, "error");
            return;
        }

        if (data.session && data.session.user) {
            showSignedIn(data.session.user);

            if ((K.page === "login.html" || K.page === "register.html") && !authReason) {
                try {
                    await redirectForProfile(data.session.user);
                } catch (redirectError) {
                    const form = loginForm || registerForm;
                    if (form) showMessage(form, friendlyError(redirectError), true);
                }
            }
        } else {
            showSignedOut();
        }
    }

    function cacheUser(profile, email) {
        K.store.set("khidmati_user", {
            name: profile.full_name,
            email: email,
            role: profile.role
        });
        K.store.set("khidmati_authenticated", true);
    }

    function clearCachedUser() {
        K.store.remove("khidmati_user");
        K.store.remove("khidmati_authenticated");
    }

    function goToLogin(reason) {
        if (authRedirected) return;
        authRedirected = true;
        location.replace("login.html" + (reason ? "?reason=" + encodeURIComponent(reason) : ""));
    }

    function goToDashboard(role) {
        if (authRedirected) return;
        authRedirected = true;
        location.replace(DASHBOARDS[role]);
    }

    function showSignedIn(user) {
        if (!navList) return;

        originalAuthItems.forEach(function (item) {
            item.hidden = true;
        });

        if (signedInNavItems.length === 0) {
            const statusItem = document.createElement("li");
            signedInLabel = document.createElement("a");
            signedInLabel.className = "btn btn-outline";
            signedInLabel.href = "#";
            signedInLabel.setAttribute("role", "status");
            signedInLabel.dataset.authIndicator = "true";
            statusItem.className = "nav-auth-start";
            statusItem.appendChild(signedInLabel);

            const signOutItem = document.createElement("li");
            const signOutLink = document.createElement("button");
            signOutLink.className = "btn btn-primary";
            signOutLink.type = "button";
            signOutLink.textContent = K.t("Sign out");
            signOutLink.setAttribute("aria-label", K.t("Sign out"));
            signOutLink.dataset.authSignOut = "true";
            signOutItem.style.order = "2";
            signOutItem.appendChild(signOutLink);

            navList.append(statusItem, signOutItem);
            signedInNavItems = [statusItem, signOutItem];
        }

        const name = String(
            user.user_metadata && user.user_metadata.full_name || user.email || "Account"
        ).trim().split(/\s+/)[0].slice(0, 20);
        signedInLabel.textContent = K.t("Signed in: ") + name;
        signedInLabel.setAttribute("aria-label", K.t("Signed in: ") + name);
    }

    function showSignedOut() {
        signedInNavItems.forEach(function (item) {
            item.remove();
        });
        signedInNavItems = [];
        signedInLabel = null;
        originalAuthItems.forEach(function (item) {
            item.hidden = false;
        });
    }

    async function signOut(redirect, event, control) {
        event.preventDefault();
        control.setAttribute("aria-disabled", "true");
        if ("disabled" in control) control.disabled = true;

        try {
            const { error } = await client.auth.signOut();
            if (error) throw error;
        } catch (error) {
            control.removeAttribute("aria-disabled");
            if ("disabled" in control) control.disabled = false;
            K.toast(error.message || "Could not sign out. Please try again.", "error");
            return;
        }

        clearCachedUser();
        showSignedOut();

        if (redirect || DASHBOARD_ROLES[K.page]) {
            goToLogin();
        } else {
            K.toast("Signed out.", "success");
        }
    }

    async function submitForm(form, submit) {
        const button = form.querySelector('[type="submit"]');
        if (!button || button.disabled) return;
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        showMessage(form, "");

        try {
            await submit();
        } catch (error) {
            showMessage(form, friendlyError(error), true);
        } finally {
            button.disabled = false;
            button.removeAttribute("aria-busy");
        }
    }

    function friendlyError(error) {
        const message = String(error && error.message || "");

        if (/invalid login credentials/i.test(message)) {
            return "Incorrect email or password. Please try again.";
        }
        if (/email not confirmed/i.test(message)) {
            return "Please confirm your email address before signing in.";
        }
        if (/user already registered/i.test(message)) {
            return "An account with this email already exists. Try logging in instead.";
        }
        if (/rate limit|too many/i.test(message)) {
            return "Too many attempts. Please wait a moment and try again.";
        }
        if (/failed to fetch|network|load failed/i.test(message)) {
            return "Could not reach the authentication service. Check your connection and try again.";
        }

        return message || "Authentication failed. Please try again.";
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
