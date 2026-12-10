# Khidmati (خدمتي)

Khidmati is a front-end home-services booking platform for Kuwait. Customers can discover service categories and providers, submit booking requests, and view their bookings. Providers can manage requests, schedules, earnings, and profiles, while admins can review platform activity.

This is a static, client-side course project. It does not connect to a backend or database; demo data and user activity are stored in the browser.

## Pages

| Page | Path | Purpose |
|---|---|---|
| Home | `khidmati/index.html` | Search for services, browse categories, and view top providers |
| Services | `khidmati/pages/services.html` | Browse and search available service categories |
| Providers | `khidmati/pages/providers.html` | Filter providers by service, area, price, and rating |
| Provider Profile | `khidmati/pages/provider-profile.html` | View a provider's services, prices, and reviews |
| Booking | `khidmati/pages/booking.html` | Submit a home-service booking request |
| Confirmation | `khidmati/pages/confirmation.html` | Review the saved booking details and status |
| Login | `khidmati/pages/login.html` | Demo login for customers, providers, and admins |
| Register | `khidmati/pages/register.html` | Create a demo account |
| Become a Provider | `khidmati/pages/become-provider.html` | Submit a provider application |
| Customer Dashboard | `khidmati/pages/customer-dashboard.html` | View and manage saved customer bookings |
| Provider Dashboard | `khidmati/pages/provider-dashboard.html` | View requests, schedules, earnings, and profile details |
| Admin Dashboard | `khidmati/pages/admin-dashboard.html` | Review provider applications, bookings, and complaints |
| About | `khidmati/pages/about.html` | Mission, values, and target users |
| Contact | `khidmati/pages/contact.html` | Contact form, support information, and FAQ |

## Features

- Responsive navigation and layouts for desktop, tablet, and mobile
- English/Arabic interface switching with right-to-left layout support
- Client-side form validation and user feedback
- Provider filtering and service search
- Demo account registration and role-based login
- Booking creation and confirmation stored in browser storage
- Customer, provider, and admin dashboards
- Shared styling, mobile navigation, and toast notifications
- Semantic HTML, labeled form controls, image alt text, and visible focus states

## Run Locally

No package installation or build step is required.

From the repository root, start a local static server:

```powershell
python -m http.server 8000 --directory khidmati
```

Open `http://localhost:8000/` in a browser.

You can also open `khidmati/index.html` directly, but a local server is recommended because browser storage and navigation behave more consistently over HTTP.

## Deploy

The repository includes `.github/workflows/deploy.yml`, which publishes the contents of `khidmati/` to GitHub Pages whenever changes are pushed to `main`.

## Browser Data

The prototype uses `localStorage` and `sessionStorage` for demo state, including:

- Selected language
- Registered and authenticated user
- Booking requests
- Recent booking confirmation

Clearing site data in the browser resets the prototype.

## Project Structure

```text
khidmati/
  index.html
  styles.css
  interactive.css
  images/
  js/
    main.js
    validation.js
    forms.js
    providers.js
    dashboard.js
  pages/
```

## Project Scope

Names, ratings, prices, providers, bookings, contact details, and platform activity are sample data for demonstration. Dashboards and authentication are front-end prototypes and should not be used to process real customer or provider information.

---

ISOM452 - Group 1
