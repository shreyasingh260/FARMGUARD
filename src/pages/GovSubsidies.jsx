/**
 * FarmGuard — Government Subsidies & Schemes Portal (Gov Subsidies MVP)
 * Complete portal with Central & State Indian agricultural schemes,
 * category filters, eligibility rules, direct apply links, and an interactive subsidy calculator.
 * Fully localized for English and Hindi.
 */
import { useMemo, useState } from 'react'
import {
  Award,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Coins,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  Filter,
  HelpCircle,
  Landmark,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'

const SCHEMES = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameHi: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
    category: 'income',
    categoryLabel: 'Income Support',
    categoryLabelHi: 'आय सहायता',
    benefit: '₹6,000 / Year (3 installments of ₹2,000)',
    benefitHi: '₹6,000 / वर्ष (₹2,000 की 3 किस्तों में)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    ministryHi: 'कृषि एवं किसान कल्याण मंत्रालय',
    summary:
      'Direct income support transferred directly to the bank accounts of all landholding farmer families across India via DBT.',
    summaryHi:
      'भारत भर के सभी भूमिधारक किसान परिवारों के बैंक खातों में प्रत्यक्ष लाभ अंतरण (DBT) द्वारा ₹6,000 की सीधी वार्षिक वित्तीय सहायता।',
    eligibility: [
      'All landholder farmer families with cultivable land in their names',
      'Valid Aadhaar card linked with active bank account',
      'e-KYC completed on PM-KISAN portal',
    ],
    eligibilityHi: [
      'सभी किसान परिवार जिनके नाम पर कृषि योग्य भूमि दर्ज है',
      'बैंक खाते से लिंक वैध आधार कार्ड',
      'पीएम-किसान पोर्टल पर पूर्ण ई-केवाईसी (e-KYC)',
    ],
    documents: ['Aadhaar Card', 'Land Ownership Records (Khatauni/7-12)', 'Aadhaar-linked Bank Passbook'],
    documentsHi: ['आधार कार्ड', 'खतौनी / 7-12 खसरा भू-अभिलेख', 'आधार से जुड़ा बैंक खाता पासबुक'],
    portalUrl: 'https://pmkisan.gov.in',
    portalName: 'pmkisan.gov.in',
    badge: 'Central Sector Scheme · 100% Govt Funded',
    badgeHi: 'केंद्रीय क्षेत्र योजना · 100% केंद्र पोषित',
    states: ['All India'],
  },
  {
    id: 'pmfby',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    nameHi: 'पीएमएफबीवाई (प्रधानमंत्री फसल बीमा योजना)',
    category: 'insurance',
    categoryLabel: 'Crop Insurance',
    categoryLabelHi: 'फसल बीमा',
    benefit: 'Comprehensive Yield & Weather Risk Coverage (Up to 100% Sum Insured)',
    benefitHi: 'व्यापक फसल क्षति बीमा सुरक्षा (100% तक बीमित राशि)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    ministryHi: 'कृषि एवं किसान कल्याण मंत्रालय',
    summary:
      'Subsidized crop insurance protecting against non-preventable natural risks (floods, inundation, dry spells, pests, localized storms).',
    summaryHi:
      'बाढ़, जलभराव, सूखा, कीट प्रकोप और असामयिक प्राकृतिक आपदाओं से फसल नुकसान पर किसानों को न्यूनतम प्रीमियम में व्यापक बीमा सुरक्षा।',
    eligibility: [
      'All farmers including sharecroppers and tenant farmers growing notified crops',
      'Low farmer premium: 2% for Kharif, 1.5% for Rabi, 5% for commercial/horticultural crops',
      'Remaining premium is fully subsidized equally by Central and State Governments',
    ],
    eligibilityHi: [
      'अधिसूचित फसलें उगाने वाले सभी किसान (बटाईदार व पट्टेदार सहित)',
      'अत्यंत कम प्रीमियम: खरीफ 2%, रबी 1.5%, बागवानी फसलें 5%',
      'शेष संपूर्ण प्रीमियम केंद्र व राज्य सरकारों द्वारा वहन',
    ],
    documents: ['Land Possession Certificate / Sowing Certificate', 'Aadhaar Card', 'Bank Account details', 'Land Record (ROR)'],
    documentsHi: ['भूमि कब्ज़ा / बुवाई प्रमाण पत्र', 'आधार कार्ड', 'बैंक खाता विवरण', 'जमीन का खसरा/खतौनी'],
    portalUrl: 'https://pmfby.gov.in',
    portalName: 'pmfby.gov.in',
    badge: 'Lowest Premium · Automated Claim Settlement',
    badgeHi: 'न्यूनतम प्रीमियम · त्वरित दावा भुगतान',
    states: ['All India'],
  },
  {
    id: 'smam',
    name: 'SMAM (Sub-Mission on Agricultural Mechanization)',
    nameHi: 'कृषि यंत्रीकरण उप-मिशन (SMAM)',
    category: 'machinery',
    categoryLabel: 'Farm Machinery',
    categoryLabelHi: 'कृषि यंत्र',
    benefit: '40% to 50% Subsidy on Agricultural Equipment & Machinery',
    benefitHi: 'कृषि यंत्रों व उपकरणों पर 40% से 50% तक सरकारी अनुदान',
    ministry: 'Department of Agriculture & Cooperation',
    ministryHi: 'कृषि एवं सहकारिता विभाग',
    summary:
      'Financial subsidy for purchasing modern farm implements: Tractors, Power Tillers, Laser Land Levellers, Rotavators, Harvesters, and Drone sprayers.',
    summaryHi:
      'ट्रैक्टर, रोटावेटर, पावर टिलर, लेजर लैंड लेवलर, रीपर-बाइंडर और कृषि ड्रोन की खरीद पर 40% से 50% तक सरकारी सब्सिडी।',
    eligibility: [
      'Small, marginal, SC/ST, and women farmers are entitled to up to 50% financial assistance',
      'Other general category farmers receive up to 40% subsidy',
      'Custom Hiring Centres (CHCs) can get up to 40% assistance for establishing machinery hubs',
    ],
    eligibilityHi: [
      'लघु, सीमांत, महिला, एससी/एसटी किसानों को 50% तक अनुदान',
      'अन्य सामान्य वर्ग के किसानों को 40% तक अनुदान',
      'कस्टम हायरिंग सेंटर (CHC) स्थापना हेतु 40% वित्तीय सहायता',
    ],
    documents: ['Aadhaar Card', 'Land Ownership Records', 'Bank Passbook copy', 'Quotation from Authorized Implement Dealer'],
    documentsHi: ['आधार कार्ड', 'भू-अभिलेख खतौनी', 'बैंक पासबुक की प्रति', 'अधिकृत डीलर का कोटेशन'],
    portalUrl: 'https://agrimachinery.nic.in',
    portalName: 'agrimachinery.nic.in',
    badge: 'Direct DBT Subsidy on Farm Implements',
    badgeHi: 'उपकरणों पर सीधा बैंक खाता अनुदान',
    states: ['All India', 'Uttar Pradesh', 'Punjab', 'Haryana', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Bihar'],
  },
  {
    id: 'pmksy',
    name: 'PMKSY (Per Drop More Crop - Micro Irrigation)',
    nameHi: 'पीएमकेएसवाई (प्रति बूंद अधिक फसल - सूक्ष्म सिंचाई)',
    category: 'irrigation',
    categoryLabel: 'Irrigation',
    categoryLabelHi: 'सिंचाई',
    benefit: '55% Subsidy for Small/Marginal & 45% for Other Farmers on Drip/Sprinkler Systems',
    benefitHi: 'ड्रिप व स्प्रिंकलर सिंचाई पर लघु किसानों को 55% व अन्य को 45% अनुदान',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    ministryHi: 'कृषि एवं किसान कल्याण मंत्रालय',
    summary:
      'Promotes water-efficient micro-irrigation technologies (Drip and Sprinkler systems) to save up to 50% irrigation water and increase crop yields.',
    summaryHi:
      'ड्रिप और स्प्रिंकलर प्रणाली लगाने पर भारी सरकारी अनुदान, जिससे 50% तक पानी की बचत और 30-40% अधिक उत्पादन होता है।',
    eligibility: [
      'All farmers having cultivable land with an assured irrigation water source',
      '55% subsidy for Small & Marginal farmers; 45% for Large farmers',
      'Includes drip laterals, emitters, filters, fertilizer tanks, and control valves',
    ],
    eligibilityHi: [
      'सुनिश्चित जल स्रोत वाले कृषि योग्य भूमि के सभी किसान',
      'लघु एवं सीमांत किसानों हेतु 55% व अन्य किसानों हेतु 45% सब्सिडी',
      'ड्रिप पाइप, नोजल, फिल्टर, फर्टिलाइजर टैंक और वाल्व शामिल',
    ],
    documents: ['Land Record (7/12 / Khasra)', 'Electricity Bill / Water Source Proof', 'Aadhaar Card', 'Bank Passbook'],
    documentsHi: ['जमीन की खतौनी', 'बिजली बिल / जल स्रोत प्रमाण', 'आधार कार्ड', 'बैंक पासबुक'],
    portalUrl: 'https://pmksy.gov.in',
    portalName: 'pmksy.gov.in',
    badge: 'Save 50% Water · Up to 55% Subsidy',
    badgeHi: '50% पानी की बचत · 55% तक सब्सिडी',
    states: ['All India', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Karnataka', 'Tamil Nadu', 'Madhya Pradesh', 'Uttar Pradesh'],
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card Scheme (SHC)',
    nameHi: 'मृदा स्वास्थ्य कार्ड योजना (SHC)',
    category: 'soil',
    categoryLabel: 'Soil & Organic',
    categoryLabelHi: 'मृदा एवं जैविक',
    benefit: '100% Free Soil Nutrient Testing & Customized Fertilizer Dosage Card',
    benefitHi: '100% निःशुल्क 12 पोषक तत्वों की मिट्टी जांच एवं खाद सलाह',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    ministryHi: 'कृषि एवं किसान कल्याण मंत्रालय',
    summary:
      'Provides farmers with soil test report cards every 2 years covering 12 vital chemical parameters with scientific dosage advice to avoid over-fertilization.',
    summaryHi:
      'हर 2 साल में किसान के खेत की मिट्टी की मुफ्त वैज्ञानिक जांच (नाइट्रोजन, फास्फोरस, पोटाश, पीएच, जैविक कार्बन) व सटीक खाद उपयोग की सिफारिश।',
    eligibility: [
      'All farmers across all States and Union Territories of India',
      'Issued once every 2 years per plot boundary',
      'Zero test fee or charges payable by the farmer',
    ],
    eligibilityHi: [
      'भारत के सभी राज्यों और केंद्र शासित प्रदेशों के सभी किसान',
      'हर 2 साल में प्रत्येक खेत के लिए निःशुल्क जारी',
      'किसान से कोई जांच शुल्क नहीं लिया जाता',
    ],
    documents: ['Soil Sample collected from field by local Agri Extension Officer', 'Farmer Aadhaar & Phone Number'],
    documentsHi: ['कृषि अधिकारी द्वारा खेत से लिया गया मिट्टी का नमूना', 'आधार कार्ड व मोबाइल नंबर'],
    portalUrl: 'https://soilhealth.dac.gov.in',
    portalName: 'soilhealth.dac.gov.in',
    badge: '100% Free · 12 Soil Nutrient Parameters',
    badgeHi: '100% निःशुल्क · 12 पोषक तत्वों की जांच',
    states: ['All India'],
  },
  {
    id: 'kcc',
    name: 'KCC (Kisan Credit Card Scheme)',
    nameHi: 'किसान क्रेडिट कार्ड योजना (KCC)',
    category: 'credit',
    categoryLabel: 'Low-Interest Credit',
    categoryLabelHi: 'सस्ता कृषि ऋण',
    benefit: 'Collateral-free crop loans up to ₹3,00,000 at effective 4% interest rate',
    benefitHi: '₹3 लाख तक का कृषि ऋण मात्र 4% प्रभावी वार्षिक ब्याज दर पर',
    ministry: 'Department of Financial Services & NABARD',
    ministryHi: 'वित्तीय सेवा विभाग एवं नाबार्ड',
    summary:
      'Provides institutional crop credit at subsidized interest (7% normal rate minus 3% prompt repayment incentive = 4% net interest).',
    summaryHi:
      'खेती, बीज, खाद व कीटनाशक खरीदने हेतु सस्ता बैंक ऋण। समय पर चुकता करने पर मात्र 4% वार्षिक ब्याज (3% ब्याज छूट)।',
    eligibility: [
      'All individual farmers, tenant farmers, sharecroppers, and Self-Help Groups (SHGs)',
      'Collateral-free credit limit up to ₹1,60,000 (extended to ₹3,00,000 under tie-up)',
      'Flexible revolving credit valid for 5 years with simple renewal',
    ],
    eligibilityHi: [
      'सभी किसान, पट्टेदार, बटाईदार और स्वयं सहायता समूह (SHG)',
      'बिना किसी बंधक के ₹1.60 लाख तक तत्काल ऋण (टाइ-अप पर ₹3 लाख)',
      '5 साल के लिए मान्य लचीला क्रेडिट कार्ड',
    ],
    documents: ['Land Records / Tenancy Proof', 'Aadhaar Card', 'PAN Card or Form 60', 'Passport size photographs'],
    documentsHi: ['जमीन की खतौनी / पट्टा प्रमाण', 'आधार कार्ड', 'पैन कार्ड या फॉर्म 60', 'पासपोर्ट फोटो'],
    portalUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    portalName: 'myscheme.gov.in/kcc',
    badge: 'Subsidized 4% Net Interest · Flexible ATM Card',
    badgeHi: 'मात्र 4% ब्याज · एटीएम कार्ड सुविधा',
    states: ['All India'],
  },
  {
    id: 'pkvy',
    name: 'PKVY (Paramparagat Krishi Vikas Yojana)',
    nameHi: 'परंपरागत कृषि विकास योजना (PKVY)',
    category: 'soil',
    categoryLabel: 'Soil & Organic',
    categoryLabelHi: 'मृदा एवं जैविक',
    benefit: '₹50,000 per Hectare for 3 years for Organic Farming & PGS Certification',
    benefitHi: 'जैविक खेती व प्रमाणीकरण हेतु 3 वर्ष में ₹50,000 प्रति हेक्टेयर सहायता',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    ministryHi: 'कृषि एवं किसान कल्याण मंत्रालय',
    summary:
      'Encourages traditional eco-friendly organic farming, zero chemical usage, vermicomposting, and PGS-India organic certification.',
    summaryHi:
      'रसायन मुक्त जैविक खेती, वर्मीकम्पोस्ट, जैविक खाद व पीजीएस-इंडिया जैविक प्रमाणन के लिए ₹50,000/हेक्टेयर की वित्तीय सहायता।',
    eligibility: [
      'Farmers willing to form clusters of 20 hectares or 50 farmers for organic conversion',
      '₹31,000/ha provided directly via DBT for organic seeds, bio-fertilizers, and botanical extracts',
      '₹8,800/ha for value addition, packaging, and marketing',
    ],
    eligibilityHi: [
      '20 हेक्टेयर या 50 किसानों के समूह में जैविक खेती अपनाने वाले किसान',
      'जैविक खाद, बीज व बायो-इनपुट हेतु ₹31,000 सीधे बैंक खाते में',
      'पैकिंग व मंडी विपणन हेतु ₹8,800 अतिरिक्त',
    ],
    documents: ['Cluster Membership application', 'Land Ownership Records', 'Aadhaar Card', 'Bank Passbook'],
    documentsHi: ['जैविक क्लस्टर सदस्यता आवेदन', 'खतौनी', 'आधार कार्ड', 'बैंक खाता पासबुक'],
    portalUrl: 'https://pgsindia-ncof.gov.in',
    portalName: 'pgsindia-ncof.gov.in',
    badge: 'Zero Chemical Farming · Direct ₹31,000 DBT',
    badgeHi: 'रसायन मुक्त खेती · ₹31,000 सीधा DBT',
    states: ['All India', 'Uttarakhand', 'Sikkim', 'Himachal Pradesh', 'Madhya Pradesh', 'Rajasthan', 'Kerala', 'Uttar Pradesh'],
  },
]

const CATEGORIES = [
  { id: 'all', label: 'All Categories', labelHi: 'सभी श्रेणियां' },
  { id: 'income', label: 'Income Support', labelHi: 'आय सहायता' },
  { id: 'insurance', label: 'Crop Insurance', labelHi: 'फसल बीमा' },
  { id: 'machinery', label: 'Farm Machinery', labelHi: 'कृषि यंत्र' },
  { id: 'irrigation', label: 'Irrigation', labelHi: 'सिंचाई' },
  { id: 'soil', label: 'Soil & Organic', labelHi: 'मृदा एवं जैविक' },
  { id: 'credit', label: 'Low-Interest Credit', labelHi: 'सस्ता कृषि ऋण' },
]

const STATES = [
  'All India',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'Madhya Pradesh',
  'Maharashtra',
  'Rajasthan',
  'Bihar',
  'Gujarat',
  'Karnataka',
  'Tamil Nadu',
  'Kerala',
  'West Bengal',
  'Andhra Pradesh',
]

export default function GovSubsidies() {
  const { farmer } = useAuth()
  const { language } = useLanguage()
  const isHi = language === 'hi'

  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedState, setSelectedState] = useState(farmer?.state || 'All India')
  const [searchQuery, setSearchQuery] = useState('')

  // Interactive Calculator State
  const [calcScheme, setCalcScheme] = useState('smam')
  const [calcLandAcres, setCalcLandAcres] = useState(farmer?.fieldArea || '2.5')
  const [calcFarmerType, setCalcFarmerType] = useState('small') // 'small' | 'general' | 'women'
  const [calcEquipmentCost, setCalcEquipmentCost] = useState('150000') // default ₹1.5 Lakh for rotavator/tiller

  // Filter schemes
  const filteredSchemes = useMemo(() => {
    return SCHEMES.filter((scheme) => {
      const matchCategory = activeCategory === 'all' || scheme.category === activeCategory
      const matchState =
        selectedState === 'All India' ||
        scheme.states.includes('All India') ||
        scheme.states.includes(selectedState)
      const q = searchQuery.toLowerCase().trim()
      const matchQuery =
        !q ||
        scheme.name.toLowerCase().includes(q) ||
        scheme.nameHi.toLowerCase().includes(q) ||
        scheme.summary.toLowerCase().includes(q) ||
        scheme.benefit.toLowerCase().includes(q)
      return matchCategory && matchState && matchQuery
    })
  }, [activeCategory, selectedState, searchQuery])

  // Calculation logic for Subsidy Calculator
  const calculationResult = useMemo(() => {
    const cost = parseFloat(calcEquipmentCost) || 0
    const land = parseFloat(calcLandAcres) || 0

    if (calcScheme === 'smam') {
      const rate = calcFarmerType === 'women' || calcFarmerType === 'small' ? 0.5 : 0.4
      const subsidy = Math.round(cost * rate)
      const outOfPocket = Math.round(cost - subsidy)
      return {
        schemeTitle: isHi ? 'कृषि यंत्रीकरण (SMAM)' : 'Farm Mechanization (SMAM)',
        rateLabel: `${Math.round(rate * 100)}%`,
        subsidyAmount: subsidy,
        outOfPocket,
        note: isHi
          ? 'अधिकतम अनुदान सीमा ₹1,50,000 प्रति यंत्र लागू होती है।'
          : 'Capped as per official district agricultural department guidelines.',
      }
    }

    if (calcScheme === 'pmksy') {
      const perAcreApprox = 45000
      const totalCost = Math.round(land * perAcreApprox)
      const rate = calcFarmerType === 'small' || calcFarmerType === 'women' ? 0.55 : 0.45
      const subsidy = Math.round(totalCost * rate)
      const outOfPocket = Math.round(totalCost - subsidy)
      return {
        schemeTitle: isHi ? 'सूक्ष्म सिंचाई (PMKSY)' : 'Micro Irrigation (PMKSY)',
        rateLabel: `${Math.round(rate * 100)}%`,
        subsidyAmount: subsidy,
        outOfPocket,
        note: isHi
          ? 'ड्रिप व स्प्रिंकलर सिस्टम पर प्रति एकड़ अनुमानित लागत ₹45,000 के आधार पर।'
          : 'Estimated baseline cost of ₹45,000/acre for complete drip/sprinkler system.',
      }
    }

    if (calcScheme === 'pm-kisan') {
      return {
        schemeTitle: isHi ? 'पीएम-किसान (PM-KISAN)' : 'PM-KISAN Income Support',
        rateLabel: '100% DBT',
        subsidyAmount: 6000,
        outOfPocket: 0,
        note: isHi
          ? 'प्रत्येक 4 माह में ₹2,000 की 3 समान किस्तों में बैंक खाते में।'
          : 'Transferred in 3 equal installments of ₹2,000 every four months.',
      }
    }

    // Default / PMFBY
    const insuredValue = Math.round(land * 35000)
    const farmerPremium = Math.round(insuredValue * 0.02)
    const govtShare = Math.round(insuredValue * 0.12)
    return {
      schemeTitle: isHi ? 'फसल बीमा (PMFBY)' : 'Crop Insurance (PMFBY)',
      rateLabel: '2% Premium Only',
      subsidyAmount: govtShare,
      outOfPocket: farmerPremium,
      note: isHi
        ? 'किसान मात्र 2% खरीफ प्रीमियम देगा, शेष 85-90% प्रीमियम केंद्र व राज्य सरकार भरेगी।'
        : 'Farmer pays 2% Kharif premium; government subsidizes the rest of total actuarial rate.',
    }
  }, [calcScheme, calcEquipmentCost, calcLandAcres, calcFarmerType, isHi])

  return (
    <div className="space-y-8 pb-12">
      {/* ── Top Hero Header (Matching Agricultural Theme) ───────── */}
      <div className="rounded-3xl bg-gradient-to-r from-[#215A42] via-[#285E48] to-[#1E4837] text-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-bold text-[#A7C4A0] backdrop-blur-xs border border-white/10">
            <Landmark size={14} />
            <span>{isHi ? 'सरकारी कृषि योजनाएं एवं सब्सिडी' : 'Government Welfare Schemes & Subsidies'}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            {isHi ? 'सरकारी योजनाओं व अनुदान का लाभ उठाएं' : 'Agricultural Subsidies & Welfare Schemes'}
          </h1>

          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            {isHi
              ? 'केंद्र और राज्य सरकार की प्रमुख योजनाओं, सब्सिडी दरों, पात्रता नियमों की जानकारी प्राप्त करें और सीधे आधिकारिक पोर्टल से आवेदन करें।'
              : 'Explore verified Indian government agricultural subsidies, direct financial income support, subsidized crop insurance, and equipment purchase grants.'}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-white/90">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-[#8CB63D]" />
              {isHi ? '100% सत्यापित सरकारी पोर्टल' : '100% Official Govt Portals'}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-[#8CB63D]" />
              {isHi ? 'प्रत्यक्ष लाभ अंतरण (DBT)' : 'Direct Benefit Transfer (DBT)'}
            </span>
            <span className="flex items-center gap-1.5">
              <PhoneCall size={15} className="text-[#8CB63D]" />
              {isHi ? 'टोल-फ्री हेल्पलाइन: 1800-180-1551' : 'Toll-Free Helpline: 1800-180-1551'}
            </span>
          </div>
        </div>

        {/* Decorative corner icon */}
        <div className="absolute right-4 bottom-2 opacity-10 pointer-events-none hidden md:block">
          <Building2 size={240} />
        </div>
      </div>

      {/* ── Search & Filter Controls Bar ────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5ECE7] shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search bar */}
          <div className="md:col-span-7 relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#607366]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? 'योजना का नाम, कीवर्ड या लाभ खोजें…' : 'Search schemes by name, keyword or benefit…'}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5ECE7] bg-[#F7FAF7] text-sm text-[#1B2A22] placeholder-[#8FA195] focus:outline-none focus:border-[#285E48] focus:bg-white transition"
            />
          </div>

          {/* State selector */}
          <div className="md:col-span-5 flex items-center gap-2">
            <span className="text-xs font-bold text-[#607366] shrink-0">
              {isHi ? 'राज्य चुनें:' : 'State:'}
            </span>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] bg-[#F7FAF7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48] transition cursor-pointer"
            >
              {STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#285E48] text-white shadow-xs'
                    : 'bg-[#F2F7F2] text-[#3D5245] hover:bg-[#E5EFE7]'
                }`}
              >
                {isHi ? cat.labelHi : cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Interactive Subsidy Calculator Card ─────────────────── */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FAF8F5] via-white to-[#F2F7F2] border border-[#E5ECE7] p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-[#E5ECE7]">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#285E48] text-white shadow-xs">
              <Calculator size={20} />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#1B2A22]">
                {isHi ? 'सब्सिडी एवं अनुदान कैलकुलेटर' : 'Interactive Subsidy & Benefit Calculator'}
              </h2>
              <p className="text-xs text-[#607366]">
                {isHi
                  ? 'अपनी जमीन के आकार और योजना के अनुसार सरकारी अनुदान की गणना करें'
                  : 'Estimate your eligible government financial grant based on field size and equipment cost'}
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF5EC] text-[11px] font-bold text-[#285E48]">
            <Sparkles size={13} />
            {isHi ? 'तत्काल परिणाम' : 'Instant Estimation'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
          {/* Inputs */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1.5">
                  {isHi ? 'योजना चुनें' : 'Select Scheme'}
                </label>
                <select
                  value={calcScheme}
                  onChange={(e) => setCalcScheme(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] bg-white text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                >
                  <option value="smam">SMAM — Farm Machinery (40%-50%)</option>
                  <option value="pmksy">PMKSY — Drip/Sprinkler Irrigation (45%-55%)</option>
                  <option value="pm-kisan">PM-KISAN — Direct Income Support (₹6,000)</option>
                  <option value="pmfby">PMFBY — Crop Insurance (2% Premium)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1.5">
                  {isHi ? 'किसान श्रेणी' : 'Farmer Category'}
                </label>
                <select
                  value={calcFarmerType}
                  onChange={(e) => setCalcFarmerType(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] bg-white text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                >
                  <option value="small">{isHi ? 'लघु एवं सीमांत किसान (<= 5 एकड़)' : 'Small & Marginal (<= 5 Acres)'}</option>
                  <option value="women">{isHi ? 'महिला किसान (विशेष 50-55% छूट)' : 'Women Farmer (Priority 50-55%)'}</option>
                  <option value="general">{isHi ? 'सामान्य / बड़ा किसान (> 5 एकड़)' : 'General / Large Farmer (> 5 Acres)'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1.5">
                  {isHi ? 'खेत का क्षेत्रफल (एकड़)' : 'Field Area (Acres)'}
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={calcLandAcres}
                  onChange={(e) => setCalcLandAcres(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] bg-white text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              {calcScheme === 'smam' && (
                <div>
                  <label className="block text-xs font-bold text-[#3D5245] mb-1.5">
                    {isHi ? 'यंत्र / उपकरण की कुल लागत (₹)' : 'Equipment Retail Price (₹)'}
                  </label>
                  <input
                    type="number"
                    step="5000"
                    value={calcEquipmentCost}
                    onChange={(e) => setCalcEquipmentCost(e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] bg-white text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="lg:col-span-5 rounded-2xl bg-[#285E48] text-white p-5 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/15">
                <span className="text-xs font-bold text-[#A7C4A0] uppercase tracking-wider">
                  {calculationResult.schemeTitle}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#8CB63D] text-[#1B2A22] text-[10px] font-black">
                  {calculationResult.rateLabel}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <span className="text-[11px] text-white/75 font-semibold">
                    {isHi ? 'अनुमानित सरकारी अनुदान (सब्सिडी):' : 'Estimated Government Grant:'}
                  </span>
                  <p className="text-2xl sm:text-3xl font-black text-[#8CB63D] mt-0.5">
                    ₹{calculationResult.subsidyAmount.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-white/80">{isHi ? 'किसान का अंशदान:' : 'Farmer Out-of-Pocket:'}</span>
                  <span className="font-extrabold text-white text-sm">
                    ₹{calculationResult.outOfPocket.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/15 text-[11px] text-white/80">
              <p>{calculationResult.note}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Schemes List Cards Grid ─────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1B2A22]">
            {isHi ? 'सत्यापित कृषि योजनाएं' : 'Verified Government Schemes'}
            <span className="ml-2 text-xs font-bold text-[#607366]">({filteredSchemes.length})</span>
          </h2>
          <span className="text-xs text-[#607366]">
            {isHi ? 'प्रत्यक्ष आवेदन लिंक उपलब्ध' : 'Direct application links available'}
          </span>
        </div>

        {filteredSchemes.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center border border-[#E5ECE7] space-y-3">
            <HelpCircle size={40} className="mx-auto text-[#8FA195]" />
            <p className="text-base font-bold text-[#1B2A22]">
              {isHi ? 'कोई योजना नहीं मिली' : 'No schemes match your filter criteria'}
            </p>
            <p className="text-xs text-[#607366]">
              {isHi ? 'कृपया अन्य श्रेणी या "All India" राज्य चुनकर पुनः प्रयास करें।' : 'Try resetting your search query or selecting "All India".'}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all')
                setSelectedState('All India')
                setSearchQuery('')
              }}
              className="px-4 py-2 rounded-xl bg-[#285E48] text-white text-xs font-bold"
            >
              {isHi ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredSchemes.map((scheme) => (
              <div
                key={scheme.id}
                className="rounded-3xl bg-white border border-[#E5ECE7] p-6 shadow-xs hover:border-[#8CB63D] transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <span className="px-3 py-1 rounded-full bg-[#EAF5EC] text-[#285E48] text-[10px] font-extrabold uppercase tracking-wide">
                      {isHi ? scheme.categoryLabelHi : scheme.categoryLabel}
                    </span>
                    <span className="text-[10px] font-bold text-[#607366] bg-[#F7FAF7] px-2.5 py-1 rounded-md border border-[#E5ECE7]">
                      {isHi ? scheme.badgeHi : scheme.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-black text-[#1B2A22] leading-snug">
                      {isHi ? scheme.nameHi : scheme.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[#285E48] mt-0.5">
                      {isHi ? scheme.ministryHi : scheme.ministry}
                    </p>
                  </div>

                  {/* Benefit Highlight Box */}
                  <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EBE5DB] flex items-center gap-2.5 text-xs font-extrabold text-[#785E2F]">
                    <Coins size={18} className="text-[#8CB63D] shrink-0" />
                    <span>{isHi ? scheme.benefitHi : scheme.benefit}</span>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-[#607366] leading-relaxed">
                    {isHi ? scheme.summaryHi : scheme.summary}
                  </p>

                  {/* Eligibility list */}
                  <div className="space-y-1.5 pt-2 border-t border-[#E5ECE7]">
                    <p className="text-[11px] font-extrabold text-[#1B2A22] uppercase tracking-wide">
                      {isHi ? 'पात्रता:' : 'Eligibility:'}
                    </p>
                    <ul className="space-y-1 text-xs text-[#3D5245]">
                      {(isHi ? scheme.eligibilityHi : scheme.eligibility).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 size={13} className="text-[#285E48] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Documents required */}
                  <div className="space-y-1 pt-1">
                    <p className="text-[11px] font-extrabold text-[#1B2A22] uppercase tracking-wide">
                      {isHi ? 'आवश्यक दस्तावेज़:' : 'Documents Required:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(isHi ? scheme.documentsHi : scheme.documents).map((doc, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#F2F7F2] text-[#285E48] px-2.5 py-0.5 rounded-full"
                        >
                          <FileText size={10} />
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action Button */}
                <div className="pt-3 border-t border-[#E5ECE7] flex items-center justify-between">
                  <span className="text-[11px] text-[#607366] font-medium">
                    {scheme.portalName}
                  </span>
                  <a
                    href={scheme.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs font-bold shadow-xs transition"
                  >
                    <span>{isHi ? 'आधिकारिक पोर्टल पर आवेदन करें' : 'Apply Online'}</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Helpline & Grievance Banner ─────────────────────────── */}
      <div className="rounded-2xl bg-[#FAF8F5] border border-[#EBE5DB] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#285E48] text-white shrink-0">
            <PhoneCall size={22} />
          </span>
          <div>
            <h4 className="text-sm font-extrabold text-[#1B2A22]">
              {isHi ? 'किसान कॉल सेंटर 24x7 टोल-फ्री राष्ट्रीय हेल्पलाइन' : 'Kisan Call Centre 24x7 Toll-Free National Helpline'}
            </h4>
            <p className="text-xs text-[#607366] mt-0.5">
              {isHi
                ? 'योजनाओं, सब्सिडी स्थिति या कृषि समस्याओं के समाधान हेतु तुरंत 1800-180-1551 पर कॉल करें।'
                : 'Dial 1800-180-1551 to speak directly with an agricultural officer in your regional language.'}
            </p>
          </div>
        </div>

        <a
          href="tel:18001801551"
          className="shrink-0 px-5 py-2.5 rounded-xl bg-[#285E48] text-white text-xs font-bold hover:bg-[#1E4837] transition flex items-center gap-2 shadow-xs"
        >
          <PhoneCall size={14} />
          <span>1800-180-1551</span>
        </a>
      </div>
    </div>
  )
}

