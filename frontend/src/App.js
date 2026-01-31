import { useState, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import { 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Heart,
  Sun,
  Moon,
  Sunrise,
  Menu,
  X,
  ChevronDown,
  Globe,
  IndianRupee,
  User,
  Star,
  Home,
  CheckCircle,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Nakshatra (Star) list for donation form
const nakshatras = [
  { en: "Ashwini", ta: "அஸ்வினி" },
  { en: "Bharani", ta: "பரணி" },
  { en: "Krittika", ta: "கார்த்திகை" },
  { en: "Rohini", ta: "ரோகிணி" },
  { en: "Mrigashira", ta: "மிருகசீரிடம்" },
  { en: "Ardra", ta: "திருவாதிரை" },
  { en: "Punarvasu", ta: "புனர்பூசம்" },
  { en: "Pushya", ta: "பூசம்" },
  { en: "Ashlesha", ta: "ஆயில்யம்" },
  { en: "Magha", ta: "மகம்" },
  { en: "Purva Phalguni", ta: "பூரம்" },
  { en: "Uttara Phalguni", ta: "உத்திரம்" },
  { en: "Hasta", ta: "ஹஸ்தம்" },
  { en: "Chitra", ta: "சித்திரை" },
  { en: "Swati", ta: "சுவாதி" },
  { en: "Vishakha", ta: "விசாகம்" },
  { en: "Anuradha", ta: "அனுஷம்" },
  { en: "Jyeshtha", ta: "கேட்டை" },
  { en: "Mula", ta: "மூலம்" },
  { en: "Purva Ashadha", ta: "பூராடம்" },
  { en: "Uttara Ashadha", ta: "உத்திராடம்" },
  { en: "Shravana", ta: "திருவோணம்" },
  { en: "Dhanishta", ta: "அவிட்டம்" },
  { en: "Shatabhisha", ta: "சதயம்" },
  { en: "Purva Bhadrapada", ta: "பூரட்டாதி" },
  { en: "Uttara Bhadrapada", ta: "உத்திரட்டாதி" },
  { en: "Revati", ta: "ரேவதி" }
];

// Preset donation amounts
const presetAmounts = [101, 251, 501, 1001, 2001, 5001, 10001];

// Translations for bilingual content
const translations = {
  en: {
    nav: {
      home: "Home",
      about: "About",
      darshan: "Darshan Timings",
      events: "Events",
      donate: "Donate",
      contact: "Contact"
    },
    hero: {
      welcome: "Welcome to",
      templeName: "Kanchi Saai Annakshetra Aalayam",
      subtitle: "Experience Divine Blessings of Shirdi Sai Baba",
      tagline: "Om Sai Ram • Shraddha • Saburi",
      viewTimings: "View Darshan Timings",
      learnMore: "Learn More"
    },
    about: {
      title: "About the Temple",
      subtitle: "A Sacred Abode of Peace",
      description1: "Kanchi Saai Annakshetra Aalayam is a sacred temple dedicated to Shirdi Sai Baba, located in the holy city of Kanchipuram. The temple serves as a spiritual haven for devotees seeking peace, solace, and divine blessings.",
      description2: "Our temple follows the noble tradition of 'Annakshetra' - providing free food (Anna Daan) to all devotees and visitors, embodying Sai Baba's teachings of selfless service and unconditional love.",
      description3: "The temple is open to people of all faiths and backgrounds, reflecting Sai Baba's message of unity and equality. Regular bhajans, spiritual discourses, and community service activities are organized throughout the year.",
      specialities: "Temple Specialities",
      spec1: "Daily Aarti & Bhajan Sessions",
      spec2: "Free Anna Daan (Food Service)",
      spec3: "Spiritual Discourses Every Thursday",
      spec4: "Community Service Programs"
    },
    darshan: {
      title: "Darshan Timings",
      subtitle: "Plan Your Sacred Visit",
      morning: "Morning Darshan",
      afternoon: "Afternoon Darshan",
      evening: "Evening Darshan",
      aarti: "Special Aarti Timings",
      kakadAarti: "Kakad Aarti (Morning)",
      madhyanAarti: "Madhyan Aarti (Noon)",
      dhupAarti: "Dhup Aarti (Evening)",
      shejaAarti: "Sheja Aarti (Night)",
      note: "* Timings may vary on festival days. Please contact the temple for confirmation."
    },
    events: {
      title: "Upcoming Events & Festivals",
      subtitle: "Join Us in Celebration",
      event1: {
        name: "Sai Baba Jayanti",
        date: "September - October",
        desc: "Grand celebration of Sai Baba's birth anniversary with special poojas and bhajans"
      },
      event2: {
        name: "Thursday Satsang",
        date: "Every Thursday",
        desc: "Weekly spiritual gathering with bhajans, discourses and prasad distribution"
      },
      event3: {
        name: "Guru Purnima",
        date: "July",
        desc: "Honoring the divine Guru with special ceremonies and devotional programs"
      },
      event4: {
        name: "Anna Daan Utsav",
        date: "Monthly",
        desc: "Special food distribution drive serving thousands of devotees"
      }
    },
    donate: {
      title: "Support the Temple",
      subtitle: "Your Seva Makes a Difference",
      description: "Your generous contributions help us maintain the temple, conduct daily poojas, and continue our noble tradition of Anna Daan (free food service). Every donation, big or small, is a step towards spreading Sai Baba's love and blessings.",
      types: {
        general: "General Donation",
        annadan: "Anna Daan Seva",
        pooja: "Special Pooja Sponsorship",
        maintenance: "Temple Maintenance"
      },
      cta: "Donate Online",
      note: "Secure payment powered by Razorpay. Tax benefits under 80G available."
    },
    donationModal: {
      title: "Online Donation",
      subtitle: "Your Contribution to the Divine Cause",
      donationType: "Donation Type",
      selectType: "Select donation type",
      name: "Full Name",
      namePlaceholder: "Enter your name",
      phone: "Phone Number",
      phonePlaceholder: "+91 98765 43210",
      email: "Email Address",
      emailPlaceholder: "your@email.com",
      address: "Address (Optional)",
      addressPlaceholder: "Your address for receipt",
      nakshatra: "Nakshatra / Star (Optional)",
      selectNakshatra: "Select your nakshatra",
      amount: "Donation Amount (₹)",
      customAmount: "Custom Amount",
      customAmountPlaceholder: "Enter amount",
      proceed: "Proceed to Pay",
      processing: "Processing...",
      success: "Thank You!",
      successMessage: "Your donation has been received. May Sai Baba bless you abundantly.",
      orderId: "Order ID",
      close: "Close"
    },
    contact: {
      title: "Visit Us",
      subtitle: "We Welcome You with Open Hearts",
      address: "Address",
      addressLine: "Kanchi Saai Annakshetra Aalayam, Near Bus Stand, Kanchipuram, Tamil Nadu - 631502",
      phone: "Phone",
      email: "Email",
      getDirections: "Get Directions"
    },
    footer: {
      tagline: "Spreading Love, Peace & Divine Blessings",
      quickLinks: "Quick Links",
      contactInfo: "Contact Info",
      visitingHours: "Visiting Hours",
      hours: "6:00 AM - 9:00 PM (All Days)",
      copyright: "© 2024 Kanchi Saai Annakshetra Aalayam. All rights reserved.",
      madeWith: "Made with devotion"
    }
  },
  ta: {
    nav: {
      home: "முகப்பு",
      about: "குறித்து",
      darshan: "தரிசன நேரம்",
      events: "நிகழ்வுகள்",
      donate: "நன்கொடை",
      contact: "தொடர்பு"
    },
    hero: {
      welcome: "வருக",
      templeName: "காஞ்சி சாய் அன்னக்ஷேத்ர ஆலயம்",
      subtitle: "ஷிர்டி சாய் பாபாவின் தெய்வீக ஆசிகளைப் பெறுங்கள்",
      tagline: "ஓம் சாய் ராம் • சிரத்தை • சபூரி",
      viewTimings: "தரிசன நேரம் காண்க",
      learnMore: "மேலும் அறிக"
    },
    about: {
      title: "ஆலயத்தைப் பற்றி",
      subtitle: "அமைதியின் புனித இருப்பிடம்",
      description1: "காஞ்சி சாய் அன்னக்ஷேத்ர ஆலயம் புனித காஞ்சிபுரம் நகரில் அமைந்துள்ள ஷிர்டி சாய் பாபாவுக்கு அர்ப்பணிக்கப்பட்ட புனித ஆலயமாகும். இந்த ஆலயம் அமைதி, ஆறுதல் மற்றும் தெய்வீக ஆசிகளை நாடும் பக்தர்களுக்கான ஆன்மீக புகலிடமாக விளங்குகிறது.",
      description2: "எங்கள் ஆலயம் 'அன்னக்ஷேத்ர' என்ற உன்னத பாரம்பரியத்தைப் பின்பற்றுகிறது - அனைத்து பக்தர்களுக்கும் இலவச உணவு (அன்ன தானம்) வழங்குகிறது, சாய் பாபாவின் தன்னலமற்ற சேவை மற்றும் நிபந்தனையற்ற அன்பின் போதனைகளை உள்ளடக்கியது.",
      description3: "சாய் பாபாவின் ஒற்றுமை மற்றும் சமத்துவ செய்தியை பிரதிபலிக்கும் வகையில், இந்த ஆலயம் அனைத்து மதங்கள் மற்றும் பின்னணியைச் சேர்ந்தவர்களுக்கும் திறந்திருக்கிறது.",
      specialities: "ஆலய சிறப்புகள்",
      spec1: "தினசரி ஆர்த்தி & பஜனை",
      spec2: "இலவச அன்ன தானம்",
      spec3: "வியாழன் ஆன்மீக சொற்பொழிவுகள்",
      spec4: "சமுதாய சேவை திட்டங்கள்"
    },
    darshan: {
      title: "தரிசன நேரம்",
      subtitle: "உங்கள் புனித வருகையைத் திட்டமிடுங்கள்",
      morning: "காலை தரிசனம்",
      afternoon: "மதிய தரிசனம்",
      evening: "மாலை தரிசனம்",
      aarti: "சிறப்பு ஆர்த்தி நேரம்",
      kakadAarti: "காகட் ஆர்த்தி (காலை)",
      madhyanAarti: "மத்யான் ஆர்த்தி (மதியம்)",
      dhupAarti: "தூப் ஆர்த்தி (மாலை)",
      shejaAarti: "ஷேஜா ஆர்த்தி (இரவு)",
      note: "* பண்டிகை நாட்களில் நேரம் மாறுபடலாம். உறுதிப்படுத்த ஆலயத்தைத் தொடர்பு கொள்ளவும்."
    },
    events: {
      title: "வரவிருக்கும் நிகழ்வுகள் & திருவிழாக்கள்",
      subtitle: "கொண்டாட்டத்தில் எங்களுடன் சேருங்கள்",
      event1: {
        name: "சாய் பாபா ஜெயந்தி",
        date: "செப்டம்பர் - அக்டோபர்",
        desc: "சிறப்பு பூஜைகள் மற்றும் பஜனைகளுடன் சாய் பாபாவின் பிறந்த நாள் கொண்டாட்டம்"
      },
      event2: {
        name: "வியாழன் சத்சங்கம்",
        date: "ஒவ்வொரு வியாழன்",
        desc: "பஜனைகள், சொற்பொழிவுகள் மற்றும் பிரசாத விநியோகத்துடன் வாராந்திர ஆன்மீக கூட்டம்"
      },
      event3: {
        name: "குரு பூர்ணிமா",
        date: "ஜூலை",
        desc: "சிறப்பு சடங்குகள் மற்றும் பக்தி நிகழ்ச்சிகளுடன் குருவை மரியாதை செய்தல்"
      },
      event4: {
        name: "அன்ன தான உத்சவம்",
        date: "மாதாந்திர",
        desc: "ஆயிரக்கணக்கான பக்தர்களுக்கு சிறப்பு உணவு விநியோக முகாம்"
      }
    },
    donate: {
      title: "ஆலயத்திற்கு ஆதரவு",
      subtitle: "உங்கள் சேவை மாற்றத்தை ஏற்படுத்துகிறது",
      description: "உங்கள் தாராள நன்கொடைகள் ஆலயத்தை பராமரிக்கவும், தினசரி பூஜைகளை நடத்தவும், அன்ன தானத்தின் உன்னத பாரம்பரியத்தைத் தொடரவும் உதவுகின்றன. ஒவ்வொரு நன்கொடையும் சாய் பாபாவின் அன்பையும் ஆசிகளையும் பரப்புவதற்கான ஒரு படியாகும்.",
      types: {
        general: "பொது நன்கொடை",
        annadan: "அன்ன தான சேவை",
        pooja: "சிறப்பு பூஜை ஸ்பான்சர்ஷிப்",
        maintenance: "ஆலய பராமரிப்பு"
      },
      cta: "ஆன்லைன் நன்கொடை",
      note: "ரேசர்பே மூலம் பாதுகாப்பான கட்டணம். 80G கீழ் வரி சலுகைகள் கிடைக்கும்."
    },
    donationModal: {
      title: "ஆன்லைன் நன்கொடை",
      subtitle: "தெய்வீக காரணத்திற்கான உங்கள் பங்களிப்பு",
      donationType: "நன்கொடை வகை",
      selectType: "நன்கொடை வகையைத் தேர்ந்தெடுக்கவும்",
      name: "முழு பெயர்",
      namePlaceholder: "உங்கள் பெயரை உள்ளிடவும்",
      phone: "தொலைபேசி எண்",
      phonePlaceholder: "+91 98765 43210",
      email: "மின்னஞ்சல் முகவரி",
      emailPlaceholder: "your@email.com",
      address: "முகவரி (விருப்பமானது)",
      addressPlaceholder: "ரசீதுக்கான உங்கள் முகவரி",
      nakshatra: "நட்சத்திரம் (விருப்பமானது)",
      selectNakshatra: "உங்கள் நட்சத்திரத்தைத் தேர்ந்தெடுக்கவும்",
      amount: "நன்கொடை தொகை (₹)",
      customAmount: "தனிப்பயன் தொகை",
      customAmountPlaceholder: "தொகையை உள்ளிடவும்",
      proceed: "பணம் செலுத்த தொடரவும்",
      processing: "செயலாக்கம்...",
      success: "நன்றி!",
      successMessage: "உங்கள் நன்கொடை பெறப்பட்டது. சாய் பாபா உங்களை ஆசீர்வதிக்கட்டும்.",
      orderId: "ஆர்டர் ஐடி",
      close: "மூடு"
    },
    contact: {
      title: "எங்களை சந்தியுங்கள்",
      subtitle: "திறந்த இதயத்துடன் உங்களை வரவேற்கிறோம்",
      address: "முகவரி",
      addressLine: "காஞ்சி சாய் அன்னக்ஷேத்ர ஆலயம், பேருந்து நிலையம் அருகில், காஞ்சிபுரம், தமிழ்நாடு - 631502",
      phone: "தொலைபேசி",
      email: "மின்னஞ்சல்",
      getDirections: "வழி கண்டறிக"
    },
    footer: {
      tagline: "அன்பு, அமைதி & தெய்வீக ஆசிகளைப் பரப்புகிறோம்",
      quickLinks: "விரைவு இணைப்புகள்",
      contactInfo: "தொடர்பு தகவல்",
      visitingHours: "வருகை நேரம்",
      hours: "காலை 6:00 - இரவு 9:00 (அனைத்து நாட்களும்)",
      copyright: "© 2024 காஞ்சி சாய் அன்னக்ஷேத்ர ஆலயம். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
      madeWith: "பக்தியுடன் உருவாக்கப்பட்டது"
    }
  }
};

// Donation Modal Component
const DonationModal = ({ isOpen, onClose, lang }) => {
  const t = translations[lang].donationModal;
  const donateT = translations[lang].donate;
  
  const [formData, setFormData] = useState({
    donor_name: "",
    phone: "",
    email: "",
    address: "",
    nakshatra: "",
    donation_type: "",
    amount: 0
  });
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");

  const donationTypes = [
    { value: "general", label: donateT.types.general },
    { value: "annadan", label: donateT.types.annadan },
    { value: "pooja", label: donateT.types.pooja },
    { value: "maintenance", label: donateT.types.maintenance }
  ];

  const handleAmountSelect = (amt) => {
    setFormData({ ...formData, amount: amt });
    setIsCustom(false);
    setCustomAmount("");
  };

  const handleCustomAmount = (value) => {
    const numValue = parseInt(value) || 0;
    setCustomAmount(value);
    setFormData({ ...formData, amount: numValue });
    setIsCustom(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validation
    if (!formData.donor_name || !formData.phone || !formData.email || !formData.donation_type || formData.amount < 1) {
      setError(lang === 'en' ? "Please fill all required fields" : "அனைத்து தேவையான புலங்களையும் நிரப்பவும்");
      return;
    }

    setIsLoading(true);

    try {
      // Create donation order
      const response = await axios.post(`${API}/donations/create-order`, {
        ...formData,
        amount: formData.amount * 100 // Convert to paise
      });

      // Simulate Razorpay payment (mock)
      // In production, this would open Razorpay checkout
      setTimeout(async () => {
        try {
          // Verify payment (mock)
          await axios.post(`${API}/donations/verify-payment`, {
            order_id: response.data.order_id,
            payment_id: `pay_mock_${Date.now()}`,
            signature: "mock_signature"
          });

          setOrderId(response.data.order_id);
          setIsSuccess(true);
          setIsLoading(false);
        } catch (err) {
          setError(lang === 'en' ? "Payment verification failed" : "கட்டண சரிபார்ப்பு தோல்வியடைந்தது");
          setIsLoading(false);
        }
      }, 2000);

    } catch (err) {
      console.error("Donation error:", err);
      setError(lang === 'en' ? "Failed to process donation. Please try again." : "நன்கொடையை செயலாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.");
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      donor_name: "",
      phone: "",
      email: "",
      address: "",
      nakshatra: "",
      donation_type: "",
      amount: 0
    });
    setCustomAmount("");
    setIsCustom(false);
    setIsSuccess(false);
    setOrderId("");
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        data-testid="donation-modal"
        className="max-w-2xl max-h-[90vh] overflow-y-auto bg-warmWhite border-saffron-200"
      >
        <DialogHeader className="border-b border-saffron-100 pb-4">
          <DialogTitle className="font-heading text-2xl text-maroon-700 flex items-center gap-2">
            <Heart className="w-6 h-6 text-saffron-500" />
            {t.title}
          </DialogTitle>
          <DialogDescription className={`text-stone-600 ${lang === 'ta' ? 'tamil-text' : ''}`}>
            {t.subtitle}
          </DialogDescription>
        </DialogHeader>

        {isSuccess ? (
          // Success State
          <div className="py-8 text-center" data-testid="donation-success">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h3 className={`font-heading text-2xl text-maroon-700 mb-2 ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.success}
            </h3>
            <p className={`text-stone-600 mb-4 ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.successMessage}
            </p>
            <p className="text-sm text-stone-500">
              {t.orderId}: <span className="font-mono text-maroon-600">{orderId}</span>
            </p>
            <div className="mt-6 text-4xl">🙏</div>
            <Button 
              onClick={handleClose}
              data-testid="close-success-btn"
              className="mt-6 bg-maroon-600 hover:bg-maroon-700 text-white"
            >
              {t.close}
            </Button>
          </div>
        ) : (
          // Donation Form
          <form onSubmit={handleSubmit} className="space-y-6 py-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Donation Type */}
            <div className="space-y-2">
              <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                {t.donationType} *
              </Label>
              <Select 
                value={formData.donation_type}
                onValueChange={(value) => setFormData({ ...formData, donation_type: value })}
              >
                <SelectTrigger 
                  data-testid="donation-type-select"
                  className="bg-white border-stone-200 focus:border-saffron-500"
                >
                  <SelectValue placeholder={t.selectType} />
                </SelectTrigger>
                <SelectContent>
                  {donationTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Amount Selection */}
            <div className="space-y-3">
              <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                {t.amount} *
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {presetAmounts.map((amt) => (
                  <Button
                    key={amt}
                    type="button"
                    data-testid={`amount-${amt}`}
                    variant={formData.amount === amt && !isCustom ? "default" : "outline"}
                    className={`${
                      formData.amount === amt && !isCustom
                        ? 'bg-saffron-500 hover:bg-saffron-600 text-white border-saffron-500'
                        : 'border-stone-200 hover:border-saffron-400 hover:bg-saffron-50'
                    }`}
                    onClick={() => handleAmountSelect(amt)}
                  >
                    ₹{amt.toLocaleString()}
                  </Button>
                ))}
                <Button
                  type="button"
                  variant={isCustom ? "default" : "outline"}
                  className={`${
                    isCustom
                      ? 'bg-saffron-500 hover:bg-saffron-600 text-white border-saffron-500'
                      : 'border-stone-200 hover:border-saffron-400 hover:bg-saffron-50'
                  }`}
                  onClick={() => setIsCustom(true)}
                >
                  {t.customAmount}
                </Button>
              </div>
              {isCustom && (
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <Input
                    type="number"
                    data-testid="custom-amount-input"
                    value={customAmount}
                    onChange={(e) => handleCustomAmount(e.target.value)}
                    placeholder={t.customAmountPlaceholder}
                    className="pl-9 bg-white border-stone-200 focus:border-saffron-500"
                    min="1"
                  />
                </div>
              )}
            </div>

            <Separator className="bg-saffron-100" />

            {/* Personal Details */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-2">
                <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  <User className="w-4 h-4 inline mr-1" />
                  {t.name} *
                </Label>
                <Input
                  data-testid="donor-name-input"
                  value={formData.donor_name}
                  onChange={(e) => setFormData({ ...formData, donor_name: e.target.value })}
                  placeholder={t.namePlaceholder}
                  className="bg-white border-stone-200 focus:border-saffron-500"
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  <Phone className="w-4 h-4 inline mr-1" />
                  {t.phone} *
                </Label>
                <Input
                  data-testid="donor-phone-input"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder={t.phonePlaceholder}
                  className="bg-white border-stone-200 focus:border-saffron-500"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  <Mail className="w-4 h-4 inline mr-1" />
                  {t.email} *
                </Label>
                <Input
                  data-testid="donor-email-input"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={t.emailPlaceholder}
                  className="bg-white border-stone-200 focus:border-saffron-500"
                  required
                />
              </div>

              {/* Nakshatra */}
              <div className="space-y-2">
                <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  <Star className="w-4 h-4 inline mr-1" />
                  {t.nakshatra}
                </Label>
                <Select 
                  value={formData.nakshatra}
                  onValueChange={(value) => setFormData({ ...formData, nakshatra: value })}
                >
                  <SelectTrigger 
                    data-testid="nakshatra-select"
                    className="bg-white border-stone-200 focus:border-saffron-500"
                  >
                    <SelectValue placeholder={t.selectNakshatra} />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {nakshatras.map((nak) => (
                      <SelectItem key={nak.en} value={nak.en}>
                        {lang === 'en' ? nak.en : `${nak.ta} (${nak.en})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label className={`text-stone-700 font-medium ${lang === 'ta' ? 'tamil-text' : ''}`}>
                <Home className="w-4 h-4 inline mr-1" />
                {t.address}
              </Label>
              <Textarea
                data-testid="donor-address-input"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder={t.addressPlaceholder}
                className="bg-white border-stone-200 focus:border-saffron-500 min-h-[80px]"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              data-testid="submit-donation-btn"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white py-6 rounded-xl font-body font-semibold text-lg shadow-lg transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {t.processing}
                </>
              ) : (
                <>
                  <IndianRupee className="w-5 h-5 mr-2" />
                  {t.proceed} {formData.amount > 0 && `- ₹${formData.amount.toLocaleString()}`}
                </>
              )}
            </Button>

            <p className="text-xs text-center text-stone-500">
              🔒 {lang === 'en' ? 'Secure payment. Your data is protected.' : 'பாதுகாப்பான கட்டணம். உங்கள் தரவு பாதுகாக்கப்படுகிறது.'}
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

// Navigation Component
const Navigation = ({ lang, setLang, activeSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#home', label: t.nav.home },
    { href: '#about', label: t.nav.about },
    { href: '#darshan', label: t.nav.darshan },
    { href: '#events', label: t.nav.events },
    { href: '#donate', label: t.nav.donate },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <nav 
      data-testid="main-navigation"
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-warmWhite/95 backdrop-blur-md shadow-lg border-b border-saffron-200' 
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <a 
            href="#home" 
            data-testid="nav-logo"
            className="flex items-center gap-2"
          >
            <span className={`font-heading text-xl md:text-2xl font-bold ${
              isScrolled ? 'text-maroon-600' : 'text-white'
            }`}>
              🙏 Saai Aalayam
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-testid={`nav-link-${link.href.slice(1)}`}
                className={`nav-link font-body font-medium transition-colors ${
                  isScrolled 
                    ? 'text-stone-700 hover:text-saffron-600' 
                    : 'text-white/90 hover:text-white'
                } ${activeSection === link.href.slice(1) ? 'active' : ''}`}
              >
                {link.label}
              </a>
            ))}
            
            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              data-testid="language-toggle"
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full border transition-all ${
                isScrolled 
                  ? 'border-saffron-500 text-saffron-600 hover:bg-saffron-50' 
                  : 'border-white/50 text-white hover:bg-white/10'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            data-testid="mobile-menu-toggle"
            className={`md:hidden p-2 rounded-lg ${
              isScrolled ? 'text-maroon-600' : 'text-white'
            }`}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div 
            data-testid="mobile-menu"
            className="md:hidden bg-warmWhite/98 backdrop-blur-md rounded-2xl mt-2 p-4 shadow-xl border border-saffron-200"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-3 px-4 text-stone-700 hover:text-saffron-600 hover:bg-saffron-50 rounded-lg transition-colors font-body"
              >
                {link.label}
              </a>
            ))}
            <Separator className="my-2" />
            <button
              onClick={() => {
                setLang(lang === 'en' ? 'ta' : 'en');
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 w-full py-3 px-4 text-saffron-600 hover:bg-saffron-50 rounded-lg transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'en' ? 'தமிழில் காண்க' : 'View in English'}</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

// Hero Section
const HeroSection = ({ lang }) => {
  const t = translations[lang].hero;
  
  return (
    <section 
      id="home" 
      data-testid="hero-section"
      className="hero-section relative min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1677586394845-2305cc806084?crop=entropy&cs=srgb&fm=jpg&q=85')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="hero-overlay absolute inset-0 bg-gradient-to-b from-black/40 via-maroon-900/50 to-maroon-900/70"></div>
      
      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 text-6xl opacity-10 text-gold-300">ॐ</div>
      <div className="absolute bottom-20 right-10 text-6xl opacity-10 text-gold-300">ॐ</div>
      
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <p 
          data-testid="hero-welcome"
          className="text-saffron-300 font-accent text-lg md:text-xl tracking-widest uppercase mb-4 animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        >
          {t.welcome}
        </p>
        
        <h1 
          data-testid="hero-title"
          className="font-heading text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 leading-tight animate-fade-in"
          style={{ animationDelay: '0.4s' }}
        >
          {t.templeName}
        </h1>
        
        <p 
          data-testid="hero-subtitle"
          className="text-white/90 text-lg md:text-xl font-body mb-4 animate-fade-in"
          style={{ animationDelay: '0.6s' }}
        >
          {t.subtitle}
        </p>
        
        <p 
          className="text-gold-300 font-accent text-base md:text-lg tracking-wide mb-10 animate-fade-in"
          style={{ animationDelay: '0.8s' }}
        >
          {t.tagline}
        </p>
        
        <div 
          className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in"
          style={{ animationDelay: '1s' }}
        >
          <Button
            asChild
            data-testid="hero-cta-timings"
            className="btn-temple bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white px-8 py-6 rounded-full font-body font-medium text-lg shadow-lg hover:shadow-saffron-500/30 transition-all hover:-translate-y-1"
          >
            <a href="#darshan">
              <Clock className="w-5 h-5 mr-2" />
              {t.viewTimings}
            </a>
          </Button>
          
          <Button
            asChild
            variant="outline"
            data-testid="hero-cta-about"
            className="border-2 border-white/70 text-white hover:bg-white/10 px-8 py-6 rounded-full font-body font-medium text-lg transition-all"
          >
            <a href="#about">
              {t.learnMore}
              <ChevronDown className="w-5 h-5 ml-2" />
            </a>
          </Button>
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <ChevronDown className="w-8 h-8 text-white/50" />
      </div>
    </section>
  );
};

// About Section
const AboutSection = ({ lang }) => {
  const t = translations[lang].about;
  
  return (
    <section 
      id="about" 
      data-testid="about-section"
      className="py-20 md:py-32 bg-warmWhite relative overflow-hidden"
    >
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-saffron-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold-100/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-saffron-600 font-accent tracking-widest uppercase text-sm mb-2">
            {t.subtitle}
          </p>
          <h2 
            data-testid="about-title"
            className="font-heading text-4xl md:text-5xl font-bold text-maroon-700 mb-4"
          >
            {t.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-saffron-500 to-gold-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1679841577723-ca129db52a70?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Sai Baba Temple"
                className="w-full h-[400px] md:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-900/30 to-transparent"></div>
            </div>
            {/* Decorative Frame */}
            <div className="absolute -bottom-4 -right-4 w-full h-full border-4 border-gold-400/30 rounded-2xl -z-10"></div>
          </div>
          
          {/* Content */}
          <div className="space-y-6">
            <p 
              data-testid="about-description"
              className={`text-stone-700 text-lg leading-relaxed font-body ${lang === 'ta' ? 'tamil-text' : ''}`}
            >
              {t.description1}
            </p>
            <p className={`text-stone-600 leading-relaxed font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.description2}
            </p>
            <p className={`text-stone-600 leading-relaxed font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.description3}
            </p>
            
            {/* Specialities */}
            <div className="pt-6">
              <h3 className="font-heading text-xl font-semibold text-maroon-600 mb-4">
                {t.specialities}
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {[t.spec1, t.spec2, t.spec3, t.spec4].map((spec, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-3 p-3 bg-saffron-50 rounded-xl border border-saffron-100"
                  >
                    <div className="w-2 h-2 bg-saffron-500 rounded-full"></div>
                    <span className={`text-stone-700 font-body ${lang === 'ta' ? 'tamil-text text-sm' : ''}`}>
                      {spec}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Darshan Timings Section
const DarshanSection = ({ lang }) => {
  const t = translations[lang].darshan;
  
  const timings = [
    { icon: Sunrise, title: t.morning, time: "6:00 AM - 12:00 PM", color: "saffron" },
    { icon: Sun, title: t.afternoon, time: "12:00 PM - 4:00 PM", color: "gold" },
    { icon: Moon, title: t.evening, time: "4:00 PM - 9:00 PM", color: "maroon" },
  ];
  
  const aartiTimings = [
    { name: t.kakadAarti, time: "5:30 AM" },
    { name: t.madhyanAarti, time: "12:00 PM" },
    { name: t.dhupAarti, time: "6:00 PM" },
    { name: t.shejaAarti, time: "9:00 PM" },
  ];
  
  return (
    <section 
      id="darshan" 
      data-testid="darshan-section"
      className="py-20 md:py-32 bg-gradient-to-b from-stone-50 to-warmWhite relative"
    >
      {/* Decorative Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 text-8xl text-maroon-900">ॐ</div>
        <div className="absolute top-40 right-20 text-6xl text-maroon-900">🙏</div>
        <div className="absolute bottom-20 left-1/4 text-7xl text-maroon-900">ॐ</div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-saffron-600 font-accent tracking-widest uppercase text-sm mb-2">
            {t.subtitle}
          </p>
          <h2 
            data-testid="darshan-title"
            className="font-heading text-4xl md:text-5xl font-bold text-maroon-700 mb-4"
          >
            {t.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-saffron-500 to-gold-400 mx-auto rounded-full"></div>
        </div>
        
        {/* Darshan Timing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {timings.map((timing, index) => {
            const Icon = timing.icon;
            return (
              <Card 
                key={index}
                data-testid={`darshan-card-${index}`}
                className="darshan-card group bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-500"
              >
                <CardContent className="p-8 text-center">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 ${
                    timing.color === 'saffron' ? 'bg-saffron-100' :
                    timing.color === 'gold' ? 'bg-gold-100' : 'bg-maroon-100'
                  }`}>
                    <Icon className={`w-8 h-8 ${
                      timing.color === 'saffron' ? 'text-saffron-600' :
                      timing.color === 'gold' ? 'text-gold-600' : 'text-maroon-600'
                    }`} />
                  </div>
                  <h3 className={`font-heading text-xl font-semibold text-stone-800 mb-3 ${lang === 'ta' ? 'tamil-text' : ''}`}>
                    {timing.title}
                  </h3>
                  <p className="text-2xl font-bold text-maroon-600 font-body">
                    {timing.time}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        {/* Special Aarti Timings */}
        <div className="bg-gradient-to-r from-maroon-700 to-maroon-800 rounded-2xl p-8 md:p-12 text-white shadow-2xl">
          <h3 
            data-testid="aarti-title"
            className={`font-heading text-2xl md:text-3xl font-bold text-center mb-8 ${lang === 'ta' ? 'tamil-text' : ''}`}
          >
            {t.aarti}
          </h3>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {aartiTimings.map((aarti, index) => (
              <div 
                key={index}
                data-testid={`aarti-time-${index}`}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-white/20 transition-colors"
              >
                <p className={`text-saffron-300 font-body mb-2 ${lang === 'ta' ? 'tamil-text text-sm' : ''}`}>
                  {aarti.name}
                </p>
                <p className="text-2xl font-bold text-gold-300 font-body">
                  {aarti.time}
                </p>
              </div>
            ))}
          </div>
          
          <p className={`text-center text-white/70 mt-8 text-sm font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
            {t.note}
          </p>
        </div>
      </div>
    </section>
  );
};

// Events Section
const EventsSection = ({ lang }) => {
  const t = translations[lang].events;
  
  const events = [
    { ...t.event1, image: "https://images.unsplash.com/photo-1732965596532-0c0c6fdbe733?crop=entropy&cs=srgb&fm=jpg&q=85" },
    { ...t.event2, image: "https://images.unsplash.com/photo-1616308913689-cb92c5bea67e?crop=entropy&cs=srgb&fm=jpg&q=85" },
    { ...t.event3, image: "https://images.unsplash.com/photo-1761471658017-3d58f3840e6f?crop=entropy&cs=srgb&fm=jpg&q=85" },
    { ...t.event4, image: "https://images.unsplash.com/photo-1696563589413-f3a7823ba0d7?crop=entropy&cs=srgb&fm=jpg&q=85" },
  ];
  
  return (
    <section 
      id="events" 
      data-testid="events-section"
      className="py-20 md:py-32 bg-warmWhite"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-saffron-600 font-accent tracking-widest uppercase text-sm mb-2">
            {t.subtitle}
          </p>
          <h2 
            data-testid="events-title"
            className="font-heading text-4xl md:text-5xl font-bold text-maroon-700 mb-4"
          >
            {t.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-saffron-500 to-gold-400 mx-auto rounded-full"></div>
        </div>
        
        {/* Events Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {events.map((event, index) => (
            <div 
              key={index}
              data-testid={`event-card-${index}`}
              className="event-card group relative h-80 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500"
            >
              <img 
                src={event.image}
                alt={event.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-900/90 via-maroon-900/40 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
                <div className="flex items-center gap-2 text-gold-300 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-body">{event.date}</span>
                </div>
                <h3 className={`font-heading text-xl font-bold text-white mb-2 ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  {event.name}
                </h3>
                <p className={`text-white/80 text-sm font-body line-clamp-2 ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  {event.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Donation Section with Modal
const DonationSection = ({ lang, onOpenDonation }) => {
  const t = translations[lang].donate;
  
  const donationTypes = [
    { name: t.types.general, icon: Heart, amount: "₹101+" },
    { name: t.types.annadan, icon: Heart, amount: "₹501+" },
    { name: t.types.pooja, icon: Heart, amount: "₹1001+" },
    { name: t.types.maintenance, icon: Heart, amount: "₹251+" },
  ];
  
  return (
    <section 
      id="donate" 
      data-testid="donation-section"
      className="py-20 md:py-32 bg-gradient-to-b from-saffron-50 to-warmWhite relative overflow-hidden"
    >
      {/* Decorative Top Border */}
      <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-r from-saffron-500 via-gold-400 to-saffron-500"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div>
            <p className="text-saffron-600 font-accent tracking-widest uppercase text-sm mb-2">
              {t.subtitle}
            </p>
            <h2 
              data-testid="donation-title"
              className="font-heading text-4xl md:text-5xl font-bold text-maroon-700 mb-6"
            >
              {t.title}
            </h2>
            <p className={`text-stone-600 text-lg leading-relaxed mb-8 font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.description}
            </p>
            
            {/* Donation Types */}
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {donationTypes.map((type, index) => (
                <div 
                  key={index}
                  data-testid={`donation-type-${index}`}
                  className="flex items-center gap-3 p-4 bg-white rounded-xl border border-saffron-100 shadow-sm hover:shadow-md hover:border-saffron-300 transition-all cursor-pointer"
                  onClick={onOpenDonation}
                >
                  <div className="w-10 h-10 bg-saffron-100 rounded-full flex items-center justify-center">
                    <Heart className="w-5 h-5 text-saffron-600" />
                  </div>
                  <div>
                    <span className={`text-stone-700 font-body font-medium block ${lang === 'ta' ? 'tamil-text text-sm' : ''}`}>
                      {type.name}
                    </span>
                    <span className="text-saffron-600 text-sm font-semibold">{type.amount}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <Button
              onClick={onOpenDonation}
              data-testid="donation-cta"
              className="btn-temple bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-maroon-900 px-8 py-6 rounded-full font-body font-semibold text-lg shadow-lg hover:shadow-gold-500/30 transition-all hover:-translate-y-1 gold-glow"
            >
              <IndianRupee className="w-5 h-5 mr-2" />
              {t.cta}
            </Button>
            
            <p className={`text-stone-500 text-sm mt-4 font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
              🔒 {t.note}
            </p>
          </div>
          
          {/* Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1679841665700-2c962e7e652a?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Temple Diya"
                className="w-full h-[400px] md:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-900/20 to-transparent"></div>
            </div>
            <div className="absolute -bottom-4 -left-4 w-full h-full border-4 border-gold-400/30 rounded-2xl -z-10"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Contact Section
const ContactSection = ({ lang }) => {
  const t = translations[lang].contact;
  
  return (
    <section 
      id="contact" 
      data-testid="contact-section"
      className="py-20 md:py-32 bg-stone-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-saffron-600 font-accent tracking-widest uppercase text-sm mb-2">
            {t.subtitle}
          </p>
          <h2 
            data-testid="contact-title"
            className="font-heading text-4xl md:text-5xl font-bold text-maroon-700 mb-4"
          >
            {t.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-saffron-500 to-gold-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            {/* Address */}
            <div 
              data-testid="contact-address"
              className="flex gap-4 p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="w-14 h-14 bg-saffron-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="w-7 h-7 text-saffron-600" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-maroon-700 mb-2">
                  {t.address}
                </h3>
                <p className={`text-stone-600 font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
                  {t.addressLine}
                </p>
              </div>
            </div>
            
            {/* Phone */}
            <div 
              data-testid="contact-phone"
              className="flex gap-4 p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="w-14 h-14 bg-saffron-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone className="w-7 h-7 text-saffron-600" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-maroon-700 mb-2">
                  {t.phone}
                </h3>
                <p className="text-stone-600 font-body">+91 44 2722 XXXX</p>
                <p className="text-stone-600 font-body">+91 98765 XXXXX</p>
              </div>
            </div>
            
            {/* Email */}
            <div 
              data-testid="contact-email"
              className="flex gap-4 p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="w-14 h-14 bg-saffron-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mail className="w-7 h-7 text-saffron-600" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-maroon-700 mb-2">
                  {t.email}
                </h3>
                <p className="text-stone-600 font-body">info@kanchisaialayam.org</p>
              </div>
            </div>
            
            <Button
              asChild
              data-testid="get-directions-btn"
              className="w-full btn-temple bg-gradient-to-r from-maroon-600 to-maroon-700 hover:from-maroon-700 hover:to-maroon-800 text-white px-8 py-6 rounded-xl font-body font-medium text-lg shadow-lg transition-all"
            >
              <a 
                href="https://maps.google.com/?q=Kanchipuram+Tamil+Nadu" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <MapPin className="w-5 h-5 mr-2" />
                {t.getDirections}
              </a>
            </Button>
          </div>
          
          {/* Map */}
          <div className="map-container h-[400px] md:h-full min-h-[400px]">
            <iframe
              title="Temple Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d124406.49890025972!2d79.63441474999999!3d12.8185079!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52c4a1b0000001%3A0xcc2c16da2ed66dd9!2sKanchipuram%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0, borderRadius: '1rem' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = ({ lang }) => {
  const t = translations[lang].footer;
  const navT = translations[lang].nav;
  
  return (
    <footer 
      data-testid="footer"
      className="bg-maroon-700 text-white"
    >
      {/* Decorative Top Border */}
      <div className="h-2 bg-gradient-to-r from-saffron-500 via-gold-400 to-saffron-500"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Temple Info */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-2xl font-bold text-white mb-4">
              🙏 Kanchi Saai Annakshetra Aalayam
            </h3>
            <p className={`text-white/80 font-body mb-6 ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.tagline}
            </p>
            <div className="flex gap-4 text-4xl">
              <span className="diya-flicker">🪔</span>
              <span className="text-gold-300">ॐ</span>
              <span className="diya-flicker">🪔</span>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className={`font-heading text-lg font-semibold text-gold-300 mb-4 ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.quickLinks}
            </h4>
            <ul className="space-y-3">
              {[
                { href: '#home', label: navT.home },
                { href: '#about', label: navT.about },
                { href: '#darshan', label: navT.darshan },
                { href: '#events', label: navT.events },
                { href: '#donate', label: navT.donate },
              ].map((link) => (
                <li key={link.href}>
                  <a 
                    href={link.href}
                    className={`text-white/70 hover:text-saffron-300 transition-colors font-body ${lang === 'ta' ? 'tamil-text' : ''}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact Info */}
          <div>
            <h4 className={`font-heading text-lg font-semibold text-gold-300 mb-4 ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.contactInfo}
            </h4>
            <div className="space-y-3 text-white/70 font-body">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-1 text-saffron-400" />
                <span>Kanchipuram, Tamil Nadu</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-saffron-400" />
                <span>+91 44 2722 XXXX</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-saffron-400" />
                <span>info@kanchisaialayam.org</span>
              </p>
            </div>
            
            <div className="mt-6">
              <h5 className={`font-body font-medium text-gold-300 mb-2 ${lang === 'ta' ? 'tamil-text' : ''}`}>
                {t.visitingHours}
              </h5>
              <p className={`text-white/70 font-body ${lang === 'ta' ? 'tamil-text text-sm' : ''}`}>
                {t.hours}
              </p>
            </div>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className={`text-white/60 text-sm font-body ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.copyright}
            </p>
            <p className="text-white/60 text-sm font-body flex items-center gap-2">
              {t.madeWith} <Heart className="w-4 h-4 text-saffron-400 fill-saffron-400" />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
function App() {
  const [lang, setLang] = useState('en');
  const [activeSection, setActiveSection] = useState('home');
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'darshan', 'events', 'donate', 'contact'];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="App" data-testid="app-container">
      <Navigation lang={lang} setLang={setLang} activeSection={activeSection} />
      <HeroSection lang={lang} />
      <AboutSection lang={lang} />
      <DarshanSection lang={lang} />
      <EventsSection lang={lang} />
      <DonationSection lang={lang} onOpenDonation={() => setIsDonationModalOpen(true)} />
      <ContactSection lang={lang} />
      <Footer lang={lang} />
      
      {/* Donation Modal */}
      <DonationModal 
        isOpen={isDonationModalOpen} 
        onClose={() => setIsDonationModalOpen(false)}
        lang={lang}
      />
    </div>
  );
}

export default App;
