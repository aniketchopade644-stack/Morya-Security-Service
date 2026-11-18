import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'Morya Security Services',
      appSubtitle: 'Digital Security & Bandobast Service Platform',
      parentOrg: 'Morya Security Services',
      nav: {
        home: 'Home',
        about: 'About',
        services: 'Services',
        howItWorks: 'How It Works',
        gallery: 'Gallery',
        serviceAreas: 'Service Areas',
        contact: 'Contact',
        login: 'Login',
        register: 'Register',
        dashboard: 'Dashboard',
        adminPanel: 'Admin Panel',
        adminLogin: 'Admin Login',
        logout: 'Logout',
        signOut: 'Sign Out'
      },
      hero: {
        badge: 'Official Security Platform',
        title: 'Morya Security Services',
        subtitle: 'Digital Security & Bandobast Service Platform',
        byOrg: 'Official security & bandobast platform by Morya Security Services',
        description: 'Submit verified security and bandobast service requests online. Seamlessly track your request review, itemized service estimate, secure payment, and final booking confirmation.',
        ctaRequest: 'Request Security Service',
        ctaServices: 'View Services',
        bannerNotice: 'Serving Ropale, Pandharpur, Solapur, and beyond'
      },
      services: {
        title: 'Our Security & Bandobast Services',
        subtitle: 'Disciplined, certified, and trained security personnel for all operational requirements',
        viewDetails: 'View Details',
        requestNow: 'Book Bandobast',
        activeTag: 'Available',
        personnelCount: 'Personnel Needed',
        pricingNote: 'Custom estimates provided after requirement assessment'
      },
      howItWorks: {
        title: 'How It Works',
        subtitle: 'A transparent 6-step online request and confirmation process',
        step1Title: 'Submit Request',
        step1Desc: 'Provide event details, crowd size, location, and personnel requirements.',
        step2Title: 'Request Review',
        step2Desc: 'Admin reviews feasibility, schedule, and security logistics.',
        step3Title: 'Service Estimate',
        step3Desc: 'Receive a transparent itemized estimate with full charge breakdown.',
        step4Title: 'Accept Estimate',
        step4Desc: 'Review and accept or decline the official service estimate.',
        step5Title: 'Online Payment',
        step5Desc: 'Pay securely using Razorpay gateway or verified payment methods.',
        step6Title: 'Booking Confirmed',
        step6Desc: 'Receive official booking confirmation and bandobast deployment pass.'
      },
      about: {
        title: 'About The Organization',
        subtitle: 'Factual operational profile of Morya Security Services',
        orgName: 'Morya Security Services',
        founderTitle: 'Founder',
        founderName: 'Prof. Ajay Kadam',
        founderPhone: '8766895605',
        inchargeTitle: 'In-charge',
        inchargeName: 'Onkar Vidhate',
        inchargePhone: '9511296374',
        addressTitle: 'Headquarters / Address',
        addressValue: 'Ropale, Tal. Pandharpur, Dist. Solapur, Maharashtra',
        missionText: 'Dedicated to upholding discipline, peace, and organized bandobast during religious Yatras, public elections, dignitary visits, and essential institutional functions.'
      },
      serviceAreas: {
        title: 'Operational Service Areas',
        subtitle: 'Headquartered in Solapur district with deployment capacity across Maharashtra',
        hq: 'Headquarters: Ropale, Tal. Pandharpur, Dist. Solapur',
        regions: ['Ropale', 'Pandharpur', 'Solapur District', 'Maharashtra State']
      },
      contact: {
        title: 'Contact Information',
        subtitle: 'Reach out directly to organization leadership for urgent security requirements',
        callFounder: 'Call Founder',
        callIncharge: 'Call In-charge',
        messageUs: 'Send an Inquiry',
        nameLabel: 'Full Name',
        phoneLabel: 'Phone Number',
        msgLabel: 'Message / Inquiries',
        sendBtn: 'Send Message'
      },
      dashboard: {
        userTitle: 'User Security Portal',
        adminTitle: 'Admin Command Center',
        welcome: 'Welcome back',
        totalRequests: 'Total Requests',
        pending: 'Pending Review',
        estimates: 'Estimates Received',
        paymentPending: 'Payment Pending',
        confirmed: 'Confirmed Bookings',
        completed: 'Completed Services',
        requestServiceBtn: 'Request Security Service',
        myRequests: 'My Requests',
        myEstimates: 'My Estimates',
        payments: 'Payments',
        notifications: 'Notifications',
        profile: 'Profile',
        recentRequests: 'Recent Service Requests',
        activityTimeline: 'Request Activity Timeline',
        noRequests: 'No security requests submitted yet.'
      },
      requestForm: {
        title: 'Security & Bandobast Service Request',
        subtitle: 'Complete all sections below to submit an official bandobast request',
        sec1: '1. User & Contact Information',
        sec2: '2. Event Information',
        sec3: '3. Security Requirements',
        fullName: 'Full Name',
        mobile: 'Mobile Number (10 digits)',
        email: 'Email Address',
        address: 'Your Address',
        serviceType: 'Service Type',
        eventName: 'Event / Occasion Name',
        eventDate: 'Event Date',
        startTime: 'Start Time',
        endTime: 'End Time',
        eventLocation: 'Event Location / Venue Address',
        crowdSize: 'Expected Crowd Size',
        personnelCount: 'Personnel Required (Min. 1)',
        vipSecurity: 'VIP / Dignitary Security Required?',
        crowdManagement: 'Crowd & Queue Management Required?',
        entryExitManagement: 'Entry / Exit Gate Screening Required?',
        additionalRequirements: 'Additional Requirements or Notes',
        submitBtn: 'Submit Security Request',
        submitting: 'Submitting Request...'
      },
      estimate: {
        title: 'Service Estimate',
        estimateId: 'Estimate ID',
        requestId: 'Request ID',
        chargesBreakdown: 'Charges Breakdown',
        securityCharges: 'Security Personnel Charges',
        durationCharges: 'Duration / Shift Charges',
        transportCharges: 'Transportation Charges',
        additionalCharges: 'Additional Logistical Charges',
        tax: 'Tax / GST',
        discount: 'Applicable Discount',
        finalTotal: 'Final Total Amount',
        validUntil: 'Valid Until',
        notes: 'Administrative Notes',
        acceptBtn: 'Accept Estimate',
        rejectBtn: 'Reject Estimate',
        acceptConfirm: 'Are you sure you want to accept this estimate and proceed to payment?',
        rejectConfirm: 'Are you sure you want to decline this estimate?',
        rejectionReasonPrompt: 'Reason for rejection (optional):'
      },
      payment: {
        summaryTitle: 'Payment Summary',
        summarySubtitle: 'Review your service details before proceeding to secure payment',
        totalPayable: 'Total Payable Amount',
        paySecurely: 'Pay Securely Powered by Razorpay',
        payDemo: 'Complete via Demo Payment Mode',
        note: 'Booking will be confirmed only after successful server-side payment verification.',
        successTitle: 'Payment Successful & Booking Confirmed',
        successMsg: 'Your security bandobast service has been officially booked and verified.',
        paymentId: 'Payment ID',
        bookingStatus: 'Booking Status',
        viewBooking: 'View Booking Details',
        goToDashboard: 'Return to Dashboard',
        failureTitle: 'Payment Could Not Be Completed',
        failureMsg: 'Your payment could not be processed. Your booking has NOT been confirmed.',
        tryAgain: 'Try Payment Again'
      },
      status: {
        PENDING: 'Pending Review',
        UNDER_REVIEW: 'Under Review',
        APPROVED: 'Approved',
        REJECTED: 'Rejected',
        QUOTATION_SENT: 'Estimate Sent',
        QUOTATION_ACCEPTED: 'Estimate Accepted',
        PAYMENT_PENDING: 'Payment Pending',
        PAID: 'Paid',
        CONFIRMED: 'Confirmed',
        COMPLETED: 'Completed',
        CANCELLED: 'Cancelled'
      }
    }
  },
  mr: {
    translation: {
      appName: 'मोरया सिक्युरिटी सर्व्हिसेस',
      appSubtitle: 'डिजिटल सुरक्षा व बंदोबस्त सेवा व्यासपीठ',
      parentOrg: 'मोरया सिक्युरिटी सर्व्हिसेस',
      nav: {
        home: 'मुख्यपृष्ठ',
        about: 'संस्थेविषयी',
        services: 'सेवा',
        howItWorks: 'कार्यपद्धती',
        gallery: 'छायाचित्रे',
        serviceAreas: 'कार्यक्षेत्र',
        contact: 'संपर्क',
        login: 'लॉगिन',
        register: 'नोंदणी',
        dashboard: 'डॅशबोर्ड',
        adminPanel: 'प्रशासक पॅनेल',
        adminLogin: 'प्रशासक लॉगिन',
        logout: 'लॉगआउट',
        signOut: 'बाहेर पडा'
      },
      hero: {
        badge: 'अधिकृत सुरक्षा सेवा व्यासपीठ',
        title: 'मोरया सिक्युरिटी सर्व्हिसेस',
        subtitle: 'डिजिटल सुरक्षा व बंदोबस्त सेवा व्यासपीठ',
        byOrg: 'मोरया सिक्युरिटी सर्व्हिसेस यांचे अधिकृत डिजिटल सेवा व्यासपीठ',
        description: 'धार्मिक यात्रा, निवडणुका, व्ही.आय.पी. सुरक्षा व अत्यावश्यक सेवांसाठी अधिकृत बंदोबस्त विनंती ऑनलाइन दाखल करा. विनंती पुनरावलोकन, अंदाजपत्रक, सुरक्षित देयक आणि बुकिंग पुष्टी ट्रॅक करा.',
        ctaRequest: 'सुरक्षा सेवेसाठी विनंती करा',
        ctaServices: 'सर्व सेवा पहा',
        bannerNotice: 'रोपळे, पंढरपूर, सोलापूर व इतर भागांत सेवा'
      },
      services: {
        title: 'आमच्या सुरक्षा व बंदोबस्त सेवा',
        subtitle: 'सर्व प्रकारच्या बंदोबस्त गरजांसाठी शिस्तबद्ध, सक्षम व प्रशिक्षित कमांडो मनुष्यबळ',
        viewDetails: 'सविस्तर माहिती',
        requestNow: 'बंदोबस्त बुक करा',
        activeTag: 'उपलब्ध',
        personnelCount: 'आवश्यक सुरक्षा जवान',
        pricingNote: 'गरजेनुसार अचूक अंदाजपत्रक दिले जाते'
      },
      howItWorks: {
        title: 'कार्यपद्धती',
        subtitle: 'पारदर्शक आणि सोपी ६ टप्प्यांची ऑनलाइन प्रक्रिया',
        step1Title: 'विनंती दाखल करा',
        step1Desc: 'कार्यक्रमाची माहिती, तारीख, गर्दीचा अंदाज आणि सुरक्षा जवानांची संख्या भरा.',
        step2Title: 'विनंती पुनरावलोकन',
        step2Desc: 'प्रशासक कार्यक्रमाचे ठिकाण, नियोजन व सुरक्षा व्यवस्था तपासून पाहतात.',
        step3Title: 'सेवा अंदाजपत्रक',
        step3Desc: 'सर्व शुल्कांचा सविस्तर तपशील असलेले अधिकृत अंदाजपत्रक प्राप्त होते.',
        step4Title: 'अंदाजपत्रक स्वीकारा',
        step4Desc: 'अंदाजपत्रकाचा आढावा घेऊन ते स्वीकारा अथवा नाकारा.',
        step5Title: 'सुरक्षित ऑनलाइन देयक',
        step5Desc: 'सुरक्षित ऑनलाइन माध्यमातून देयक भरा.',
        step6Title: 'बुकिंग पुष्टी',
        step6Desc: 'देयक पडताळणीनंतर अधिकृत बुकिंग पुष्टी पत्र प्राप्त करा.'
      },
      about: {
        title: 'संस्थेविषयी सविस्तर माहिती',
        subtitle: 'मोरया सिक्युरिटी सर्व्हिसेस यांची अधिकृत माहिती',
        orgName: 'मोरया सिक्युरिटी सर्व्हिसेस',
        founderTitle: 'संस्थापक',
        founderName: 'प्रा. अजय कदम',
        founderPhone: '8766895605',
        inchargeTitle: 'प्रमुख',
        inchargeName: 'ओंकार विधाते',
        inchargePhone: '9511296374',
        addressTitle: 'मुख्यालय / पत्ता',
        addressValue: 'रोपळे, ता. पंढरपूर, जि. सोलापूर, महाराष्ट्र',
        missionText: 'धार्मिक यात्रा, वारी, सार्वजनिक कार्यक्रम व अत्यावश्यक सेवांमध्ये शिस्त, शांतता आणि निष्कलंक सुरक्षा बंदोबस्त राखण्यासाठी समर्पित संस्था.'
      },
      serviceAreas: {
        title: 'कार्यक्षेत्र',
        subtitle: 'सोलापूर जिल्हा मुख्यालय आणि संपूर्ण महाराष्ट्र राज्यभर बंदोबस्त क्षमता',
        hq: 'मुख्यालय: रोपळे, ता. पंढरपूर, जि. सोलापूर',
        regions: ['रोपळे', 'पंढरपूर', 'सोलापूर जिल्हा', 'महाराष्ट्र राज्य']
      },
      contact: {
        title: 'थेट संपर्क',
        subtitle: 'सुरक्षा व बंदोबस्त नियोजनासाठी संस्था प्रमुखांशी थेट संपर्क साधा',
        callFounder: 'संस्थापकांना कॉल करा',
        callIncharge: 'प्रमुखांना कॉल करा',
        messageUs: 'चौकशी संदेश पाठवा',
        nameLabel: 'पूर्ण नाव',
        phoneLabel: 'मोबाईल क्रमांक',
        msgLabel: 'आपला संदेश / चौकशी',
        sendBtn: 'संदेश पाठवा'
      },
      dashboard: {
        userTitle: 'वापरकर्ता सुरक्षा पोर्टल',
        adminTitle: 'प्रशासकीय नियंत्रण कक्ष',
        welcome: 'स्वागत आहे',
        totalRequests: 'एकूण विनंत्या',
        pending: 'प्रलंबित पुनरावलोकन',
        estimates: 'प्राप्त अंदाजपत्रके',
        paymentPending: 'देयक प्रलंबित',
        confirmed: 'निश्चित बुकिंग्ज',
        completed: 'पूर्ण झालेल्या सेवा',
        requestServiceBtn: 'नवीन बंदोबस्त विनंती करा',
        myRequests: 'माझ्या विनंत्या',
        myEstimates: 'माझी अंदाजपत्रके',
        payments: 'देयके',
        notifications: 'सूचना',
        profile: 'माझे प्रोफाइल',
        recentRequests: 'अलिकडील विनंत्या',
        activityTimeline: 'विनंती कृती कालमर्यादा',
        noRequests: 'अद्याप कोणतीही विनंती दाखल केली नाही.'
      },
      requestForm: {
        title: 'सुरक्षा व बंदोबस्त सेवा विनंती अर्ज',
        subtitle: 'अधिकृत बंदोबस्तासाठी खालील सर्व माहिती अचूक भरा',
        sec1: '१. अर्जदाराची माहिती',
        sec2: '२. कार्यक्रमाची माहिती',
        sec3: '३. सुरक्षा आवश्यकता',
        fullName: 'पूर्ण नाव',
        mobile: 'मोबाईल क्रमांक (१० अंकी)',
        email: 'ईमेल पत्ता',
        address: 'पत्ता',
        serviceType: 'सेवेचा प्रकार',
        eventName: 'कार्यक्रमाचे / प्रसंगाचे नाव',
        eventDate: 'कार्यक्रमाची तारीख',
        startTime: 'सुरुवातीची वेळ',
        endTime: 'समाप्तीची वेळ',
        eventLocation: 'कार्यक्रमाचे ठिकाण / स्थळ',
        crowdSize: 'अंदाजित गर्दी',
        personnelCount: 'आवश्यक सुरक्षा जवान (किमान १)',
        vipSecurity: 'व्ही.आय.पी. सुरक्षा आवश्यक आहे का?',
        crowdManagement: 'गर्दी व रांग व्यवस्थापन आवश्यक आहे का?',
        entryExitManagement: 'प्रवेश व निकास तपासणी आवश्यक आहे का?',
        additionalRequirements: 'अतिरिक्त आवश्यकता किंवा सूचना',
        submitBtn: 'सुरक्षा विनंती सादर करा',
        submitting: 'विनंती सादर होत आहे...'
      },
      estimate: {
        title: 'सेवा अंदाजपत्रक',
        estimateId: 'अंदाजपत्रक क्र.',
        requestId: 'विनंती क्र.',
        chargesBreakdown: 'शुल्क तपशील',
        securityCharges: 'सुरक्षा जवान शुल्क',
        durationCharges: 'कालावधी / शिफ्ट शुल्क',
        transportCharges: 'वाहतूक व प्रवास खर्च',
        additionalCharges: 'अतिरिक्त व्यवस्थापन शुल्क',
        tax: 'कर / जीएसटी',
        discount: 'सवलत',
        finalTotal: 'एकूण अंतिम देय रक्कम',
        validUntil: 'अंतिम मुदत',
        notes: 'प्रशासकीय टीप',
        acceptBtn: 'अंदाजपत्रक स्वीकारा',
        rejectBtn: 'अंदाजपत्रक नाकारा',
        acceptConfirm: 'तुम्ही हे अंदाजपत्रक स्वीकारून देयक भरण्यासाठी पुढे जाऊ इच्छिता का?',
        rejectConfirm: 'तुम्हाला हे अंदाजपत्रक नाकारायचे आहे का?',
        rejectionReasonPrompt: 'नाकारण्याचे कारण (ऐच्छिक):'
      },
      payment: {
        summaryTitle: 'देयक सारांश',
        summarySubtitle: 'सुरक्षित देयक भरण्यापूर्वी सेवेचा व शुल्काचा तपशील तपासा',
        totalPayable: 'एकूण देय रक्कम',
        paySecurely: 'सुरक्षित ऑनलाइन देयक भरा',
        payDemo: 'डेमो देयक पर्याय वापरा',
        note: 'सर्व्हर पडताळणीनंतरच बुकिंग अधिकृतपणे निश्चित केले जाईल.',
        successTitle: 'देयक यशस्वी आणि बुकिंग निश्चित!',
        successMsg: 'आपला बंदोबस्त अधिकृतपणे नोंदवला गेला असून निश्चित झाला आहे.',
        paymentId: 'देयक क्रमांक',
        bookingStatus: 'बुकिंग स्थिती',
        viewBooking: 'बुकिंग तपशील पहा',
        goToDashboard: 'डॅशबोर्डवर परत जा',
        failureTitle: 'देयक प्रक्रिया पूर्ण होऊ शकली नाही',
        failureMsg: 'आपले देयक अयशस्वी झाले. आपले बुकिंग निश्चित झालेले नाही.',
        tryAgain: 'पुन्हा प्रयत्न करा'
      },
      status: {
        PENDING: 'प्रलंबित पुनरावलोकन',
        UNDER_REVIEW: 'पुनरावलोकनाधीन',
        APPROVED: 'मंजूर',
        REJECTED: 'नाकारली',
        QUOTATION_SENT: 'अंदाजपत्रक पाठवले',
        QUOTATION_ACCEPTED: 'अंदाजपत्रक स्वीकारले',
        PAYMENT_PENDING: 'देयक प्रलंबित',
        PAID: 'देयक प्राप्त',
        CONFIRMED: 'बुकिंग निश्चित',
        COMPLETED: 'सेवा पूर्ण',
        CANCELLED: 'रद्द केली'
      }
    }
  }
};

