import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

// Comprehensive dictionary for all user, admin, and public portal elements
const marathiText = {
  // Brand & General
  'Morya Security Services': 'मोर्या सिक्युरिटी सर्व्हिसेस',
  'Morya Commando Force – Maharashtra Rajya': 'मोर्या सिक्युरिटी सर्व्हिसेस',
  'Morya Commando Force – Maharashtra State': 'मोर्या सिक्युरिटी सर्व्हिसेस',
  'Morya Commando Force': 'मोर्या सिक्युरिटी सर्व्हिसेस',
  'MORYA COMMANDO FORCE': 'मोर्या सिक्युरिटी सर्व्हिसेस',
  'MORYA SECURITY SERVICES': 'मोर्या सिक्युरिटी सर्व्हिसेस',
  'Digital Security & Bandobast Service Platform': 'डिजिटल सुरक्षा व बंदोबस्त सेवा व्यासपीठ',
  'Digital Security & Bandobast Platform': 'डिजिटल सुरक्षा व बंदोबस्त सेवा व्यासपीठ',
  'Official Security & Bandobast Organization': 'अधिकृत सुरक्षा व बंदोबस्त संघटना',
  'Official Contact Center': 'अधिकृत संपर्क केंद्र',

  // 404 & Errors
  '404 - Page Not Found': '४०४ - पृष्ठ सापडले नाही',
  'The requested page does not exist on this platform.': 'या व्यासपीठावर मागितलेले पृष्ठ उपलब्ध नाही.',
  'Return to Home': 'मुख्यपृष्ठावर परत जा',
  '403 - Access Denied': '४०३ - प्रवेश नाकारला',
  'Verifying authorization...': 'अधिकृतता पडताळली जात आहे...',

  // Navigation & Layout
  'Home': 'मुख्यपृष्ठ',
  'About': 'संस्थेविषयी',
  'Services': 'सेवा',
  'How It Works': 'कार्यपद्धती',
  'Gallery': 'छायाचित्रे',
  'Service Areas': 'कार्यक्षेत्र',
  'Contact': 'संपर्क',
  'Login': 'लॉगिन',
  'Register': 'नोंदणी',
  'Dashboard': 'डॅशबोर्ड',
  'Admin': 'प्रशासक',
  // Admin & Dashboard Navigation & Headings
  'Admin Dashboard': 'प्रशासक डॅशबोर्ड',
  'Admin Panel': 'प्रशासक पॅनेल',
  'Admin Login': 'प्रशासक लॉगिन',
  'User Portal Login': 'वापरकर्ता लॉगिन',
  'Public Site': 'सार्वजनिक संकेतस्थळ',
  'Sign Out': 'बाहेर पडा',
  'Logout': 'लॉगआउट',
  'Language:': 'भाषा:',
  'Help:': 'मदत:',
  'Founder': 'संस्थापक',
  'In-charge': 'प्रमुख',
  'Users': 'वापरकर्ते',
  'Reports': 'अहवाल',
  'All Requests': 'सर्व विनंत्या',
  'Manage Requests': 'सर्व विनंत्या व्यवस्थापित करा',
  'Manage All Requests': 'सर्व विनंत्या व्यवस्थापित करा',
  'Recent Requests': 'अलिकडील विनंत्या',
  'Total Requests': 'एकूण विनंत्या',
  'Pending': 'प्रलंबित',
  'Approved': 'मंजूर',
  'Payment Pending': 'पेमेंट प्रलंबित',
  'Confirmed': 'निश्चित',
  'Completed': 'पूर्ण',
  'Revenue': 'एकूण महसूल',
  'Applicant': 'अर्जदार',
  'Service & Event': 'सेवा आणि कार्यक्रम',
  'Date & Venue': 'तारीख आणि स्थळ',
  'Review': 'तपासा / पुनरावलोकन',
  'Status': 'स्थिती',
  'Action': 'कारवाई',
  'View All': 'सर्व पहा',
  'Loading dashboard...': 'डॅशबोर्ड लोड होत आहे...',

  // User Dashboard Nav & Headings
  'Welcome back': 'आपले स्वागत आहे',
  'My Requests': 'माझ्या विनंत्या',
  'My Estimates': 'माझे अंदाजपत्रक',
  'Service Estimates': 'सेवा अंदाजपत्रके',
  'Payments': 'पेमेंट',
  'Notifications': 'सूचना',
  'Profile': 'प्रोफाइल',
  'Edit Profile': 'प्रोफाइल संपादित करा',
  'Full History': 'संपूर्ण इतिहास',
  'Request Security Service': 'सुरक्षा सेवेसाठी विनंती करा',
  'Book Bandobast': 'बंदोबस्त बुक करा',

  // Payment Hub & Pages
  'Payments & Billing Hub': 'पेमेंट आणि व्यवहार केंद्र',
  'Secure online payments, itemized service invoices, and verified Razorpay receipts': 'सुरक्षित ऑनलाइन देयके, सेवा पावत्या आणि सत्यापित रेझरपे पावत्या',
  'Total Amount Paid': 'एकूण भरलेली रक्कम',
  'All completed security bookings': 'सर्व पूर्ण झालेले सुरक्षा बुकिंग्ज',
  'Pending Payments': 'प्रलंबित पेमेंट',
  'Accepted estimates awaiting checkout': 'स्वीकृत अंदाजपत्रके ज्यांचे पेमेंट बाकी आहे',
  'Confirmed Bookings': 'निश्चित बुकिंग्ज',
  'Payment verified and ready for deployment': 'पेमेंट पडताळणी पूर्ण आणि जवान वाटप निश्चित',
  'Action Required: Pending Payment for Service Confirmation': 'कारवाई आवश्यक: सेवा पुष्टीकरणासाठी पेमेंट प्रलंबित आहे',
  'Recent Payment Transactions': 'अलीकडील पेमेंट व्यवहार',
  'Official records of Razorpay payments and verified bookings': 'रेझरपे देयके आणि पडताळणी केलेल्या बुकिंग्जच्या अधिकृत नोंदी',
  'View All Transactions': 'सर्व व्यवहार पहा',
  'No Transactions Yet': 'अद्याप कोणतेही व्यवहार नाहीत',
  'No Transactions Found': 'कोणताही व्यवहार सापडला नाही',
  'Payment Transaction History': 'पेमेंट व्यवहार इतिहास',
  'Complete audited ledger of Razorpay transactions, itemized receipts, and booking payments': 'रेझरपे व्यवहार, तपशीलवार पावत्या आणि बुकिंग देयकांचा संपूर्ण हिशोब',
  'Search by Payment ID or Razorpay Ref...': 'पेमेंट आयडी किंवा रेझरपे संदर्भाने शोधा...',
  'All Statuses': 'सर्व स्थिती',
  'Payment Summary': 'पेमेंट सारांश',
  'Secure Checkout • Razorpay Gateway': 'सुरक्षित देयक • रेझरपे गेटवे',
  'Secure Checkout': 'सुरक्षित देयक',
  'Itemized Estimate Breakdown': 'अंदाजपत्रकाचा सविस्तर तपशील',
  'Final Total (From Accepted Estimate)': 'अंतिम एकूण रक्कम (स्वीकृत अंदाजपत्रकानुसार)',
  'Select Payment Method (Razorpay)': 'पेमेंट पद्धत निवडा (रेझरपे)',
  'Choose payment method': 'पेमेंट पद्धत निवडा',
  'UPI Instant': 'युपीआय (UPI) त्वरित देयक',
  'Credit / Debit Card': 'क्रेडिट / डेबिट कार्ड',
  'Simulated Test Checkout (Local Demo Mode)': 'चाचणी देयक पद्धत (डेमो मोड)',
  'Initiating Razorpay Checkout...': 'रेझरपे चेकआउट सुरू होत आहे...',
  'Initiating Secure Gateway...': 'सुरक्षित पेमेंट सुरू होत आहे...',
  '256-Bit SSL Encrypted Checkout via Razorpay.': 'रेझरपे द्वारे २५६-बिट एसएसएल एनक्रिप्टेड सुरक्षित देयक.',
  'Only backend-verified transactions confirm security bookings. Arbitrary amounts are not accepted.': 'फक्त सर्व्हर-पडताळणी झालेले व्यवहार बुकिंग निश्चित करतात. अनधिकृत रक्कम स्वीकारली जात नाही.',
  'Payment Not Currently Available': 'पेमेंट सध्या उपलब्ध नाही',
  'Click here to review and ACCEPT the Service Estimate first →': 'सेवा अंदाजपत्रक तपासण्यासाठी व स्वीकारण्यासाठी येथे क्लिक करा →',
  'Payment Successful': 'पेमेंट यशस्वी झाले',
  'Backend Verified & Secured': 'सर्व्हर पडताळणीकृत आणि सुरक्षित',
  'View Booking': 'बुकिंग पहा',
  'View Receipt': 'पावती पहा',
  'Go to Dashboard': 'डॅशबोर्डवर जा',
  'Payment Failed': 'पेमेंट अयशस्वी झाले',
  'Transaction Incomplete': 'व्यवहार अपूर्ण',
  'Payment was not completed.': 'पेमेंट पूर्ण झाले नाही.',
  'Notice: Booking has NOT been confirmed': 'सूचना: बुकिंग निश्चित झालेले नाही',
  'Retry Payment': 'पुन्हा पेमेंट करा',
  'Back to Request Details': 'विनंती तपशीलाकडे परत जा',
  'Back to Request': 'विनंतीकडे परत जा',
  'Payment Receipt & Tax Invoice': 'पेमेंट पावती व कर बीजक',
  'Official Computer-Generated Tax Receipt.': 'अधिकृत संगणक-निर्मित कर पावती.',
  'Authorized Signatory': 'अधिकृत स्वाक्षरीकर्ता',
  'Print / Save PDF': 'प्रिंट करा / पीडीएफ सेव्ह करा',
  'Billed To (Applicant)': 'अर्जदाराचे नाव (बिलिंग)',
  'Booking & Event Details': 'बुकिंग व कार्यक्रम तपशील',
  'Itemized Service Charges': 'तपशीलवार सेवा शुल्क',
  'Security Personnel Charges': 'सुरक्षा जवान शुल्क',
  'Security Personnel Charges:': 'सुरक्षा जवान शुल्क:',
  'Duration & Shift Charges': 'कालावधी व शिफ्ट शुल्क',
  'Duration & Shift Charges:': 'कालावधी व शिफ्ट शुल्क:',
  'Transportation & Fleet Logistics': 'वाहतूक व वाहन व्यवस्था',
  'Transportation:': 'वाहतूक:',
  'Logistics & Additional Equipment Charges': 'साहित्य व अतिरिक्त व्यवस्था शुल्क',
  'Logistics / Additional:': 'व्यवस्थापन / अतिरिक्त:',
  'Tax / GST (18%)': 'कर / जीएसटी (१८%)',
  'Tax / GST:': 'कर / जीएसटी:',
  'Special Discount / Concession': 'विशेष सवलत',
  'Discount:': 'सवलत:',
  'Total Amount Paid': 'एकूण भरलेली रक्कम',
  'Total Payable': 'एकूण देय रक्कम',
  'All applicable taxes included': 'लागू असलेले सर्व कर समाविष्ट आहेत',
  'Secure payment powered by Razorpay.': 'रेझरपे द्वारे सुरक्षित देयक.',

  // Statuses
  'PENDING': 'प्रलंबित',
  'UNDER_REVIEW': 'पुनरावलोकनाधीन',
  'APPROVED': 'मंजूर',
  'REJECTED': 'नाकारले',
  'QUOTATION_SENT': 'अंदाजपत्रक पाठवले',
  'QUOTATION_ACCEPTED': 'अंदाजपत्रक स्वीकारले',
  'PAYMENT_PENDING': 'देयक प्रलंबित',
  'PAID': 'देयक प्राप्त',
  'FAILED': 'अयशस्वी',
  'CONFIRMED': 'निश्चित',
  'COMPLETED': 'पूर्ण',
  'CANCELLED': 'रद्द',
  'REFUNDED': 'परतावा केला',
  'PROCESSING': 'प्रक्रिया सुरू',
  'Booking Confirmed': 'बुकिंग निश्चित',

  // Form Fields & Labels
  'Email or Mobile Number': 'ईमेल किंवा मोबाईल क्रमांक',
  'Password': 'पासवर्ड',
  'Forgot Password?': 'पासवर्ड विसरलात?',
  'Forgot / Reset Password': 'पासवर्ड रीसेट करा',
  'Registered Mobile Number or Email': 'नोंदणीकृत मोबाईल किंवा ईमेल',
  'New Password (min 6 characters)': 'नवीन पासवर्ड (किमान ६ अक्षरे)',
  'Confirm New Password': 'नवीन पासवर्डची पुष्टी करा',
  'Update Password': 'पासवर्ड अपडेट करा',
  'Cancel': 'रद्द करा',
  "Don't have an account?": 'खाते नाही?',
  'Register Here': 'येथे नोंदणी करा',
  'Full Name': 'पूर्ण नाव',
  'Mobile': 'मोबाईल',
  'Email': 'ईमेल',
  'Address': 'पत्ता',
  'Event Name': 'कार्यक्रमाचे नाव',
  'Event Date': 'कार्यक्रमाची तारीख',
  'Event Location': 'कार्यक्रमाचे ठिकाण',
  'Security Guards': 'सुरक्षा रक्षक',
  'Crowd Size': 'गर्दीचा अंदाज',
  'Service': 'सेवा',
  'Request ID': 'विनंती क्रमांक',
  'Payment ID': 'देयक क्रमांक',
  'Amount': 'रक्कम',
  'Date & Time': 'तारीख व वेळ',
  'Actions': 'कृती',
  'Action': 'कृती',
  'Details': 'तपशील',
  'Receipt': 'पावती',
  'Request': 'विनंती',

  // Admin Ledger & Management
  'Admin Payments Management': 'प्रशासक देयक व्यवस्थापन',
  'Total Revenue': 'एकूण महसूल',
  'Search Payment/Request/User...': 'पेमेंट/विनंती/वापरकर्ता शोधा...',
  'Apply Filter': 'फिल्टर लागू करा',
  'Reset': 'रीसेट करा',
  'Razorpay Payment ID': 'रेझरपे पेमेंट आयडी',
  'Transaction Details': 'व्यवहार तपशील',
  'Mark as REFUNDED': 'परतावा (REFUNDED) नोंदवा',
  'Close': 'बंद करा',
  'Print / View Tax Invoice': 'कर पावती पहा / प्रिंट करा',
  'Total Requests': 'एकूण विनंत्या',
  'Users': 'वापरकर्ते',
  'Reports': 'अहवाल',
  'Loading...': 'लोड होत आहे...'
};

