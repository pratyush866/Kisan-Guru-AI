/**
 * CropProfitEngine.js — Core AI Decision Engine for Kisan Guru AI
 * Focus:
 * 1. Kaun si fasal lagayein (Which crop to grow based on highest market rate)
 * 2. Kab lagayein (When to sow - sowing window & timeline)
 * 3. Kaise lagayein (How to grow - land prep, seeds, fertilizer, irrigation)
 * 4. Kis mausam mein kya hota hai (Weather impact, temperature & season rules)
 * 5. Kis product ka rate zyada hai (Market rate & profit calculation per acre)
 */

export class CropProfitEngine {
  // Comprehensive Agronomic Knowledge Base for Indian Farming
  static CROP_DATABASE = {
    // ══════════════════════════════════════════════════════════════
    // RABI (ठंड की फसलें — अक्टूबर से मार्च)
    // ══════════════════════════════════════════════════════════════
    sarson: {
      id: 'sarson',
      name: 'सरसों (Mustard)',
      season: 'rabi',
      seasonHindi: 'ठंड (रबी)',
      waterNeed: 'low',
      waterNeedHindi: 'कम पानी (1-2 सिंचाई)',
      soil: ['loam', 'alluvial', 'sandy', 'black'],
      soilHindi: 'दोमट, बलुई दोमट, काली मिट्टी',
      mandiRate: 5650,
      rateRange: '₹5,200 - ₹6,000 / क्विंटल',
      profitRating: 'SUPER_HIGH',
      profitBadge: '🥇 सबसे ज्यादा मुनाफा',
      estYieldPerAcre: '8 - 10 क्विंटल',
      estCostPerAcre: 8000,
      estGrossPerAcre: 50000,
      estNetProfitPerAcre: 42000,
      durationDays: '110 - 125 दिन',
      sowingWindow: '15 अक्टूबर से 10 नवंबर (Best Time)',
      harvestWindow: 'फरवरी अंत से मार्च',
      bestVarieties: 'पूसा सरसों-28, आरएच-749, पायनियर 45S46, गिरिराज',
      whyRecommended: 'मंडी में तेल की भारी मांग, कम पानी और कम लागत में बंपर मुनाफा!',
      
      // KAB LAGAYEIN
      whenToGrow: {
        idealMonth: 'अक्टूबर - नवंबर',
        idealTemp: '15°C से 25°C तापमान बुआई के लिए सबसे उत्तम है।',
        warningLate: '15 नवंबर के बाद बुआई करने पर माहू (चेपा) कीड़े का प्रकोप बढ़ जाता है और पैदावार घटती है।'
      },

      // KAISE LAGAYEIN (STEP BY STEP)
      howToGrow: {
        landPrep: '2-3 बार गहरी जुताई करें। पाटा चलाकर मिट्टी को भुरभुरा और समतल बनाएं। खेत में पर्याप्त नमी जरूरी है।',
        seedRate: '1.5 से 2 किलो बीज प्रति एकड़। बीज को कार्बेन्डाजिम (2 ग्राम/किग्रा) से उपचारित जरूर करें।',
        spacing: 'कतार से कतार 30-45 सेमी और पौधे से पौधा 10-15 सेमी रखें। गहराई 2-3 सेमी से ज्यादा न रखें।',
        fertilizer: 'बुआई के समय: DAP 50 किग्रा + पोटाश 20 किग्रा + सल्फर 10 किग्रा प्रति एकड़। पहली सिंचाई पर 35 किग्रा यूरिया डालें।',
        irrigation: 'पहला पानी: बुआई के 30-35 दिन बाद (फूल आने से पहले)। दूसरा पानी: दाना भरते समय (60-70 दिन पर)।'
      },

      // KIS MAUSAM MEIN KYA HOTA HAI
      weatherImpact: {
        coldTolerance: 'ठंड और हल्की ठंडक सरसों के लिए वरदान है, तेल की मात्रा बढ़ती है।',
        frostAlert: 'पाले (Frost) का खतरा: जनवरी में जब तापमान 2°C से नीचे जाए, तो खेत के किनारों पर धुआं करें या हल्की सिंचाई करें।',
        rainAlert: 'पकते समय तेज बारिश या ओलावृष्टि से फलियां झड़ सकती हैं।'
      }
    },

    lahsun: {
      id: 'lahsun',
      name: 'लहसुन (Garlic)',
      season: 'rabi',
      seasonHindi: 'ठंड (रबी)',
      waterNeed: 'medium',
      waterNeedHindi: 'सामान्य पानी (5-6 सिंचाई)',
      soil: ['loam', 'alluvial', 'black'],
      soilHindi: 'उपजाऊ दोमट, भारी दोमट',
      mandiRate: 9000,
      rateRange: '₹8,000 - ₹14,000 / क्विंटल',
      profitRating: 'MEGA_HIGH',
      profitBadge: '💎 रिकॉर्ड मुनाफा फसल',
      estYieldPerAcre: '35 - 45 क्विंटल',
      estCostPerAcre: 35000,
      estGrossPerAcre: 150000,
      estNetProfitPerAcre: 115000,
      durationDays: '130 - 150 दिन',
      sowingWindow: 'अक्टूबर से नवंबर मध्य',
      harvestWindow: 'मार्च से अप्रैल',
      bestVarieties: 'जी-282 (यमुना सफेद-3), एग्रीफाउंड व्हाइट (G-41), भीमा पर्पल',
      whyRecommended: 'मंडी में लहसुन के रेट पूरे साल ऊंचे रहते हैं। थोड़ी मेहनत में लाखों की कमाई!',

      whenToGrow: {
        idealMonth: 'अक्टूबर का महीना सर्वोत्तम',
        idealTemp: 'कंद बनते समय 20-25°C तापमान और शुष्क वातावरण चाहिए।'
      },

      howToGrow: {
        landPrep: 'खेत में 4-5 ट्रॉली सड़ी गोबर की खाद डालें। 3 बार जुताई करके क्यारियां बनाएं।',
        seedRate: '200 से 250 किलो स्वस्थ कलियां प्रति एकड़।',
        spacing: 'कतार से कतार 15 सेमी, कली से कली 8-10 सेमी। कलियों को 3-4 सेमी गहराई में सीधा लगाएं।',
        fertilizer: 'DAP 60 किग्रा, पोटाश 40 किग्रा, सल्फर 15 किग्रा बुआई पर। 30 और 60 दिन पर 25-25 किग्रा यूरिया दें।',
        irrigation: 'बुआई के तुरंत बाद हल्का पानी दें। बाद में 10-15 दिन के अंतराल पर सिंचाई करते रहें।'
      },

      weatherImpact: {
        coldTolerance: 'शुरुआती ठंड कंद विकास के लिए बहुत अच्छी है।',
        rainAlert: 'खेत में पानी जमा न होने दें, नहीं तो कंद सड़ सकते हैं।'
      }
    },

    matar: {
      id: 'matar',
      name: 'अगेती हरी मटर (Green Peas)',
      season: 'rabi',
      seasonHindi: 'ठंड (शुरुआती रबी)',
      waterNeed: 'low',
      waterNeedHindi: 'कम पानी (2-3 सिंचाई)',
      soil: ['loam', 'alluvial', 'sandy'],
      soilHindi: 'दोमट, बलुई दोमट',
      mandiRate: 4200,
      rateRange: '₹3,500 - ₹5,000 / क्विंटल',
      profitRating: 'SUPER_HIGH',
      profitBadge: '⚡ 60 दिन में झटपट पैसा',
      estYieldPerAcre: '30 - 40 क्विंटल (हरी फली)',
      estCostPerAcre: 15000,
      estGrossPerAcre: 70000,
      estNetProfitPerAcre: 55000,
      durationDays: '60 - 75 दिन (बहुत कम समय)',
      sowingWindow: '15 सितंबर से 20 अक्टूबर (अगेती)',
      harvestWindow: 'नवंबर मध्य से दिसंबर',
      bestVarieties: 'काशी मुक्ति, आजाद मटर-1, अर्केल, पीएसएम-3',
      whyRecommended: 'सिर्फ 2 महीने में खेत खाली! मंडी में अगेती मटर सबसे महंगी बिकती है। इसके बाद गेहूं भी लगा सकते हैं!',

      whenToGrow: {
        idealMonth: 'सितंबर अंत से अक्टूबर',
        idealTemp: '18°C से 22°C तापमान अनुकूल है।'
      },

      howToGrow: {
        landPrep: 'अच्छी जल निकासी वाली जमीन तैयार करें। ट्राइकोडर्मा से मिट्टी उपचारित करें।',
        seedRate: '35 से 40 किलो बीज प्रति एकड़। राइजोबियम कल्चर से बीज उपचारित करें।',
        spacing: 'कतार से कतार 30 सेमी, पौधे से पौधा 7-10 सेमी।',
        fertilizer: 'DAP 40 किग्रा + पोटाश 20 किग्रा बुआई पर। मटर दलहन है, इसलिए यूरिया बहुत कम (15 किग्रा) चाहिए।',
        irrigation: 'पहली सिंचाई फूल आने से पहले (25-30 दिन), दूसरी सिंचाई फली बनते समय।'
      },

      weatherImpact: {
        coldTolerance: 'फूल आते समय तेज ठंड या पाले से फलियों में दाना नहीं भरता। हल्की सिंचाई से बचाएं।'
      }
    },

    gehu: {
      id: 'gehu',
      name: 'गेहूं (Wheat)',
      season: 'rabi',
      seasonHindi: 'ठंड (रबी मुख्य)',
      waterNeed: 'medium',
      waterNeedHindi: 'सामान्य पानी (4-5 सिंचाई)',
      soil: ['loam', 'alluvial', 'clay', 'black'],
      soilHindi: 'दोमट, भारी दोमट, चिकनी दोमट',
      mandiRate: 2350,
      rateRange: '₹2,275 (MSP) - ₹2,600 / क्विंटल',
      profitRating: 'STABLE',
      profitBadge: '🛡️ सुरक्षित व पक्का भाव',
      estYieldPerAcre: '18 - 22 क्विंटल',
      estCostPerAcre: 12000,
      estGrossPerAcre: 45000,
      estNetProfitPerAcre: 33000,
      durationDays: '120 - 135 दिन',
      sowingWindow: '1 नवंबर से 25 नवंबर (Best), पछेती 15 दिसंबर तक',
      harvestWindow: 'मार्च अंत से अप्रैल',
      bestVarieties: 'DBW-187 (करन वंदना), DBW-303, HD-2967, HD-3226',
      whyRecommended: 'सरकारी खरीद (MSP ₹2275) की पूरी गारंटी, शून्य जोखिम, घर के लिए अनाज भी पक्का।',

      whenToGrow: {
        idealMonth: 'नवंबर (1 से 25 नवंबर)',
        idealTemp: 'बुआई के समय 20-22°C, बढ़वार पर 15-18°C, पकते समय 25°C।'
      },

      howToGrow: {
        landPrep: 'धान की कटाई के बाद रोटावेटर से या हैप्पी सीडर से सीधी बुआई कर सकते हैं।',
        seedRate: 'समय पर बुआई: 40 किग्रा/एकड़। पछेती बुआई: 50 किग्रा/एकड़।',
        spacing: 'कतार से कतार 20 सेमी, गहराई 4-5 सेमी।',
        fertilizer: 'DAP 50 किग्रा + पोटाश 25 किग्रा + जिंक सल्फेट 10 किग्रा बुआई पर। यूरिया 45 किग्रा पहली और दूसरी सिंचाई पर बांटकर दें।',
        irrigation: 'क्रांतिक अवस्थाएं: 1. सीआरआई स्टेज (21 दिन बाद - सबसे जरूरी), 2. कल्ले फूटते समय (45 दिन), 3. गांठ बनते समय (65 दिन), 4. फूल आते समय (85 दिन), 5. दाना भरते समय (105 दिन)।'
      },

      weatherImpact: {
        coldTolerance: 'जितनी अच्छी ठंड पड़ेगी, गेहूं के कल्ले उतने ज्यादा फूटेंगे।',
        rainAlert: 'मार्च में तेज हवा के साथ बारिश से गेहूं गिर (Lodging) सकता है, इसलिए दाना भरते समय हवा देख कर ही पानी दें।'
      }
    },

    chana: {
      id: 'chana',
      name: 'चना (Gram / Chickpea)',
      season: 'rabi',
      seasonHindi: 'ठंड (रबी)',
      waterNeed: 'low',
      waterNeedHindi: 'बहुत कम पानी (1-2 सिंचाई)',
      soil: ['loam', 'sandy', 'black'],
      soilHindi: 'हल्की दोमट, काली मिट्टी',
      mandiRate: 5440,
      rateRange: '₹5,300 - ₹5,800 / क्विंटल',
      profitRating: 'HIGH',
      profitBadge: '💧 कम पानी में बड़ा मुनाफा',
      estYieldPerAcre: '8 - 10 क्विंटल',
      estCostPerAcre: 7000,
      estGrossPerAcre: 46000,
      estNetProfitPerAcre: 39000,
      durationDays: '105 - 120 दिन',
      sowingWindow: '15 अक्टूबर से 15 नवंबर',
      harvestWindow: 'फरवरी - मार्च',
      bestVarieties: 'पूसा-362, जाकी-9218, विजय, पूसा चमत्कार (काबुली)',
      whyRecommended: 'अगर आपके पास सिंचाई के लिए पानी कम है, तो चना सबसे बेस्ट फसल है। MSP ₹5,440 पक्का है!',

      whenToGrow: {
        idealMonth: 'अक्टूबर मध्य से नवंबर',
        idealTemp: '15°C से 25°C।'
      },

      howToGrow: {
        landPrep: 'ज्यादा बारीक जुताई न करें, ढेलेदार मिट्टी चने के लिए अच्छी मानी जाती है।',
        seedRate: 'देसी चना: 25-30 किग्रा/एकड़। काबुली चना: 40-45 किग्रा/एकड़।',
        spacing: 'कतार से कतार 30 सेमी, गहराई 6-8 सेमी।',
        fertilizer: 'DAP 35 किग्रा + सल्फर 10 किग्रा। यूरिया न डालें (चना हवा से नाइट्रोजन खुद बनाता है)।',
        irrigation: 'फूल आने से पहले 1 पानी (40-45 दिन पर)। फूल आते समय पानी बिल्कुल न दें, फूल झड़ जाएंगे।'
      },

      weatherImpact: {
        coldTolerance: 'फूल आने के समय बादल छाए रहने से इल्ली (कटवर्म) का प्रकोप हो सकता है।'
      }
    },

    // ══════════════════════════════════════════════════════════════
    // KHARIF (बारिश की फसलें — जून से अक्टूबर)
    // ══════════════════════════════════════════════════════════════
    dhaan_basmati: {
      id: 'dhaan_basmati',
      name: 'बासमती धान (Basmati Rice)',
      season: 'kharif',
      seasonHindi: 'बारिश (खरीफ)',
      waterNeed: 'high',
      waterNeedHindi: 'भरपूर पानी (नहर या ट्यूबवेल)',
      soil: ['clay', 'loam', 'alluvial'],
      soilHindi: 'चिकनी दोमट, भारी मिट्टी',
      mandiRate: 3800,
      rateRange: '₹3,400 - ₹4,400 / क्विंटल',
      profitRating: 'SUPER_HIGH',
      profitBadge: '🌾 प्रीमियम भाव बासमती',
      estYieldPerAcre: '18 - 22 क्विंटल',
      estCostPerAcre: 18000,
      estGrossPerAcre: 76000,
      estNetProfitPerAcre: 58000,
      durationDays: '125 - 140 दिन',
      sowingWindow: 'नर्सरी: मई अंत से जून। रोपाई: जुलाई',
      harvestWindow: 'अक्टूबर - नवंबर',
      bestVarieties: 'पूसा बासमती 1121, पूसा बासमती 1509, पूसा बासमती 1718, बासमती 370',
      whyRecommended: 'सामान्य धान (MSP ₹2300) की तुलना में बासमती ₹3500-₹4200 बिकता है। प्रति एकड़ ₹25,000 ज्यादा कमाई!',

      whenToGrow: {
        idealMonth: 'जून में नर्सरी, जुलाई में रोपाई',
        idealTemp: '25°C से 35°C तापमान और तेज धूप।'
      },

      howToGrow: {
        landPrep: 'खेत में पानी भरकर 2-3 बार लेह (कद्दू/Puddling) करें ताकि पानी रिसना रुके।',
        seedRate: 'नर्सरी के लिए 5-6 किग्रा बीज प्रति एकड़।',
        spacing: 'पंक्ति से पंक्ति 20 सेमी, पौधे से पौधा 15 सेमी (2-3 पौधे प्रति थान)।',
        fertilizer: 'DAP 45 किग्रा + पोटाश 25 किग्रा + जिंक सल्फेट 10 किग्रा रोपाई के समय। यूरिया 30-30 किग्रा दो बार डालें।',
        irrigation: 'रोपाई के पहले 15 दिन खेत में 3-5 सेमी पानी खड़ा रखें। बाद में गीला-सूखा करके पानी दें।'
      },

      weatherImpact: {
        rainAlert: 'शुरुआती बारिश धान के लिए अमृत है, लेकिन कटाई के समय बेमौसम बारिश से दाना काला पड़ सकता है।'
      }
    },

    moong: {
      id: 'moong',
      name: 'मूंग (Green Gram)',
      season: 'kharif',
      seasonHindi: 'खरीफ / जायद',
      waterNeed: 'low',
      waterNeedHindi: 'कम पानी (2 सिंचाई)',
      soil: ['loam', 'alluvial', 'sandy'],
      soilHindi: 'दोमट, बलुई दोमट',
      mandiRate: 8558,
      rateRange: '₹8,000 - ₹8,800 / क्विंटल (MSP ₹8,558)',
      profitRating: 'SUPER_HIGH',
      profitBadge: '💰 सबसे ऊंचा MSP रेट',
      estYieldPerAcre: '5 - 6 क्विंटल',
      estCostPerAcre: 6000,
      estGrossPerAcre: 45000,
      estNetProfitPerAcre: 39000,
      durationDays: '60 - 65 दिन (सुपर फास्ट)',
      sowingWindow: 'खरीफ: जुलाई पहला पखवाड़ा। जायद: मार्च-अप्रैल',
      harvestWindow: 'खरीफ: सितंबर। जायद: मई-जून',
      bestVarieties: 'आईपीएम 205-7 (विराट), शिखा, पूसा विशाल, सम्राट',
      whyRecommended: 'दालों में सबसे ज्यादा MSP ₹8,558 प्रति क्विंटल! सिर्फ 60 दिन में तैयार और जमीन की उपजाऊ शक्ति भी बढ़ाती है।',

      whenToGrow: {
        idealMonth: 'जुलाई (खरीफ) या मार्च (जायद)',
        idealTemp: '25°C से 35°C।'
      },

      howToGrow: {
        landPrep: '1-2 जुताई के बाद पाटा लगाएं। खेत में जलभराव बिल्कुल नहीं होना चाहिए।',
        seedRate: 'खरीफ: 8-10 किग्रा/एकड़। जायद: 10-12 किग्रा/एकड़। राइजोबियम से उपचारित करें।',
        spacing: 'कतार से कतार 30 सेमी, पौधे से पौधा 10 सेमी।',
        fertilizer: 'DAP 30 किग्रा + सल्फर 8 किग्रा। यूरिया न डालें।',
        irrigation: 'खरीफ में बारिश पर निर्भर। जायद में 15-20 दिन के अंतराल पर 2-3 हल्की सिंचाई।'
      },

      weatherImpact: {
        rainAlert: 'पकते समय लगातार बारिश से फलियों में दाना अंकुरित हो सकता है, इसलिए तुरंत तुड़ाई करें।'
      }
    },

    soybean: {
      id: 'soybean',
      name: 'सोयाबीन (Soybean)',
      season: 'kharif',
      seasonHindi: 'बारिश (खरीफ)',
      waterNeed: 'medium',
      waterNeedHindi: 'मध्यम पानी (बारिश आधारित)',
      soil: ['black', 'loam'],
      soilHindi: 'काली मिट्टी, दोमट मिट्टी',
      mandiRate: 4600,
      rateRange: '₹4,500 - ₹5,100 / क्विंटल',
      profitRating: 'HIGH',
      profitBadge: '🫘 काली मिट्टी का सोना',
      estYieldPerAcre: '8 - 10 क्विंटल',
      estCostPerAcre: 8500,
      estGrossPerAcre: 43000,
      estNetProfitPerAcre: 34500,
      durationDays: '90 - 100 दिन',
      sowingWindow: '20 जून से 10 जुलाई (मानसून आने पर)',
      harvestWindow: 'अक्टूबर',
      bestVarieties: 'जेएस 20-34, जेएस 95-60, एनआरसी 37, आरवीएस 2001-4',
      whyRecommended: 'मध्य प्रदेश, महाराष्ट्र, राजस्थान के लिए सबसे भरोसेमंद नकदी फसल।',

      whenToGrow: {
        idealMonth: 'मानसून की पहली अच्छी बारिश (100 मिमी) के बाद',
        idealTemp: '22°C से 30°C।'
      },

      howToGrow: {
        landPrep: 'गहरी जुताई करें ताकि बारिश का पानी सोखे। ढलान की विपरीत दिशा में मेड़ बनाएं।',
        seedRate: '30 से 35 किग्रा प्रति एकड़। अंकुरण 70% से ज्यादा होना चाहिए।',
        spacing: 'पंक्ति से पंक्ति 45 सेमी, गहराई 3-4 सेमी।',
        fertilizer: 'DAP 40 किग्रा + पोटाश 20 किग्रा + सल्फर 10 किग्रा बुआई के समय।',
        irrigation: 'अगर बारिश में 15-20 दिन का सूखा पड़े (Dry Spell), तो फली बनते समय 1 जीवनरक्षक सिंचाई जरूर दें।'
      },

      weatherImpact: {
        rainAlert: 'बुआई के तुरंत बाद भारी बारिश होने पर बीज सड़ सकता है, इसलिए मौसम देखकर ही बोएं।'
      }
    },

    // ══════════════════════════════════════════════════════════════
    // ZAID (गर्मी की फसलें — मार्च से जून)
    // ══════════════════════════════════════════════════════════════
    tarbooz: {
      id: 'tarbooz',
      name: 'तरबूज व खरबूजा (Watermelon / Melon)',
      season: 'zaid',
      seasonHindi: 'गर्मी (जायद)',
      waterNeed: 'medium',
      waterNeedHindi: 'हल्की सिंचाई (ड्रिप बेस्ट)',
      soil: ['sandy', 'loam', 'alluvial'],
      soilHindi: 'बलुई दोमट, नदी कछार',
      mandiRate: 1800,
      rateRange: '₹1,400 - ₹2,500 / क्विंटल',
      profitRating: 'MEGA_HIGH',
      profitBadge: '🍉 गर्मी में बंपर कैश',
      estYieldPerAcre: '150 - 200 क्विंटल',
      estCostPerAcre: 30000,
      estGrossPerAcre: 150000,
      estNetProfitPerAcre: 120000,
      durationDays: '75 - 85 दिन',
      sowingWindow: '15 फरवरी से 20 मार्च',
      harvestWindow: 'अप्रैल अंत से जून',
      bestVarieties: 'मैक्स (काला तरबूज), सागर किंग, किरण, दुर्गापुर मीठा',
      whyRecommended: 'गेहूं कटने के तुरंत बाद या खाली खेत में 75 दिन में ₹1 लाख से ज्यादा का शुद्ध मुनाफा!',

      whenToGrow: {
        idealMonth: 'फरवरी - मार्च',
        idealTemp: '25°C से 35°C (गर्मी में मिठास बढ़ती है)।'
      },

      howToGrow: {
        landPrep: 'खेत में नालियां बनाएं या ड्रिप + मल्चिंग पेपर बिछाएं।',
        seedRate: 'हाइब्रिड बीज: 350-400 ग्राम प्रति एकड़।',
        spacing: 'नाली से नाली 6-8 फीट, पौधे से पौधा 2 फीट।',
        fertilizer: '19:19:19 और 0:52:34 का ड्रिप से फर्टिगेशन सबसे अच्छा रहता है।',
        irrigation: 'गर्मी में 4-5 दिन के अंतराल पर हल्का पानी दें। फल पकते समय पानी कम कर दें ताकि मिठास बढ़े।'
      },

      weatherImpact: {
        coldTolerance: 'ठंड बिल्कुल सहन नहीं कर सकता। तापमान 15°C से ऊपर होने पर ही बोएं।',
        rainAlert: 'फल पकते समय बारिश होने पर तरबूज फटने लगते हैं।'
      }
    },

    bhindi: {
      id: 'bhindi',
      name: 'गर्मी की भिंडी (Summer Okra)',
      season: 'zaid',
      seasonHindi: 'गर्मी (जायद)',
      waterNeed: 'medium',
      waterNeedHindi: 'नियमित हल्का पानी',
      soil: ['loam', 'alluvial', 'black'],
      soilHindi: 'दोमट, बलुई दोमट',
      mandiRate: 3200,
      rateRange: '₹2,500 - ₹4,500 / क्विंटल',
      profitRating: 'HIGH',
      profitBadge: '🥬 हर हफ्ते नकद कमाई',
      estYieldPerAcre: '40 - 50 क्विंटल',
      estCostPerAcre: 20000,
      estGrossPerAcre: 85000,
      estNetProfitPerAcre: 65000,
      durationDays: '45 दिन में शुरू, 90 दिन तक तुड़ाई',
      sowingWindow: '15 फरवरी से 25 मार्च',
      harvestWindow: 'अप्रैल से जून लगातार',
      bestVarieties: 'राधिका, सिंघम, वीएनआर 999, पूसा ए-4',
      whyRecommended: 'गर्मी में हरी सब्जियों के भाव आसमान छूते हैं। 45 दिन बाद हर तीसरे दिन तुड़ाई और नकद पैसा!',

      whenToGrow: {
        idealMonth: 'फरवरी अंत से मार्च',
        idealTemp: '25°C से 35°C।'
      },

      howToGrow: {
        landPrep: 'खेत को अच्छी तरह जोतकर मेड़ बनाएं।',
        seedRate: 'गर्मी में 5-6 किग्रा बीज प्रति एकड़ (बीज को 12 घंटे भिगोकर बोएं)।',
        spacing: 'कतार से कतार 30-40 सेमी, पौधे से पौधा 15-20 सेमी।',
        fertilizer: 'DAP 40 किग्रा + पोटाश 20 किग्रा। हर 2 तुड़ाई के बाद थोड़ा यूरिया दें।',
        irrigation: 'गर्मी में 5-7 दिन के अंतराल पर सिंचाई जरूरी है।'
      },

      weatherImpact: {
        heatTolerance: 'तेज गर्मी और लू को आसानी से सह लेती है।'
      }
    }
  };