// Shared interface text used outside the main page dictionaries. Keeping these
// values here prevents an English label appearing on a Marathi screen.
Object.assign(resources.en.translation, {
  common: {
    loading: 'Loading...', unavailable: 'Not available', serviceNotFound: 'Service Not Found',
    returnToServices: 'Return to Services', backToServices: 'Back to All Services',
    serviceScope: 'Service Scope & Operational Details', operationalProtocol: 'Operational Protocol',
    protocolOne: 'Submit your service request online with event dates and personnel requirements.',
    protocolTwo: 'Our team assesses feasibility and prepares a transparent service estimate.',
    protocolThree: 'Once accepted and payment is verified, the official bandobast order is confirmed.',
    directInquiry: 'Direct Inquiry: {{phone}} (Prof. Ajay Kadam)', verifiedServices: 'Verified Security Services',
    loadingServices: 'Loading security services...', admin: 'Admin', adminDashboard: 'Admin Dashboard',
    adminCommandCenter: 'Admin Command Center', publicSite: 'Public Site', signOut: 'Sign Out',
    help: 'Help', founder: 'Founder', incharge: 'In-charge', users: 'Users', reports: 'Reports',
    organizationalProfile: 'Organizational Profile', officialEntity: 'Official Registered Entity',
    securityBandobast: 'Security & Bandobast', operationalScope: 'Operational Scope & Purpose',
    yatraSupport: 'Yatra & Pilgrimage Bandobast', electionSecurity: 'Election Campaign & Rally Security',
    vipSecurity: 'VIP & Dignitary Movement Bandobast', essentialProtection: 'Essential Services & Infrastructure Protection',
    organization: 'Organization', verifiedContact: 'Verified Direct Contact',
    allRequests: 'All Requests'
  }
});