const marathiAttributes = {
  'Your Full Name': 'आपले पूर्ण नाव',
  '10-digit mobile number': '१० अंकी मोबाईल क्रमांक',
  'Describe your security requirements...': 'आपल्या सुरक्षा आवश्यकता सांगा...',
  'e.g. 9876543210 or user@example.com': 'उदा. ९८७६५४३२१० किंवा user@example.com',
  'e.g. Ramesh Patil': 'उदा. रमेश पाटील',
  'e.g. Pandharpur, Solapur': 'उदा. पंढरपूर, सोलापूर',
  'Enter admin email or mobile': 'प्रशासक ईमेल किंवा मोबाईल क्रमांक टाका',
  'Search Payment/Request/User...': 'पेमेंट/विनंती/वापरकर्ता शोधा...',
  'Search by Payment ID or Razorpay Ref...': 'पेमेंट आयडी किंवा रेझरपे संदर्भाने शोधा...'
};

const sourceText = new WeakMap();
const sourceAttribute = new WeakMap();

const translateNode = (node, language) => {
  if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue.trim()) return;
  const source = sourceText.get(node) ?? node.nodeValue;
  sourceText.set(node, source);

  if (language === 'mr') {
    const trimmed = source.trim();
    
    // Direct exact dictionary match
    if (marathiText[trimmed]) {
      const nextValue = source.replace(trimmed, marathiText[trimmed]);
      if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
      return;
    }

    // Dynamic phrase patterns
    let current = source;

    // Pattern: "Pay ₹15,000 Securely" or "Pay ₹X using UPI"
    if (/Pay\s+₹([\d,]+)\s+Securely/i.test(current)) {
      current = current.replace(/Pay\s+₹([\d,]+)\s+Securely/i, '₹$1 चे सुरक्षित पेमेंट करा');
    }
    if (/Pay\s+₹([\d,]+)\s+using/i.test(current)) {
      current = current.replace(/Pay\s+₹([\d,]+)\s+using\s+(\w+)/i, '$2 द्वारे ₹$1 चे पेमेंट करा');
    }

    // Pattern: "Receipt No: MCF-PAY-1001"
    if (/Receipt No:\s*/i.test(current)) {
      current = current.replace(/Receipt No:\s*/i, 'पावती क्र: ');
    }

    // Pattern: "Ref: pay_..."
    if (/Ref:\s*/i.test(current)) {
      current = current.replace(/Ref:\s*/i, 'संदर्भ: ');
    }

    // Pattern: "Manage Requests (X Pending)"
    if (/Manage Requests\s*\((.*)\)/i.test(current)) {
      current = current.replace(/Manage Requests\s*\((.*)\)/i, 'विनंत्या व्यवस्थापित करा ($1)');
    }

    // Pattern: "Showing X transactions"
    if (/Showing\s+(\d+)\s+transactions/i.test(current)) {
      current = current.replace(/Showing\s+(\d+)\s+transactions/i, '$1 व्यवहार दाखवत आहे');
    }

    // Pattern: Substring "Morya Commando Force – Maharashtra Rajya" or "Maharashtra Rajya"
    if (/Morya Commando Force – Maharashtra Rajya/i.test(current)) {
      current = current.replace(/Morya Commando Force – Maharashtra Rajya/gi, 'मोर्या सिक्युरिटी सर्व्हिसेस');
    }
    if (/Maharashtra Rajya/i.test(current)) {
      current = current.replace(/Maharashtra Rajya/gi, '');
    }

    if (node.nodeValue !== current) {
      node.nodeValue = current;
    }
  } else {
    // English language restoration
    if (node.nodeValue !== source) {
      node.nodeValue = source;
    }
  }
};

