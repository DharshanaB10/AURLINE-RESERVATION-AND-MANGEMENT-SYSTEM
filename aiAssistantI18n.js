// ============================================================================
// aiAssistantI18n.js
// Small, self-contained translation dictionary for the AI Travel Assistant's
// fixed UI copy and canned responses (English / Hindi / Tamil). Dynamic bits
// (flight numbers, prices, names, live data pulled from the API) stay as-is
// in every language, since those aren't translatable strings.
// ============================================================================

export const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
];

const STRINGS = {
  en: {
    panelTitle: "AI Travel Assistant",
    inputPlaceholder: "Ask about flights, prices, tips…",
    welcome:
      "Hi! I'm your AI travel assistant ✈️ I can search flights, check fares, track boarding gates and countdowns, guide you around the airport, manage your bookings (view, cancel, reschedule), check refunds, recommend flights for your budget, convert currency, and tell you the local time at your destination. I can also take you straight to any page — just say \"open my bookings\" or \"site tour\" to see everywhere I can go. You can type or tap the mic to speak.",
    outOfScope:
      "No answer found. I'm the SkyBook travel assistant, so I can only help with airline-reservation questions — things like flight search, bookings, seats, tickets, payments, refunds, baggage, check-in, boarding, or loyalty points. Try asking me one of those.",
    quickPrompts: [
      "Find flights from Delhi to Goa",
      "What's the cheapest flight from Delhi to Mumbai?",
      "What gate is AI202?",
      "View my bookings",
      "Recommend flights under ₹5000",
      "Local time in Dubai",
      "Convert 5000 INR to USD",
      "How do I cancel a booking?",
      "Site tour — show me around",
    ],
    greeting: 'Hello! Ask me to find a route, e.g. "flights from Mumbai to Delhi", or ask about baggage, check-in, boarding, refunds, or booking tips.',
    thanks: "Happy to help! Safe travels ✈️ Anything else about your booking?",
    baggage:
      "Standard baggage allowance is typically 1 cabin bag (up to 7kg) plus 1 checked bag (up to 15–23kg depending on fare class). Business and First Class fares usually include a higher checked-baggage allowance. Exact limits can vary by airline, so double-check on the Flight Details page for your specific flight before you fly.",
    checkIn:
      "Online check-in usually opens 24–48 hours before departure. Once checked in, you can view or download your boarding pass from My Bookings → Ticket View. Arrive at the airport with enough buffer for security and gate boarding, especially for international flights.",
    cancellationPolicy:
      "Cancellation terms depend on your fare type — refundable fares can usually be cancelled for a partial refund minus a fee, while non-refundable fares may only return taxes. You can see the full breakdown on the Cancellation Policy page.",
    seatSelection:
      "You can pick your seat from the interactive seat map on the Flight Details page when booking. Premium seats (extra legroom, front-of-cabin, window/aisle) are marked separately and may carry an extra fee — the seat map shows availability in real time.",
    payment:
      "Payments are processed securely at checkout — we don't store your full card number. You'll get a receipt/invoice on the booking confirmation and in My Bookings once payment succeeds. If a payment fails, no seat is held and you can safely retry.",
    reviews: "You can read what other travelers said, or leave your own rating, on the Reviews page after a completed trip.",
    tips: [
      "Set a Saved Flight so you can track a route without re-searching.",
      "Enable Two-Factor Authentication in your profile for extra account security.",
      "Check the seat map early — window and aisle seats near the front tend to go first.",
      "Loyalty points stack automatically with every booking — check your tier progress on your Profile page.",
      "Turn on a Price Alert for a route and I'll (well, the site will) notify you when fares drop.",
      "Review the Cancellation Policy page before booking a non-refundable fare.",
    ],
    bestTimeToBook:
      "Based on general airfare trends, prices are typically lowest 3–6 weeks before domestic departure, and 2–4 months before international departure. Prices tend to climb sharply in the final 7 days. This is a general rule of thumb, not a live prediction for a specific flight.",
    loyaltyLoggedOut: "Log in and I can show tips tailored to your loyalty tier and trip history.",
    logInFirst: "Log in first, then ask me again.",
    serviceDown: "I couldn't reach that service right now — please try the relevant page directly.",
    notFound: "I couldn't find that. Double-check the details and try again.",
    langSwitched: "Language set to English. How can I help?",
  },
  hi: {
    panelTitle: "एआई ट्रैवल असिस्टेंट",
    inputPlaceholder: "फ्लाइट, किराया, सुझाव के बारे में पूछें…",
    welcome:
      "नमस्ते! मैं आपका एआई ट्रैवल असिस्टेंट हूँ ✈️ मैं फ्लाइट खोज सकता हूँ, किराया बता सकता हूँ, बोर्डिंग गेट और काउंटडाउन दिखा सकता हूँ, एयरपोर्ट में रास्ता बता सकता हूँ, आपकी बुकिंग देख/रद्द/पुनर्निर्धारित कर सकता हूँ, रिफंड स्टेटस बता सकता हूँ, बजट के अनुसार फ्लाइट सुझा सकता हूँ, करेंसी बदल सकता हूँ और गंतव्य का स्थानीय समय बता सकता हूँ। टाइप करें या माइक दबाकर बोलें।",
    outOfScope:
      "कोई उत्तर नहीं मिला। मैं SkyBook का ट्रैवल असिस्टेंट हूँ, इसलिए केवल फ्लाइट बुकिंग से जुड़े सवालों में मदद कर सकता हूँ — जैसे फ्लाइट खोज, बुकिंग, सीट, टिकट, भुगतान, रिफंड, सामान, चेक-इन, बोर्डिंग या लॉयल्टी पॉइंट्स। इनमें से कोई सवाल पूछें।",
    quickPrompts: [
      "दिल्ली से गोवा की फ्लाइट खोजें",
      "दिल्ली से मुंबई की सबसे सस्ती फ्लाइट कौन सी है?",
      "AI202 का गेट क्या है?",
      "मेरी बुकिंग देखें",
      "₹5000 से कम की फ्लाइट सुझाएं",
      "दुबई का स्थानीय समय",
      "5000 INR को USD में बदलें",
      "बुकिंग कैसे रद्द करें?",
      "साइट टूर — मुझे सब कुछ दिखाएं",
    ],
    greeting: 'नमस्ते! मुझसे रूट पूछें, जैसे "मुंबई से दिल्ली की फ्लाइट", या सामान, चेक-इन, बोर्डिंग, रिफंड जैसे विषयों पर पूछें।',
    thanks: "मदद करके खुशी हुई! सुरक्षित यात्रा ✈️ बुकिंग से जुड़ा कुछ और पूछना है?",
    baggage:
      "सामान्य सामान भत्ता आमतौर पर 1 केबिन बैग (7 किग्रा तक) और 1 चेक-इन बैग (किराया श्रेणी के अनुसार 15–23 किग्रा तक) होता है। बिज़नेस और फर्स्ट क्लास में अधिक सामान भत्ता मिलता है। सटीक सीमा एयरलाइन पर निर्भर करती है, कृपया अपनी फ्लाइट के लिए Flight Details पेज पर जांचें।",
    checkIn:
      "ऑनलाइन चेक-इन आमतौर पर प्रस्थान से 24–48 घंटे पहले शुरू होता है। चेक-इन के बाद आप My Bookings → Ticket View से बोर्डिंग पास देख या डाउनलोड कर सकते हैं। सुरक्षा और बोर्डिंग के लिए पर्याप्त समय पहले एयरपोर्ट पहुंचें।",
    cancellationPolicy:
      "रद्दीकरण की शर्तें आपके किराया प्रकार पर निर्भर करती हैं — रिफंडेबल किराए में शुल्क काटकर आंशिक रिफंड मिलता है, जबकि नॉन-रिफंडेबल किराए में केवल टैक्स वापस हो सकता है। पूरी जानकारी Cancellation Policy पेज पर देखें।",
    seatSelection:
      "बुकिंग करते समय Flight Details पेज पर इंटरैक्टिव सीट मैप से अपनी सीट चुनें। प्रीमियम सीट (अतिरिक्त लेगरूम, आगे की सीट, विंडो/आइल) अलग से दिखाई जाती है और इसमें अतिरिक्त शुल्क लग सकता है।",
    payment:
      "भुगतान चेकआउट पर सुरक्षित रूप से प्रोसेस होता है — हम आपका पूरा कार्ड नंबर स्टोर नहीं करते। भुगतान सफल होने पर आपको रसीद मिलेगी। भुगतान विफल होने पर सीट होल्ड नहीं होती, आप दोबारा कोशिश कर सकते हैं।",
    reviews: "यात्रा पूरी होने के बाद Reviews पेज पर दूसरे यात्रियों की राय पढ़ें या अपनी रेटिंग दें।",
    tips: [
      "बार-बार खोजने से बचने के लिए किसी रूट को Saved Flight में सेव करें।",
      "अतिरिक्त सुरक्षा के लिए प्रोफाइल में Two-Factor Authentication चालू करें।",
      "सीट मैप जल्दी जांचें — आगे की विंडो और आइल सीटें जल्दी भर जाती हैं।",
      "हर बुकिंग पर लॉयल्टी पॉइंट्स अपने आप जुड़ते हैं — प्रोफाइल पेज पर अपनी टियर प्रगति देखें।",
      "किसी रूट के लिए Price Alert चालू करें, किराया गिरने पर सूचना मिलेगी।",
      "नॉन-रिफंडेबल किराया बुक करने से पहले Cancellation Policy पेज देखें।",
    ],
    bestTimeToBook:
      "सामान्य रुझान के अनुसार, घरेलू यात्रा के लिए प्रस्थान से 3–6 सप्ताह पहले और अंतरराष्ट्रीय यात्रा के लिए 2–4 महीने पहले किराया आमतौर पर सबसे कम होता है। अंतिम 7 दिनों में कीमतें तेज़ी से बढ़ती हैं। यह एक सामान्य अनुमान है, किसी विशेष फ्लाइट का लाइव पूर्वानुमान नहीं।",
    loyaltyLoggedOut: "लॉगिन करें, फिर मैं आपके लॉयल्टी टियर के अनुसार सुझाव दिखा सकता हूँ।",
    logInFirst: "पहले लॉगिन करें, फिर मुझसे दोबारा पूछें।",
    serviceDown: "अभी सेवा से संपर्क नहीं हो पाया — कृपया संबंधित पेज पर सीधे जाएं।",
    notFound: "यह नहीं मिला। कृपया विवरण जांचें और फिर से प्रयास करें।",
    langSwitched: "भाषा हिंदी में सेट कर दी गई है। मैं कैसे मदद कर सकता हूँ?",
  },
  ta: {
    panelTitle: "AI பயண உதவியாளர்",
    inputPlaceholder: "விமானங்கள், கட்டணங்கள், உதவிக்குறிப்புகள் பற்றி கேளுங்கள்…",
    welcome:
      "வணக்கம்! நான் உங்கள் AI பயண உதவியாளர் ✈️ நான் விமானங்களைத் தேடலாம், கட்டணங்களைச் சரிபார்க்கலாம், போர்டிங் கேட் மற்றும் கவுண்ட்டவுனைக் காட்டலாம், விமான நிலையத்தில் வழிகாட்டலாம், உங்கள் முன்பதிவுகளை பார்க்க/ரத்து செய்ய/மாற்ற உதவலாம், பணத்திரும்ப நிலையைச் சரிபார்க்கலாம், பட்ஜெட்டுக்கு ஏற்ப விமானங்களை பரிந்துரைக்கலாம், நாணய மாற்று செய்யலாம், மற்றும் சேருமிடத்தின் உள்ளூர் நேரத்தைச் சொல்லலாம். தட்டச்சு செய்யலாம் அல்லது மைக்கை அழுத்தி பேசலாம்.",
    outOfScope:
      "பதில் கிடைக்கவில்லை. நான் SkyBook பயண உதவியாளர், எனவே விமான முன்பதிவு தொடர்பான கேள்விகளுக்கு மட்டுமே உதவ முடியும் — விமான தேடல், முன்பதிவு, இருக்கை, டிக்கெட், கட்டணம், பணத்திரும்பம், சாமான், செக்-இன், போர்டிங் அல்லது லாயல்டி பாயிண்ட்கள் போன்றவை. இவற்றில் ஒன்றைக் கேளுங்கள்.",
    quickPrompts: [
      "டெல்லியிலிருந்து கோவாவிற்கு விமானங்களைத் தேடு",
      "டெல்லியிலிருந்து மும்பைக்கு மலிவான விமானம் எது?",
      "AI202 எந்த கேட்?",
      "என் முன்பதிவுகளைக் காட்டு",
      "₹5000க்கு குறைவான விமானங்களை பரிந்துரை",
      "துபாயில் உள்ளூர் நேரம்",
      "5000 INR ஐ USD ஆக மாற்று",
      "முன்பதிவை எப்படி ரத்து செய்வது?",
      "தள சுற்றுலா — எல்லாம் காட்டு",
    ],
    greeting: 'வணக்கம்! ஒரு பாதையைக் கேளுங்கள், எ.கா. "மும்பையிலிருந்து டெல்லிக்கு விமானங்கள்", அல்லது சாமான், செக்-இன், போர்டிங், பணத்திரும்பம் பற்றி கேளுங்கள்.',
    thanks: "உதவ மகிழ்ச்சி! பாதுகாப்பான பயணம் ✈️ முன்பதிவு பற்றி வேறு ஏதேனும் உள்ளதா?",
    baggage:
      "வழக்கமான சாமான் அனுமதி 1 கேபின் பையும் (7 கிலோ வரை) 1 செக்-இன் பையும் (கட்டண வகையைப் பொறுத்து 15–23 கிலோ வரை). பிசினஸ் மற்றும் ஃபர்ஸ்ட் கிளாஸில் அதிக அனுமதி உண்டு. துல்லியமான வரம்பு விமான நிறுவனத்தைப் பொறுத்தது, Flight Details பக்கத்தில் சரிபார்க்கவும்.",
    checkIn:
      "ஆன்லைன் செக்-இன் பொதுவாக புறப்பாட்டிற்கு 24–48 மணி நேரம் முன் திறக்கும். செக்-இன் செய்த பிறகு My Bookings → Ticket View இல் போர்டிங் பாஸைப் பார்க்கலாம். பாதுகாப்பு மற்றும் போர்டிங்கிற்கு போதுமான நேரத்துடன் விமான நிலையம் வாருங்கள்.",
    cancellationPolicy:
      "ரத்து விதிமுறைகள் உங்கள் கட்டண வகையைப் பொறுத்தது — திரும்பக்கிடைக்கும் கட்டணங்களுக்கு கட்டணம் கழித்து பகுதி பணத்திரும்பம் கிடைக்கும், திரும்பக்கிடைக்காதவற்றுக்கு வரி மட்டும் திரும்பலாம். முழு விவரம் Cancellation Policy பக்கத்தில் உள்ளது.",
    seatSelection:
      "முன்பதிவின் போது Flight Details பக்கத்தில் உள்ள இருக்கை வரைபடத்திலிருந்து உங்கள் இருக்கையைத் தேர்ந்தெடுக்கலாம். பிரீமியம் இருக்கைகள் (கூடுதல் இட வசதி, முன் வரிசை, ஜன்னல்/பாதை) தனியாகக் குறிக்கப்பட்டு கூடுதல் கட்டணம் ஆகலாம்.",
    payment:
      "பணம் செலுத்துதல் பாதுகாப்பாக செயலாக்கப்படுகிறது — உங்கள் முழு கார்டு எண்ணை நாங்கள் சேமிக்க மாட்டோம். வெற்றிகரமான பணம் செலுத்திய பிறகு ரசீது கிடைக்கும். தோல்வியுற்றால் இருக்கை பிடிக்கப்படாது, மீண்டும் முயற்சிக்கலாம்.",
    reviews: "பயணம் முடிந்த பிறகு Reviews பக்கத்தில் மற்றவர்களின் கருத்துகளைப் படிக்கலாம் அல்லது உங்கள் மதிப்பீட்டை இடலாம்.",
    tips: [
      "மீண்டும் தேடாமல் இருக்க ஒரு பாதையை Saved Flight ஆக சேமிக்கவும்.",
      "கூடுதல் பாதுகாப்பிற்கு உங்கள் சுயவிவரத்தில் Two-Factor Authentication ஐ இயக்கவும்.",
      "இருக்கை வரைபடத்தை முன்கூட்டியே பாருங்கள் — முன் வரிசை ஜன்னல்/பாதை இருக்கைகள் விரைவில் நிரம்பும்.",
      "ஒவ்வொரு முன்பதிவிலும் லாயல்டி பாயிண்ட்கள் தானாக சேரும் — உங்கள் நிலை முன்னேற்றத்தை சுயவிவரத்தில் பார்க்கவும்.",
      "ஒரு பாதைக்கு Price Alert இயக்கவும், கட்டணம் குறையும்போது தெரிவிக்கப்படும்.",
      "திரும்பக்கிடைக்காத கட்டணத்தை முன்பதிவு செய்யும் முன் Cancellation Policy பக்கத்தைப் பார்க்கவும்.",
    ],
    bestTimeToBook:
      "பொதுவான போக்குகளின்படி, உள்நாட்டு பயணத்திற்கு புறப்பாட்டிற்கு 3–6 வாரங்களுக்கு முன்பும், சர்வதேச பயணத்திற்கு 2–4 மாதங்களுக்கு முன்பும் கட்டணம் பொதுவாக குறைவாக இருக்கும். கடைசி 7 நாட்களில் விலைகள் விரைவாக உயரும். இது ஒரு பொதுவான வழிகாட்டுதலே, ஒரு குறிப்பிட்ட விமானத்தின் நேரடி கணிப்பு அல்ல.",
    loyaltyLoggedOut: "உள்நுழையவும், பிறகு உங்கள் லாயல்டி நிலைக்கு ஏற்ப பரிந்துரைகளைக் காட்டுவேன்.",
    logInFirst: "முதலில் உள்நுழையவும், பிறகு மீண்டும் கேளுங்கள்.",
    serviceDown: "இப்போது சேவையை அணுக முடியவில்லை — தொடர்புடைய பக்கத்தை நேரடியாகப் பார்க்கவும்.",
    notFound: "அது கிடைக்கவில்லை. விவரங்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    langSwitched: "மொழி தமிழாக அமைக்கப்பட்டது. நான் எப்படி உதவ முடியும்?",
  },
};

export function t(lang, key) {
  const dict = STRINGS[lang] || STRINGS.en;
  return dict[key] ?? STRINGS.en[key] ?? key;
}

export function randomTip(lang) {
  const tips = t(lang, "tips");
  return tips[Math.floor(Math.random() * tips.length)];
}
