/* ==========================================================
   main.js - shared helpers, loaded on every page
   - Khidmati namespace (everything shared lives on window.Khidmati)
   - safe storage helpers (localStorage / sessionStorage)
   - toast notifications
   - mobile menu closing, back-to-top button
   ========================================================== */
(function () {
  'use strict';

  const K = (window.Khidmati = window.Khidmati || {});

  /* ---------- Which page are we on? ---------- */
  // e.g. "booking.html" (the home page counts as "index.html")
  K.page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  /* ---------- Safe storage ----------
     Browsers can block storage (private mode, file restrictions), so every
     call is wrapped in try/catch and falls back to memory. */
  function makeStore(getStorage) {
    const memory = {};
    return {
      get(key) {
        try {
          const raw = getStorage().getItem(key);
          return raw ? JSON.parse(raw) : null;
        } catch (e) {
          return key in memory ? memory[key] : null;
        }
      },
      set(key, value) {
        try {
          getStorage().setItem(key, JSON.stringify(value));
        } catch (e) {
          memory[key] = value;
        }
      },
      remove(key) {
        try {
          getStorage().removeItem(key);
        } catch (e) {
          delete memory[key];
        }
      }
    };
  }
  K.store = makeStore(() => window.localStorage);     // survives closing the browser
  K.session = makeStore(() => window.sessionStorage); // cleared when the tab closes

  /* ---------- Toast notifications ----------
     K.toast('Saved!', 'success')  types: info | success | error */
  K.toast = function (message, type) {
    let region = document.getElementById('toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'info');
    toast.textContent = message;
    region.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  /* ---------- Small shared helpers ---------- */
  K.$ = (selector, root) => (root || document).querySelector(selector);
  K.$$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  const arabicText = {
    'Khidmati': 'خدمتي',
    'Khidmati خدمتي': 'خدمتي',
    'Home Services in Kuwait | Khidmati': 'خدمات منزلية في الكويت | خدمتي',
    'About Us | Khidmati': 'من نحن | خدمتي',
    'Admin Dashboard | Khidmati': 'لوحة تحكم الإدارة | خدمتي',
    'Become a Provider | Khidmati': 'انضم كمزود خدمة | خدمتي',
    'Provider Dashboard | Khidmati': 'لوحة تحكم مزود الخدمة | خدمتي',
    'Provider Profile | Khidmati': 'ملف مزود الخدمة | خدمتي',
    'Providers | Khidmati': 'مزودو الخدمة | خدمتي',
    'Khidmati - Services': 'خدمتي - الخدمات',
    'Home': 'الرئيسية',
    'Services': 'الخدمات',
    'Providers': 'مزودو الخدمة',
    'About': 'من نحن',
    'About Us': 'من نحن',
    'Contact': 'اتصل بنا',
    'Login': 'تسجيل الدخول',
    'Sign Up': 'إنشاء حساب',
    'Admin': 'الإدارة',
    'Provider': 'مزود الخدمة',
    'Customer': 'العميل',
    'Dashboards': 'لوحات التحكم',
    'Explore': 'استكشف',
    'Account': 'الحساب',
    'Book a Service': 'احجز خدمة',
    'Home Services in Kuwait': 'خدمات منزلية في الكويت',
    'Trusted home services, booked in minutes': 'خدمات منزلية موثوقة، احجزها خلال دقائق',
    'Find verified AC technicians, cleaners, plumbers and electricians near you in Kuwait. Compare prices in KWD, read real reviews and book online.': 'اعثر في الكويت على فنيي تكييف وعمال تنظيف وسباكين وكهربائيين معتمدين. قارن الأسعار بالدينار الكويتي، واقرأ التقييمات واحجز عبر الإنترنت.',
    'Service': 'الخدمة',
    'AC Repair & Maintenance': 'إصلاح وصيانة المكيفات',
    'AC Repair': 'إصلاح المكيفات',
    'AC inspection': 'فحص المكيف',
    'AC cleaning': 'تنظيف المكيف',
    'Home Cleaning': 'تنظيف المنازل',
    'Cleaning': 'التنظيف',
    'Plumbing': 'السباكة',
    'Electrical': 'الكهرباء',
    'Moving & Packing': 'النقل والتغليف',
    'Moving': 'النقل',
    'Painting': 'الدهان',
    'Pest Control': 'مكافحة الحشرات',
    'Handyman': 'فني صيانة عامة',
    'Area': 'المنطقة',
    'Choose an area': 'اختر منطقة',
    'Select an area': 'اختر المنطقة',
    'Kuwait City': 'مدينة الكويت',
    'Hawalli': 'حولي',
    'Salmiya': 'السالمية',
    'Farwaniya': 'الفروانية',
    'Jahra': 'الجهراء',
    'Ahmadi': 'الأحمدي',
    'Mubarak Al-Kabeer': 'مبارك الكبير',
    'Find Providers': 'ابحث عن مزودي الخدمة',
    'Popular Services': 'الخدمات الشائعة',
    'From urgent AC repairs in the summer heat to a deep clean before guests arrive.': 'من إصلاح المكيفات العاجل في حر الصيف إلى التنظيف العميق قبل وصول الضيوف.',
    'Repair, gas refill and servicing': 'إصلاح وتعبئة الغاز وصيانة',
    'Home, villa and deep cleaning': 'تنظيف المنازل والفلل والتنظيف العميق',
    'Leaks, pipes and water heaters': 'التسريبات والأنابيب وسخانات المياه',
    'Wiring, lighting and repairs': 'التمديدات الكهربائية والإضاءة والإصلاحات',
    'Packing, loading and transport': 'التغليف والتحميل والنقل',
    'Interior and exterior painting': 'الدهان الداخلي والخارجي',
    'View All Services': 'عرض جميع الخدمات',
    'How It Works': 'كيف تعمل الخدمة',
    'Booking a technician should be as easy as ordering food.': 'يجب أن يكون حجز الفني سهلاً كطلب الطعام.',
    'Choose a service': 'اختر خدمة',
    'Pick what you need and your area in Kuwait.': 'اختر الخدمة التي تحتاجها ومنطقتك في الكويت.',
    'Compare providers': 'قارن بين مزودي الخدمة',
    'See prices, ratings and reviews from real customers.': 'اطلع على الأسعار والتقييمات وآراء العملاء.',
    'Book a time': 'اختر موعداً',
    'Select a date, time slot and address that suit you.': 'اختر التاريخ والوقت والعنوان المناسب لك.',
    'Pay and review': 'ادفع وقيّم الخدمة',
    'Pay by K-Net or cash, then rate the service.': 'ادفع عبر كي نت أو نقداً، ثم قيّم الخدمة.',
    'Top-Rated Providers': 'مزودو الخدمة الأعلى تقييماً',
    'Verified professionals with the best customer reviews this month.': 'محترفون معتمدون حصلوا على أفضل تقييمات العملاء هذا الشهر.',
    'From 8 KWD': 'ابتداءً من ٨ د.ك',
    'From 12 KWD': 'ابتداءً من ١٢ د.ك',
    'From 6 KWD': 'ابتداءً من ٦ د.ك',
    'From 25 KWD': 'ابتداءً من ٢٥ د.ك',
    'From 30 KWD': 'ابتداءً من ٣٠ د.ك',
    'From 15 KWD': 'ابتداءً من ١٥ د.ك',
    'From 5 KWD': 'ابتداءً من ٥ د.ك',
    '8 KWD': '٨ د.ك',
    '10 KWD': '١٠ د.ك',
    '12 KWD': '١٢ د.ك',
    '18 KWD': '١٨ د.ك',
    '35 KWD': '٣٥ د.ك',
    '60 KWD': '٦٠ د.ك',
    'Are you a service professional?': 'هل تقدم خدمات منزلية؟',
    'Join Khidmati to reach more customers across Kuwait and manage your jobs in one place.': 'انضم إلى خدمتي للوصول إلى مزيد من العملاء في الكويت وإدارة أعمالك من مكان واحد.',
    'A home services booking platform for Kuwait. Verified providers, clear prices and easy booking.': 'منصة لحجز الخدمات المنزلية في الكويت. مزودون معتمدون، وأسعار واضحة، وحجز سهل.',
    'Contact us': 'تواصل معنا',
    'Contact & Help': 'التواصل والمساعدة',
    'Contact & Help | Khidmati': 'التواصل والمساعدة | خدمتي',
    '© 2026 Khidmati. Course project, HTML & CSS stage.': '© ٢٠٢٦ خدمتي. مشروع دراسي، مرحلة HTML وCSS.',
    '/ About Us': '/ من نحن',
    '/ Booking': '/ الحجز',
    '/ Booking Confirmation': '/ تأكيد الحجز',
    '/ Become a Provider': '/ انضم كمزود خدمة',
    '/ Contact & Help': '/ التواصل والمساعدة',
    '/ Providers': '/ مزودو الخدمة',
    '/ Services': '/ الخدمات',
    'About Khidmati': 'عن خدمتي',
    'Home services in Kuwait, made simple, transparent and trusted.': 'خدمات منزلية في الكويت، بطريقة سهلة وواضحة وموثوقة.',
    'Our Mission': 'مهمتنا',
    'Khidmati (خدمتي, meaning "my service") connects residents of Kuwait with reliable home service professionals. We want booking a technician to be as easy and predictable as ordering food online.': 'تربط خدمتي سكان الكويت بمهنيين موثوقين لتقديم الخدمات المنزلية. نهدف إلى جعل حجز الفني سهلاً وواضحاً كطلب الطعام عبر الإنترنت.',
    'Most people today find technicians through word of mouth, WhatsApp groups or social media, with no way to compare prices or check quality. In the summer, when an AC breaks down, that search becomes stressful and urgent. Khidmati brings verified providers, clear prices in KWD and real customer reviews into one place.': 'يعثر كثير من الناس على الفنيين عبر المعارف أو مجموعات واتساب أو وسائل التواصل، دون وسيلة لمقارنة الأسعار أو التحقق من الجودة. وفي الصيف، يصبح البحث مرهقاً وعاجلاً عند تعطل المكيف. تجمع خدمتي مزودي خدمة معتمدين وأسعاراً واضحة بالدينار الكويتي وتقييمات حقيقية في مكان واحد.',
    'What We Stand For': 'ما نؤمن به',
    'Trust': 'الثقة',
    'Every provider is checked by our team using their Civil ID and trade documents before they appear on the platform.': 'يتحقق فريقنا من البطاقة المدنية والوثائق المهنية لكل مزود قبل ظهوره على المنصة.',
    'Transparency': 'الشفافية',
    'Prices are shown in Kuwaiti dinar before you book, so there are no surprises when the job is done.': 'تُعرض الأسعار بالدينار الكويتي قبل الحجز، لتجنب المفاجآت بعد إنجاز العمل.',
    'Accessibility': 'سهولة الوصول',
    'Designed for Arabic and English speakers, and for every device from phone to laptop.': 'مصممة للمتحدثين بالعربية والإنجليزية، ولجميع الأجهزة من الهاتف إلى الحاسوب.',
    'Fair opportunity': 'فرص عادلة',
    'Independent technicians and small companies get a steady stream of customers and a rating they can build on.': 'يحصل الفنيون المستقلون والشركات الصغيرة على فرص مستمرة لخدمة العملاء وبناء تقييمهم.',
    'Who Uses Khidmati': 'من يستخدم خدمتي؟',
    'Customers': 'العملاء',
    'Families, tenants and expats who want quick, reliable service and simple online booking.': 'العائلات والمستأجرون والمقيمون الذين يبحثون عن خدمة سريعة وموثوقة وحجز سهل عبر الإنترنت.',
    'Create an account': 'إنشاء حساب',
    'Service providers': 'مزودو الخدمة',
    'Technicians and companies who want more jobs and an easy way to manage their schedule and earnings.': 'الفنيون والشركات الراغبون في الحصول على مزيد من الأعمال وإدارة مواعيدهم وأرباحهم بسهولة.',
    'Become a provider': 'انضم كمزود خدمة',
    'Platform team': 'فريق المنصة',
    'Administrators who verify providers, manage categories and resolve customer complaints.': 'المسؤولون الذين يعتمدون مزودي الخدمة ويديرون الفئات ويعالجون شكاوى العملاء.',
    'About Khidmati | Khidmati': 'عن خدمتي | خدمتي',
    'Become a Provider': 'انضم كمزود خدمة',
    'Join Khidmati, receive booking requests and grow your business. Our team reviews every application.': 'انضم إلى خدمتي واستقبل طلبات الحجز وطوّر أعمالك. يراجع فريقنا كل طلب.',
    'Personal / company information': 'معلومات الشخص أو الشركة',
    'Full name or company name': 'الاسم الكامل أو اسم الشركة',
    'Civil ID number': 'رقم البطاقة المدنية',
    'Email address': 'البريد الإلكتروني',
    'Mobile number': 'رقم الهاتف المحمول',
    'Services you offer': 'الخدمات التي تقدمها',
    'Coverage and experience': 'مناطق التغطية والخبرة',
    'Main area': 'المنطقة الرئيسية',
    'Years of experience': 'سنوات الخبرة',
    'About you and your work': 'نبذة عنك وعن عملك',
    'Documents': 'المستندات',
    'Civil ID (front and back)': 'البطاقة المدنية (الوجهين)',
    'Trade license or certificate': 'الرخصة التجارية أو الشهادة',
    'Optional for individual technicians.': 'اختياري للفنيين الأفراد.',
    'I confirm that the information is correct and I agree to the Provider Terms': 'أؤكد صحة المعلومات وأوافق على شروط مزودي الخدمة',
    'Submit Application': 'إرسال الطلب',
    'Clear Form': 'مسح النموذج',
    'Book a Service | Khidmati': 'احجز خدمة | خدمتي',
    ' / Booking': ' / الحجز',
    'Tell us what you need and when. The provider will confirm your request.': 'أخبرنا بالخدمة التي تحتاجها والموعد المناسب. سيؤكد مزود الخدمة طلبك.',
    '1. Service details': '١. تفاصيل الخدمة',
    'Select a service': 'اختر خدمة',
    'Select a provider': 'اختر مزود الخدمة',
    'Abdullah Al-Mutairi (★ 4.9)': 'عبدالله المطيري (★ ٤٫٩)',
    'Fresh Home Cleaning (★ 4.8)': 'فريش لتنظيف المنازل (★ ٤٫٨)',
    'Rashid Plumbing (★ 4.7)': 'راشد للسباكة (★ ٤٫٧)',
    'Bright Electric (★ 4.6)': 'برايت للكهرباء (★ ٤٫٦)',
    'Describe the problem': 'اشرح المشكلة',
    'This is an emergency (I need help as soon as possible)': 'هذه حالة طارئة (أحتاج إلى المساعدة بأسرع وقت)',
    '2. Date and time': '٢. التاريخ والوقت',
    'Preferred date': 'التاريخ المفضل',
    'Time slot': 'الفترة الزمنية',
    'Select a time': 'اختر الوقت',
    '3. Address': '٣. العنوان',
    'Block': 'القطعة',
    'Street': 'الشارع',
    'Building / House No.': 'رقم المبنى / المنزل',
    'Floor / Apartment (optional)': 'الطابق / الشقة (اختياري)',
    'Contact phone': 'رقم للتواصل',
    '4. Payment method': '٤. طريقة الدفع',
    'K-Net': 'كي نت',
    'Cash after the job': 'نقداً بعد إنجاز العمل',
    'Payment is only taken after the provider accepts your request.': 'يتم الدفع فقط بعد قبول مزود الخدمة لطلبك.',
    'Confirm Booking': 'تأكيد الحجز',
    'Cancel': 'إلغاء',
    'Booking Confirmation | Khidmati': 'تأكيد الحجز | خدمتي',
    'Dashboard': 'لوحة التحكم',
    'Booking Confirmation': 'تأكيد الحجز',
    'Booking request details': 'تفاصيل طلب الحجز',
    'Booking summary': 'ملخص الحجز',
    'Booking number': 'رقم الحجز',
    'Date & time': 'التاريخ والوقت',
    'Address': 'العنوان',
    'Payment': 'الدفع',
    'Estimated price': 'السعر التقديري',
    'Browse Services': 'استعرض الخدمات',
    'Go to Dashboard': 'الانتقال إلى لوحة التحكم',
    'Questions, feedback or a problem with a booking? We are here to help.': 'لديك سؤال أو ملاحظة أو مشكلة في الحجز؟ نحن هنا لمساعدتك.',
    'Send us a message': 'أرسل لنا رسالة',
    'Your name': 'اسمك',
    'Topic': 'الموضوع',
    'General question': 'استفسار عام',
    'Problem with a booking': 'مشكلة في الحجز',
    'Complaint about a provider': 'شكوى بشأن مزود خدمة',
    'Payment issue': 'مشكلة في الدفع',
    'Reset my password': 'إعادة تعيين كلمة المرور',
    'Booking number (if any)': 'رقم الحجز (إن وجد)',
    'Message': 'الرسالة',
    'Send Message': 'إرسال الرسالة',
    'Contact details': 'بيانات التواصل',
    'Email:': 'البريد الإلكتروني:',
    'Phone / WhatsApp:': 'الهاتف / واتساب:',
    'Working hours:': 'ساعات العمل:',
    'Saturday to Thursday, 8:00 AM to 8:00 PM': 'من السبت إلى الخميس، من ٨ صباحاً حتى ٨ مساءً',
    'Location:': 'الموقع:',
    'Kuwait City, Kuwait': 'مدينة الكويت، الكويت',
    'Frequently asked questions': 'الأسئلة الشائعة',
    'How do I pay?': 'كيف أدفع؟',
    'You can pay online with K-Net or pay cash to the provider after the job is finished.': 'يمكنك الدفع عبر الإنترنت باستخدام كي نت أو الدفع نقداً لمزود الخدمة بعد إنجاز العمل.',
    'Can I cancel a booking?': 'هل يمكنني إلغاء الحجز؟',
    'Yes. You can cancel free of charge up to 2 hours before the scheduled visit from your dashboard.': 'نعم. يمكنك الإلغاء مجاناً من لوحة التحكم حتى ساعتين قبل الموعد المحدد.',
    'How are providers verified?': 'كيف يتم اعتماد مزودي الخدمة؟',
    "Our team checks each provider's Civil ID and trade documents before approving the account.": 'يتحقق فريقنا من البطاقة المدنية والوثائق المهنية لكل مزود قبل اعتماد الحساب.',
    'What if something goes wrong?': 'ماذا أفعل إذا حدثت مشكلة؟',
    'Send us a message using the form and include your booking number. We will review the complaint and contact both sides.': 'أرسل لنا رسالة عبر النموذج وأرفق رقم الحجز. سنراجع الشكوى ونتواصل مع الطرفين.',
    'My Dashboard | Khidmati': 'لوحة تحكمي | خدمتي',
    'Overview': 'نظرة عامة',
    'Upcoming Bookings': 'الحجوزات القادمة',
    'Booking History': 'سجل الحجوزات',
    'Saved Addresses': 'العناوين المحفوظة',
    'New Booking': 'حجز جديد',
    'Log Out': 'تسجيل الخروج',
    'Hello, Guest': 'مرحباً بك',
    'Hello, ': 'مرحباً، ',
    'Welcome, ': 'مرحباً، ',
    'Here is a summary of your activity.': 'إليك ملخص نشاطك.',
    'Upcoming bookings': 'الحجوزات القادمة',
    'Completed jobs': 'الأعمال المكتملة',
    'Saved addresses': 'العناوين المحفوظة',
    'Reviews waiting': 'تقييمات بانتظارك',
    'Booking': 'الحجز',
    'Status': 'الحالة',
    'Action': 'الإجراء',
    'No upcoming bookings yet.': 'لا توجد حجوزات قادمة.',
    'Date': 'التاريخ',
    'Price': 'السعر',
    'Review': 'التقييم',
    'No booking history yet.': 'لا يوجد سجل حجوزات بعد.',
    "Parents' house": 'منزل الوالدين',
    'Office': 'المكتب',
    'Book here': 'احجز هنا',
    'Login | Khidmati': 'تسجيل الدخول | خدمتي',
    'Welcome back': 'مرحباً بعودتك',
    'Log in to manage your bookings.': 'سجّل الدخول لإدارة حجوزاتك.',
    'I am a': 'أنا',
    'Service provider': 'مزود خدمة',
    'Administrator': 'مسؤول',
    'Password': 'كلمة المرور',
    'Remember me': 'تذكرني',
    'Log In': 'تسجيل الدخول',
    'Forgot your password?': 'هل نسيت كلمة المرور؟',
    'New to Khidmati?': 'جديد في خدمتي؟',
    'Signed in: ': 'مسجل الدخول: ',
    'Sign out': 'تسجيل الخروج',
    'Sign Up | Khidmati': 'إنشاء حساب | خدمتي',
    'Create your account': 'أنشئ حسابك',
    'It takes less than a minute.': 'لن يستغرق ذلك أكثر من دقيقة.',
    'Account type': 'نوع الحساب',
    'Full name': 'الاسم الكامل',
    'We will send a verification code to this number.': 'سنرسل رمز التحقق إلى هذا الرقم.',
    'We will only use this number to contact you about bookings.': 'سنستخدم هذا الرقم فقط للتواصل معك بخصوص الحجوزات.',
    'Select your area': 'اختر منطقتك',
    'Confirm password': 'تأكيد كلمة المرور',
    'Preferred language': 'اللغة المفضلة',
    'English': 'الإنجليزية',
    'العربية (Arabic)': 'العربية',
    'I agree to the Terms of Use and Privacy Policy': 'أوافق على شروط الاستخدام وسياسة الخصوصية',
    'Create Account': 'إنشاء الحساب',
    'Already have an account?': 'لديك حساب بالفعل؟',
    'Log in': 'سجّل الدخول',
    'We could not verify your session. Please sign in again.': 'تعذر التحقق من جلستك. يرجى تسجيل الدخول مرة أخرى.',
    'We could not find your account profile. Please contact support.': 'تعذر العثور على ملف حسابك. يرجى التواصل مع الدعم.',
    'Incorrect email or password. Please try again.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.',
    'Please confirm your email address before signing in.': 'يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول.',
    'An account with this email already exists. Try logging in instead.': 'يوجد حساب بهذا البريد الإلكتروني بالفعل. جرّب تسجيل الدخول بدلاً من ذلك.',
    'Too many attempts. Please wait a moment and try again.': 'محاولات كثيرة جداً. يرجى الانتظار قليلاً والمحاولة مرة أخرى.',
    'Could not reach the authentication service. Check your connection and try again.': 'تعذر الوصول إلى خدمة المصادقة. تحقق من اتصالك وحاول مرة أخرى.',
    'Your account profile is missing or has an invalid role. Please contact support.': 'ملف حسابك مفقود أو لديه صلاحية غير صالحة. يرجى التواصل مع الدعم.',
    'Supabase could not be loaded. Check your connection and reload.': 'تعذر تحميل Supabase. تحقق من اتصالك وأعد تحميل الصفحة.',
    'Account created. Check your email to confirm it before signing in.': 'تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيده قبل تسجيل الدخول.',
    'Could not sign out. Please try again.': 'تعذر تسجيل الخروج. يرجى المحاولة مرة أخرى.',
    'Authentication failed. Please try again.': 'فشلت المصادقة. يرجى المحاولة مرة أخرى.',
    'Signed out.': 'تم تسجيل الخروج.',
    'Job Requests': 'طلبات العمل',
    'Schedule': 'الجدول',
    "This Week's Schedule": 'جدول هذا الأسبوع',
    'Earnings': 'الأرباح',
    'Edit Profile': 'تعديل الملف الشخصي',
    'Welcome, Abdullah': 'مرحباً، عبدالله',
    'Your performance this month.': 'أداؤك هذا الشهر.',
    'New requests': 'الطلبات الجديدة',
    'Jobs completed': 'الأعمال المكتملة',
    'Average rating': 'متوسط التقييم',
    'Earnings this month': 'الأرباح هذا الشهر',
    'Type': 'النوع',
    'No job requests yet.': 'لا توجد طلبات عمل بعد.',
    'Day': 'اليوم',
    'Time': 'الوقت',
    'Job': 'الخدمة',
    'No accepted bookings yet.': 'لا توجد حجوزات مقبولة بعد.',
    'Month': 'الشهر',
    'Jobs': 'الأعمال',
    'Total (KWD)': 'الإجمالي (د.ك)',
    'Platform fee (KWD)': 'رسوم المنصة (د.ك)',
    'Net (KWD)': 'الصافي (د.ك)',
    'November 2026': 'نوفمبر ٢٠٢٦',
    'October 2026': 'أكتوبر ٢٠٢٦',
    'September 2026': 'سبتمبر ٢٠٢٦',
    'Display name': 'الاسم المعروض',
    'Availability': 'التوفر',
    'Available for new jobs': 'متاح لاستقبال أعمال جديدة',
    'Busy this week': 'مشغول هذا الأسبوع',
    'On holiday': 'في إجازة',
    'Independent AC technician serving Hawalli, Salmiya and Kuwait City with 12 years of experience.': 'فني تكييف مستقل يخدم حولي والسالمية ومدينة الكويت، ولديه خبرة ١٢ عاماً.',
    'Save Changes': 'حفظ التغييرات',
    '/ Abdullah Al-Mutairi': '/ عبدالله المطيري',
    '★ 4.9': '★ ٤٫٩',
    '(212 reviews)': '(٢١٢ تقييماً)',
    'Verified': 'معتمد',
    '12 years experience': 'خبرة ١٢ عاماً',
    'Abdullah is an independent AC technician serving Hawalli, Salmiya and Kuwait City. He repairs, cleans and installs split and central AC units and offers annual maintenance plans before the summer season.': 'عبدالله فني تكييف مستقل يخدم حولي والسالمية ومدينة الكويت. يقوم بإصلاح وتنظيف وتركيب وحدات التكييف المنفصلة والمركزية، ويقدم خطط صيانة سنوية قبل موسم الصيف.',
    'Service hours: Saturday to Thursday, 8:00 AM to 9:00 PM. Emergency visits are available on request.': 'ساعات العمل: من السبت إلى الخميس، من ٨ صباحاً حتى ٩ مساءً. تتوفر الزيارات الطارئة عند الطلب.',
    'Services & Prices': 'الخدمات والأسعار',
    'AC inspection and diagnosis': 'فحص المكيف وتشخيص الأعطال',
    'AC cleaning (per unit)': 'تنظيف المكيف (للوحدة)',
    'Gas refill (per unit)': 'تعبئة الغاز (للوحدة)',
    'Split AC installation': 'تركيب مكيف سبليت',
    'Annual maintenance plan (up to 4 units)': 'خطة صيانة سنوية (حتى ٤ وحدات)',
    'Customer Reviews': 'تقييمات العملاء',
    'Sara A.': 'سارة أ.',
    '★★★★★': '★★★★★',
    '★★★★☆': '★★★★☆',
    'Arrived on time and fixed the AC in under an hour. Very polite and the price was fair.': 'وصل في الموعد وأصلح المكيف في أقل من ساعة. كان مهذباً جداً والسعر مناسباً.',
    'Mohammed K.': 'محمد ك.',
    'Explained the problem clearly and did not try to sell me extra work. I will book again.': 'شرح المشكلة بوضوح ولم يحاول إقناعي بأعمال إضافية. سأحجز مرة أخرى.',
    'Daniel R.': 'دانيال ر.',
    'Good work and clean finish. Slightly late because of traffic, but he called to let me know.': 'عمل جيد وتشطيب نظيف. تأخر قليلاً بسبب الازدحام، لكنه اتصل لإبلاغي.',
    'Book Abdullah': 'احجز مع عبدالله',
    'Free cancellation up to 2 hours before the visit.': 'إلغاء مجاني حتى ساعتين قبل الموعد.',
    'Book Now': 'احجز الآن',
    'Emergency Request': 'طلب طارئ',
    'Find a Provider': 'اعثر على مزود خدمة',
    'Filter by service, area, price and rating to find the right professional.': 'استخدم الخدمة والمنطقة والسعر والتقييم للعثور على المحترف المناسب.',
    'All services': 'جميع الخدمات',
    'All areas': 'جميع المناطق',
    'Max price (KWD)': 'الحد الأقصى للسعر (د.ك)',
    'Minimum rating': 'أقل تقييم',
    'Any': 'أي تقييم',
    '4.5 and above': '٤٫٥ فأعلى',
    '4.0 and above': '٤٫٠ فأعلى',
    '3.0 and above': '٣٫٠ فأعلى',
    'Apply Filters': 'تطبيق عوامل التصفية',
    'Showing 6 providers': 'عرض ٦ من مزودي الخدمة',
    '12 years of experience with split and central AC units.': 'خبرة ١٢ عاماً في وحدات التكييف المنفصلة والمركزية.',
    'Home cleaning': 'تنظيف المنازل',
    'Team of 6 cleaners for apartments, villas and deep cleaning.': 'فريق من ٦ عاملين لتنظيف الشقق والفلل والتنظيف العميق.',
    'Fast response for leaks, blocked drains and water heaters.': 'استجابة سريعة للتسريبات وانسداد المصارف وسخانات المياه.',
    'Licensed electricians for wiring, lighting and inspections.': 'كهربائيون مرخصون للتمديدات والإضاءة والفحص.',
    'Packing, loading and transport with trained crews and trucks.': 'التغليف والتحميل والنقل بواسطة فرق مدربة وشاحنات.',
    'Interior and exterior painting with neat, on-time finishing.': 'دهان داخلي وخارجي بتشطيب أنيق وفي الموعد.',
    'Provider Verification': 'اعتماد مزودي الخدمة',
    'Recent Bookings': 'الحجوزات الأخيرة',
    'Complaints': 'الشكاوى',
    'Service Categories': 'فئات الخدمات',
    'Admin Overview': 'نظرة عامة للإدارة',
    'Platform activity at a glance.': 'ملخص نشاط المنصة.',
    'Registered customers': 'العملاء المسجلون',
    'Verified providers': 'مزودو الخدمة المعتمدون',
    'Bookings this month': 'الحجوزات هذا الشهر',
    'Open complaints': 'الشكاوى المفتوحة',
    'Providers Waiting for Verification': 'مزودو الخدمة بانتظار الاعتماد',
    'Name': 'الاسم',
    'Experience': 'الخبرة',
    'Hassan Electric Works': 'حسن للأعمال الكهربائية',
    '8 years': '٨ سنوات',
    'Complete': 'مكتمل',
    'Approve': 'اعتماد',
    'Reject': 'رفض',
    'Najm Al-Khaleej Cleaning': 'نجم الخليج للتنظيف',
    '5 years': '٥ سنوات',
    'License missing': 'الرخصة غير موجودة',
    'Omar Al-Ajmi': 'عمر العجمي',
    '3 years': '٣ سنوات',
    'No bookings yet.': 'لا توجد حجوزات بعد.',
    'Open Complaints': 'الشكاوى المفتوحة',
    'Ticket': 'التذكرة',
    'Issue': 'المشكلة',
    'Opened': 'تاريخ الفتح',
    'Technician arrived 2 hours late': 'تأخر الفني ساعتين',
    '10 Nov': '١٠ نوفمبر',
    'In review': 'قيد المراجعة',
    'Open': 'مفتوحة',
    'Price differed from the quote': 'السعر مختلف عن عرض السعر',
    '8 Nov': '٨ نوفمبر',
    'Urgent': 'عاجلة',
    'Cleaning not completed': 'لم يكتمل التنظيف',
    '5 Nov': '٥ نوفمبر',
    'New': 'جديدة',
    'Add a Service Category': 'إضافة فئة خدمة',
    'Category name (English)': 'اسم الفئة (بالإنجليزية)',
    'Category name (Arabic)': 'اسم الفئة (بالعربية)',
    'Short description': 'وصف مختصر',
    'Add Category': 'إضافة الفئة',
    'Resolved': 'تم الحل',
    'Reopen': 'إعادة فتح',
    'Waiting': 'قيد الانتظار',
    'Search services...': 'ابحث عن الخدمات...',
    'Search services': 'ابحث عن الخدمات',
    'For example: the AC in the living room is not cooling.': 'مثال: المكيف في غرفة المعيشة لا يبرد.',
    'e.g. Block 5': 'مثال: القطعة ٥',
    'e.g. 20': 'مثال: ٢٠',
    'you@example.com': 'you@example.com',
    'Toggle menu': 'تبديل القائمة',
    'Main navigation': 'التنقل الرئيسي',
    'Dashboard menu': 'قائمة لوحة التحكم',
    'Switch to Arabic version': 'التبديل إلى النسخة العربية',
    'Professional cleaners vacuuming a living room': 'عمال تنظيف محترفون ينظفون غرفة المعيشة',
    'Technician repairing an air conditioner with tools': 'فني يصلح مكيفاً باستخدام الأدوات',
    'Login successful!': 'تم تسجيل الدخول بنجاح!',
    'Account created!': 'تم إنشاء الحساب!',
    'Application submitted!': 'تم إرسال الطلب!',
    'Booking request sent!': 'تم إرسال طلب الحجز!',
    'Message sent!': 'تم إرسال الرسالة!',
    'Booking saved successfully.': 'تم حفظ الحجز بنجاح.',
    'Profile saved successfully.': 'تم حفظ الملف الشخصي بنجاح.',
    'Category added.': 'تمت إضافة الفئة.',
    'This field is required.': 'هذا الحقل مطلوب.',
    'Please tick this box.': 'يرجى تحديد هذا المربع.',
    'Enter a valid email address.': 'يرجى إدخال بريد إلكتروني صحيح.',
    'Enter a valid Kuwait phone number.': 'يرجى إدخال رقم هاتف كويتي صحيح.',
    'Password must be at least 8 characters.': 'يجب ألا تقل كلمة المرور عن ٨ أحرف.',
    'Password must contain letters and numbers.': 'يجب أن تحتوي كلمة المرور على أحرف وأرقام.',
    'Civil ID must be 12 digits.': 'يجب أن يتكون رقم البطاقة المدنية من ١٢ رقماً.',
    'Invalid booking number.': 'رقم الحجز غير صحيح.',
    'Minimum {count} characters required.': 'الحد الأدنى {count} أحرف.',
    'Minimum value is {value}.': 'الحد الأدنى للقيمة هو {value}.',
    'Maximum value is {value}.': 'الحد الأقصى للقيمة هو {value}.',
    'Passwords do not match.': 'كلمتا المرور غير متطابقتين.',
    'Choose today or a future date.': 'اختر تاريخ اليوم أو تاريخاً لاحقاً.',
    'File must be smaller than 5 MB.': 'يجب أن يكون حجم الملف أقل من ٥ ميغابايت.',
    'Select at least one service.': 'اختر خدمة واحدة على الأقل.',
    'Saved!': 'تم الحفظ!',
    'View': 'عرض',
    'Confirmed': 'مؤكد',
    'Requested': 'قيد الطلب',
    'Accepted': 'مقبول',
    'Declined': 'مرفوض',
    'Emergency': 'طارئ',
    'Normal': 'عادي',
    'View details': 'عرض التفاصيل',
    'Not provided': 'غير متوفر',
    'Date not set': 'لم يتم تحديد التاريخ',
    'Accept': 'قبول',
    'Decline': 'رفض',
    'Decline request from': 'رفض الطلب المقدم من',
    'Request from': 'الطلب المقدم من',
    'accepted.': 'تم قبوله.',
    'declined.': 'تم رفضه.',
    'Availability changed to: ': 'تم تغيير التوفر إلى: ',
    'Showing': 'عرض',
    'providers': 'مزودي الخدمة',
    'No results found.': 'لم يتم العثور على نتائج.',
    'Search': 'بحث',
    'Clear': 'مسح',
    'Added Categories': 'الفئات المضافة',
    'Review now': 'قيّم الآن',
    'Rate now': 'قيّم الآن',
    'Our Services': 'خدماتنا',
    'Everything your home needs, from trusted professionals across Kuwait.': 'كل ما يحتاجه منزلك، على يد محترفين موثوقين في الكويت.',
    'Repair, gas refilling, cleaning and installation of split and central AC units.': 'إصلاح المكيفات المنفصلة والمركزية وتعبئة الغاز والتنظيف والتركيب.',
    'Apartment, villa and deep cleaning by hour or by package.': 'تنظيف الشقق والفلل والتنظيف العميق بالساعة أو ضمن باقات.',
    'Leak repair, pipe fitting, water heaters and bathroom fixtures.': 'إصلاح التسريبات وتركيب الأنابيب وسخانات المياه وتجهيزات الحمام.',
    'Wiring, lighting, sockets, breakers and safety inspections.': 'التمديدات والإضاءة والمقابس والقواطع وفحوصات السلامة.',
    'Packing, loading, transport and furniture assembly.': 'التغليف والتحميل والنقل وتركيب الأثاث.',
    'Interior and exterior painting with clean finishing.': 'دهان داخلي وخارجي بتشطيب نظيف.',
    'Safe treatment for insects and rodents in homes and offices.': 'مكافحة آمنة للحشرات والقوارض في المنازل والمكاتب.',
    'Small repairs, curtain fitting, furniture and general fixes.': 'إصلاحات بسيطة وتركيب الستائر وصيانة الأثاث وأعمال عامة.',
    'Need help right now?': 'هل تحتاج إلى مساعدة الآن؟',
    'Use the emergency request option for urgent jobs such as an AC failure.': 'استخدم خيار الطلب الطارئ للحالات العاجلة، مثل تعطل المكيف.',
    'Khidmati | Home Services in Kuwait': 'خدمتي | خدمات منزلية في الكويت',
    'Provider Profile': 'ملف مزود الخدمة',
    'AM': 'ع م',
    'FH': 'ف م',
    'RS': 'ر س',
    'BE': 'ب ك',
    'SM': 'س م',
    'CP': 'ك ب',
    'Abdullah Al-Mutairi': 'عبدالله المطيري',
    'Fresh Home Cleaning': 'فريش لتنظيف المنازل',
    'Rashid Plumbing': 'راشد للسباكة',
    'Bright Electric': 'برايت للكهرباء',
    'Safe Move Kuwait': 'سيف موف الكويت',
    'Color Pro Painters': 'كولور برو للدهان',
    'View Profile': 'عرض الملف الشخصي',
    '★ 4.8': '★ ٤٫٨',
    '★ 4.7': '★ ٤٫٧',
    '★ 4.6': '★ ٤٫٦',
    '★ 4.5': '★ ٤٫٥',
    '★ 4.4': '★ ٤٫٤',
    '(164 reviews)': '(١٦٤ تقييماً)',
    '(98 reviews)': '(٩٨ تقييماً)',
    '(75 reviews)': '(٧٥ تقييماً)',
    '(61 reviews)': '(٦١ تقييماً)',
    '(47 reviews)': '(٤٧ تقييماً)',
    '8:00 AM - 10:00 AM': '٨:٠٠ ص - ١٠:٠٠ ص',
    '10:00 AM - 12:00 PM': '١٠:٠٠ ص - ١٢:٠٠ م',
    '12:00 PM - 2:00 PM': '١٢:٠٠ م - ٢:٠٠ م',
    '2:00 PM - 4:00 PM': '٢:٠٠ م - ٤:٠٠ م',
    '4:00 PM - 6:00 PM': '٤:٠٠ م - ٦:٠٠ م',
    '6:00 PM - 8:00 PM': '٦:٠٠ م - ٨:٠٠ م',
    'Hawalli, Block 5, Street 12, House 8': 'حولي، قطعة ٥، شارع ١٢، منزل ٨',
    'Salmiya, Block 3, Street 7, House 21': 'السالمية، قطعة ٣، شارع ٧، منزل ٢١',
    'Kuwait City, Block 2, Al-Hamra Tower, Floor 14': 'مدينة الكويت، قطعة ٢، برج الحمراء، الطابق ١٤',
    '1,248': '١٬٢٤٨',
    '86': '٨٦',
    '412': '٤١٢',
    '24': '٢٤',
    '5': '٥',
    '540': '٥٤٠',
    '54': '٥٤',
    '486': '٤٨٦',
    '31': '٣١',
    '702': '٧٠٢',
    '70': '٧٠',
    '632': '٦٣٢',
    '28': '٢٨',
    '615': '٦١٥',
    '62': '٦٢',
    '553': '٥٥٣',
    '4.9 ★': '٤٫٩ ★',
    '486 KWD': '٤٨٦ د.ك',
    'Showing {count} provider(s)': 'عرض {count} من مزودي الخدمة',
    'Request accepted.': 'تم قبول الطلب.',
    'Request declined.': 'تم رفض الطلب.',
    'To be confirmed by provider': 'يحدده مزود الخدمة',
    'Tell customers about your experience and the work you do.': 'أخبر العملاء عن خبرتك والخدمات التي تقدمها.',
    'Switch to English version': 'التبديل إلى النسخة الإنجليزية',
    'T-112': 'ت-١١٢',
    'KH-00390': 'KH-٠٠٣٩٠',
    'T-109': 'ت-١٠٩',
    'KH-00366': 'KH-٠٠٣٦٦',
    'T-104': 'ت-١٠٤',
    'KH-00341': 'KH-٠٠٣٤١'
  };

  const language = K.store.get('khidmati_language') === 'ar' ? 'ar' : 'en';
  const englishText = {};
  Object.entries(arabicText).forEach(([english, arabic]) => {
    if (!(arabic in englishText)) englishText[arabic] = english;
  });
  const activeText = language === 'ar' ? arabicText : englishText;
  K.language = language;
  K.t = (text) => activeText[text] || text;
  K.toLatinDigits = (text) => String(text)
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',');

  function translateArabic(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let textNode;
    while ((textNode = walker.nextNode())) {
      if (textNode.parentElement.closest('.language-switch')) continue;
      const original = textNode.nodeValue;
      const trimmed = original.trim();
      if (activeText[trimmed]) {
        textNode.nodeValue = original.replace(trimmed, activeText[trimmed]);
      }
    }

    const elements = [];
    if (root.nodeType === 1) elements.push(root);
    elements.push(...root.querySelectorAll(
      '[placeholder], [aria-label], [title], [alt], [value]'
    ));
    elements.forEach((element) => {
      ['placeholder', 'aria-label', 'title', 'alt', 'value'].forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (value && activeText[value]) {
          element.setAttribute(attribute, activeText[value]);
        }
      });
    });
  }

  if (language === 'ar') {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    document.title = K.t(document.title);
    translateArabic(document.body);
  } else {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.title = K.t(document.title);
  }

  const observer = new MutationObserver((changes) => {
    changes.forEach((change) => {
      if (change.type === 'characterData') {
        if (change.target.parentElement.closest('.language-switch')) return;
        const original = change.target.nodeValue;
        const trimmed = original.trim();
        if (activeText[trimmed]) {
          change.target.nodeValue = original.replace(trimmed, activeText[trimmed]);
        }
      } else {
        change.addedNodes.forEach((node) => {
          if (node.nodeType === 1 || node.nodeType === 3) {
            translateArabic(node.nodeType === 3 ? node.parentNode : node);
          }
        });
      }
    });
  });
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true
  });
  K.languageObserver = observer;

  let languageLink = document.querySelector('.language-switch a');
  if (!languageLink) {
    const navList = document.querySelector('.main-nav ul');
    if (navList) {
      const listItem = document.createElement('li');
      listItem.className = 'language-switch';
      languageLink = document.createElement('a');
      languageLink.className = 'btn btn-outline btn-sm';
      listItem.appendChild(languageLink);
      navList.appendChild(listItem);
    }
  }

  if (languageLink) {
    languageLink.href = '#';
    languageLink.textContent = language === 'ar' ? 'English' : 'عربي';
    languageLink.setAttribute(
      'aria-label',
      language === 'ar' ? 'التبديل إلى النسخة الإنجليزية' : 'Switch to Arabic version'
    );
    languageLink.addEventListener('click', (event) => {
      event.preventDefault();
      K.store.set('khidmati_language', language === 'ar' ? 'en' : 'ar');
      location.reload();
    });
  }

  // "mohammed.k@example.com" -> "Mohammed K"
  K.nameFromEmail = function (email) {
    const local = String(email).split('@')[0].replace(/[^a-zA-Z]+/g, ' ').trim();
    return local ? local.charAt(0).toUpperCase() + local.slice(1) : 'Guest';
  };

  /* ---------- Mobile menu ----------
     The menu itself is CSS-only (a hidden checkbox). JavaScript only makes
     it nicer: it closes after a tap on a link, on Escape, and when the
     window is resized to desktop width. */
  const menuToggle = document.getElementById('nav-toggle');
  if (menuToggle) {
    K.$$('.main-nav a').forEach((link) =>
      link.addEventListener('click', () => { menuToggle.checked = false; })
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') menuToggle.checked = false;
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) menuToggle.checked = false;
    });
  }

  /* ---------- Back-to-top button ---------- */
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.textContent = '↑';
  topButton.hidden = true;
  document.body.appendChild(topButton);

  window.addEventListener('scroll', () => {
    topButton.hidden = window.scrollY < 500;
  }, { passive: true });

  topButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