const translateTree = (root, language) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) translateNode(node, language);

  root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((element) => {
    const source = sourceAttribute.get(element) ?? element.placeholder;
    sourceAttribute.set(element, source);
    const nextValue = language === 'mr' ? (marathiAttributes[source] || source) : source;
    if (element.placeholder !== nextValue) element.placeholder = nextValue;
  });
};

const LanguageContentSync = () => {
  const { i18n } = useTranslation();
  const location = useLocation();
  const language = i18n.resolvedLanguage || i18n.language || 'en';
  const observerRef = useRef(null);

  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return undefined;
    document.documentElement.lang = language === 'mr' ? 'mr' : 'en';
    
    // Immediate pass
    translateTree(root, language);

    // Delayed passes for asynchronous API responses (requests, metrics, etc.)
    const timer1 = setTimeout(() => translateTree(root, language), 300);
    const timer2 = setTimeout(() => translateTree(root, language), 800);

    observerRef.current?.disconnect();
    observerRef.current = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'characterData') translateNode(record.target, language);
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) translateNode(node, language);
          if (node.nodeType === Node.ELEMENT_NODE) translateTree(node, language);
        });
      });
    });
    observerRef.current.observe(root, { childList: true, subtree: true, characterData: true });
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      observerRef.current?.disconnect();
    };
  }, [language, location.pathname, location.search]);

  return null;
};

export default LanguageContentSync;