Object.assign(resources.mr.translation, {
  common: {
    loading: 'लोड होत आहे...', unavailable: 'उपलब्ध नाही', serviceNotFound: 'सेवा सापडली नाही',
    returnToServices: 'सेवांकडे परत जा', backToServices: 'सर्व सेवांकडे परत जा',
    serviceScope: 'सेवेचे स्वरूप व तपशील', operationalProtocol: 'कार्यपद्धती',
    protocolOne: 'कार्यक्रमाची तारीख आणि आवश्यक जवानांची माहिती देऊन ऑनलाइन सेवा विनंती सादर करा.',
    protocolTwo: 'आमची टीम व्यवहार्यता तपासून पारदर्शक सेवा अंदाजपत्रक तयार करते.',
    protocolThree: 'अंदाजपत्रक स्वीकारल्यानंतर व देयकाची पडताळणी झाल्यावर अधिकृत बंदोबस्त आदेश निश्चित होतो.',
    directInquiry: 'थेट चौकशी: {{phone}} (प्रा. अजय कदम)', verifiedServices: 'अधिकृत सुरक्षा सेवा',
    loadingServices: 'सुरक्षा सेवा लोड होत आहेत...', admin: 'प्रशासक', adminDashboard: 'प्रशासक डॅशबोर्ड',
    adminCommandCenter: 'प्रशासकीय नियंत्रण कक्ष', publicSite: 'सार्वजनिक संकेतस्थळ', signOut: 'बाहेर पडा',
    help: 'मदत', founder: 'संस्थापक', incharge: 'प्रमुख', users: 'वापरकर्ते', reports: 'अहवाल',
    organizationalProfile: 'संस्थेचा परिचय', officialEntity: 'अधिकृत नोंदणीकृत संस्था',
    securityBandobast: 'सुरक्षा व बंदोबस्त', operationalScope: 'कार्यक्षेत्र व उद्दिष्ट',
    yatraSupport: 'वारी व यात्रा बंदोबस्त', electionSecurity: 'निवडणूक प्रचार व सभा सुरक्षा',
    vipSecurity: 'व्ही.आय.पी. व मान्यवर बंदोबस्त', essentialProtection: 'अत्यावश्यक सेवा व पायाभूत सुविधा संरक्षण',
    organization: 'संस्था', verifiedContact: 'अधिकृत थेट संपर्क',
    allRequests: 'सर्व विनंत्या'
  }
});

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('morya_language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