  /**
   * Automatically detect the current Indian agricultural season based on month
   */
  static getCurrentSeason() {
    const month = new Date().getMonth() + 1; // 1 to 12
    // October (10) to March (3) -> Rabi
    if (month >= 10 || month <= 3) return 'rabi';
    // April (4) to June (6) -> Zaid
    if (month >= 4 && month <= 6) return 'zaid';
    // July (7) to September (9) -> Kharif
    return 'kharif';
  }

  static getSeasonName(seasonKey) {
    const names = {
      rabi: 'ठंड का मौसम (रबी)',
      kharif: 'बारिश का मौसम (खरीफ)',
      zaid: 'गर्मी का मौसम (जायद)'
    };
    return names[seasonKey] || 'वर्तमान मौसम';
  }

  /**
   * Master Recommendation Function:
   * Recommends crops sorted by HIGHEST MARKET PROFITABILITY for the given season, soil & water!
   */
  static recommendBestCrops(filters = {}) {
    const activeSeason = filters.season || this.getCurrentSeason();
    const waterPref = filters.water || 'medium'; // 'low' | 'medium' | 'high'
    const soilType = filters.soil || 'loam'; // 'loam' | 'black' | 'sandy' | 'clay'

    // Filter crops matching season
    let candidateCrops = Object.values(this.CROP_DATABASE).filter(c => {
      // Direct season match or flexible
      if (c.season !== activeSeason && !c.seasonHindi.includes(this.getSeasonShort(activeSeason))) {
        return false;
      }
      return true;
    });

    // If candidate list empty for some reason, fallback to all season crops
    if (candidateCrops.length === 0) {
      candidateCrops = Object.values(this.CROP_DATABASE);
    }

    // Score and Rank crops by Profitability & Match
    candidateCrops.sort((a, b) => {
      let scoreA = a.estNetProfitPerAcre;
      let scoreB = b.estNetProfitPerAcre;

      // Bonus if water requirement matches exactly
      if (a.waterNeed === waterPref) scoreA += 15000;
      if (b.waterNeed === waterPref) scoreB += 15000;

      // Bonus if soil matches
      if (a.soil.includes(soilType)) scoreA += 10000;
      if (b.soil.includes(soilType)) scoreB += 10000;

      return scoreB - scoreA; // Highest net profit first!
    });

    return {
      season: activeSeason,
      seasonTitle: this.getSeasonName(activeSeason),
      topCrop: candidateCrops[0],
      runnerUp: candidateCrops[1] || candidateCrops[0],
      alternative: candidateCrops[2] || candidateCrops[0],
      allRanked: candidateCrops
    };
  }

  static getSeasonShort(seasonKey) {
    if (seasonKey === 'rabi') return 'रबी';
    if (seasonKey === 'kharif') return 'खरीफ';
    return 'जायद';
  }

  /**
   * Get Live Mandi Ranking: Crops sorted strictly by current market rate!
   */
  static getCropsSortedByRate() {
    const list = Object.values(this.CROP_DATABASE);
    return list.sort((a, b) => b.mandiRate - a.mandiRate);
  }

  /**
   * Get specific advice for a crop
   */
  static getCropDetails(cropId) {
    return this.CROP_DATABASE[cropId] || this.CROP_DATABASE.sarson;
  }
}
