import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useState } from 'react'

const languageKey = 'farmguard-language'

const translations = {
  'en': {},
  'hi': {
    'Dashboard': 'डैशबोर्ड',
    'Flood risk map': 'बाढ़ जोखिम मानचित्र',
    'Flood Risk Map': 'बाढ़ जोखिम मानचित्र',
    'Scenario simulator': 'परिदृश्य सिम्युलेटर',
    'Rainfall scenario simulator': 'वर्षा परिदृश्य सिम्युलेटर',
    'Crop advisory': 'फसल सलाह',
    'Risk history': 'जोखिम इतिहास',
    'Model & data info': 'मॉडल और डेटा जानकारी',
    'Model & data information': 'मॉडल और डेटा की जानकारी',
    'Good morning': 'सुप्रभात',
    'Good afternoon': 'शुभ दोपहर',
    'Good evening': 'शुभ संध्या',
    'Good night': 'शुभ रात्रि',
    'A clearer view of your fields, all in one place.': 'आपके खेतों की जानकारी, एक ही जगह पर।',
    'Explore illustrative field-level risk across your demo region.': 'अपने प्रदर्शन क्षेत्र में उदाहरणात्मक खेत-स्तरीय जोखिम देखें।',
    'Explore a hypothetical rainfall input with the backend demo rules.': 'बैकएंड के प्रदर्शन नियमों के साथ काल्पनिक वर्षा इनपुट देखें।',
    'Conservative, crop-specific guidance from the latest demo assessment.': 'नवीनतम प्रदर्शन आकलन पर आधारित सावधान, फसल-विशिष्ट मार्गदर्शन।',
    'Review assessments saved in this installation’s shared prototype database.': 'इस इंस्टॉलेशन के साझा प्रोटोटाइप डेटाबेस में सहेजे गए आकलन देखें।',
    'Understand what FarmGuard does—and what it does not do.': 'जानें कि FarmGuard क्या करता है—और क्या नहीं।',
    'Field intelligence': 'खेत संबंधी जानकारी',
    'Workspace': 'कार्यक्षेत्र',
    'Built for better prep': 'बेहतर तैयारी के लिए',
    'A prototype for exploring field risks—not an official alert service.': 'खेत के जोखिम समझने का प्रोटोटाइप—यह आधिकारिक चेतावनी सेवा नहीं है।',
    'Demo workspace': 'डेमो कार्यक्षेत्र',
    'Sample region · India': 'नमूना क्षेत्र · भारत',
    'Open navigation': 'नेविगेशन खोलें',
    'Close navigation': 'नेविगेशन बंद करें',
    'Check backend connection': 'बैकएंड कनेक्शन जाँचें',
    'Checking backend': 'बैकएंड जाँच रहा है',
    'Backend connected': 'बैकएंड जुड़ा है',
    'Backend responded': 'बैकएंड से उत्तर मिला',
    'Backend offline · demo mode active': 'बैकएंड उपलब्ध नहीं · डेमो मोड सक्रिय',
    'Notifications are not configured': 'सूचनाएँ कॉन्फ़िगर नहीं हैं',
    'Notifications are not configured in this prototype': 'इस प्रोटोटाइप में सूचनाएँ कॉन्फ़िगर नहीं हैं',
    'Lakshmipur region': 'लक्ष्मीपुर क्षेत्र',
    'Prototype · demonstration data.': 'प्रोटोटाइप · प्रदर्शन डेटा।',
    'Risk categories are deterministic illustrative outputs, not scientifically validated predictions. FarmGuard does not replace official alerts or qualified agricultural advice.': 'जोखिम श्रेणियाँ निश्चित उदाहरणात्मक परिणाम हैं, वैज्ञानिक रूप से प्रमाणित पूर्वानुमान नहीं। FarmGuard आधिकारिक चेतावनियों या योग्य कृषि सलाह का विकल्प नहीं है।',
    '© 2026 FarmGuard · Prototype for demonstration only': '© 2026 FarmGuard · केवल प्रदर्शन हेतु प्रोटोटाइप',
    'No live data connections': 'कोई लाइव डेटा कनेक्शन नहीं',
    'FarmGuard · pilot demonstration': 'FarmGuard · पायलट प्रदर्शन',
    'Welcome to FarmGuard.': 'FarmGuard में आपका स्वागत है।',
    'Explore how hypothetical rainfall, a terrain proxy, and drainage conditions affect a simple, transparent demo assessment. FarmGuard is a prototype—not a validated prediction or official flood warning.': 'देखें कि काल्पनिक वर्षा, भू-भाग का प्रतिनिधि मान और जल-निकासी की स्थिति एक सरल, पारदर्शी प्रदर्शन आकलन को कैसे प्रभावित करते हैं। FarmGuard एक प्रोटोटाइप है—प्रमाणित पूर्वानुमान या आधिकारिक बाढ़ चेतावनी नहीं।',
    'Selected location': 'चयनित स्थान',
    'Demo risk category': 'डेमो जोखिम श्रेणी',
    'Not assessed': 'आकलन नहीं हुआ',
    'Submit an assessment to see a result': 'परिणाम देखने के लिए आकलन भेजें',
    'Backend rule-based result · demo only': 'बैकएंड नियम-आधारित परिणाम · केवल डेमो',
    'Rainfall scenario': 'वर्षा परिदृश्य',
    'Hypothetical user input · not observed': 'उपयोगकर्ता का काल्पनिक इनपुट · अवलोकित नहीं',
    'Latest assessment': 'नवीनतम आकलन',
    'None yet': 'अभी कोई नहीं',
    'Not assessed yet': 'अभी आकलन नहीं हुआ',
    'Choose a demo location': 'डेमो स्थान चुनें',
    'Search or select an illustrative pilot-region profile.': 'पायलट क्षेत्र का उदाहरणात्मक प्रोफ़ाइल खोजें या चुनें।',
    'Location search': 'स्थान खोजें',
    'Search by field or village': 'खेत या गाँव से खोजें',
    'No demo locations match that search.': 'इस खोज से कोई डेमो स्थान नहीं मिला।',
    'Latitude (demo input)': 'अक्षांश (डेमो इनपुट)',
    'Longitude (demo input)': 'देशांतर (डेमो इनपुट)',
    'Hypothetical rainfall (mm)': 'काल्पनिक वर्षा (मिमी)',
    'Terrain elevation proxy (m)': 'भू-भाग ऊँचाई प्रतिनिधि मान (मीटर)',
    'Demo drainage condition': 'डेमो जल-निकासी स्थिति',
    'Good': 'अच्छी',
    'Average': 'औसत',
    'Poor': 'खराब',
    'Assessment is for demonstration only.': 'आकलन केवल प्रदर्शन हेतु है।',
    'Coordinates, rainfall, and elevation are not connected to live location, weather, satellite, or terrain services.': 'निर्देशांक, वर्षा और ऊँचाई लाइव स्थान, मौसम, उपग्रह या भू-भाग सेवाओं से जुड़े नहीं हैं।',
    'Current location can fill coordinates and device-provided altitude; rainfall and drainage remain demo inputs. Device altitude may be unavailable.': 'वर्तमान स्थान से निर्देशांक और डिवाइस द्वारा दी गई ऊँचाई भरी जा सकती है; वर्षा और जल-निकासी डेमो इनपुट रहेंगे। डिवाइस की ऊँचाई उपलब्ध न हो सकती है।',
    'GPS altitude may be unavailable and is not a surveyed terrain measurement.': 'GPS ऊँचाई उपलब्ध न हो सकती है और यह सर्वेक्षित भू-भाग माप नहीं है।',
    'Device altitude (m)': 'डिवाइस की ऊँचाई (मीटर)',
    'Latitude in degrees': 'अक्षांश डिग्री में',
    'Longitude in degrees': 'देशांतर डिग्री में',
    'Use current location': 'वर्तमान स्थान उपयोग करें',
    'Getting location…': 'स्थान प्राप्त हो रहा है…',
    'Current location': 'वर्तमान स्थान',
    'device location': 'डिवाइस स्थान',
    'Your position was found, but your device did not provide an altitude in the supported range. Enter elevation manually.': 'आपका स्थान मिल गया, लेकिन डिवाइस ने समर्थित सीमा में ऊँचाई नहीं दी। ऊँचाई मैन्युअल रूप से दर्ज करें।',
    'Your position was found, but your device did not provide an altitude in the supported range. Enter elevation manually in the dashboard.': 'आपका स्थान मिल गया, लेकिन डिवाइस ने समर्थित सीमा में ऊँचाई नहीं दी। डैशबोर्ड में ऊँचाई मैन्युअल रूप से दर्ज करें।',
    'Location access is unavailable. Open the app over HTTPS and enable location services.': 'स्थान सुविधा उपलब्ध नहीं है। ऐप को HTTPS पर खोलें और स्थान सेवाएँ चालू करें।',
    'Location permission was denied. Allow location access in your browser settings and try again.': 'स्थान की अनुमति अस्वीकार कर दी गई। ब्राउज़र सेटिंग में स्थान की अनुमति दें और फिर प्रयास करें।',
    'Your current location is unavailable. Check your device location settings and try again.': 'आपका वर्तमान स्थान उपलब्ध नहीं है। डिवाइस की स्थान सेटिंग जाँचें और फिर प्रयास करें।',
    'The location request timed out. Please try again.': 'स्थान अनुरोध का समय समाप्त हुआ। कृपया फिर प्रयास करें।',
    'Could not get your current location. Please try again.': 'आपका वर्तमान स्थान नहीं मिल सका। कृपया फिर प्रयास करें।',
    'Your device returned invalid location coordinates.': 'डिवाइस ने अमान्य स्थान निर्देशांक दिए।',
    'Coordinates can be entered, illustrative, or device-provided with permission. Current location requires HTTPS or localhost; device altitude may not be available.': 'निर्देशांक दर्ज किए जा सकते हैं, उदाहरणात्मक हो सकते हैं या अनुमति मिलने पर डिवाइस से लिए जा सकते हैं। वर्तमान स्थान के लिए HTTPS या localhost आवश्यक है; डिवाइस की ऊँचाई उपलब्ध न हो सकती है।',
    'Device altitude:': 'डिवाइस की ऊँचाई:',
    'Assessing demo inputs…': 'डेमो इनपुट का आकलन हो रहा है…',
    'Assess Risk': 'जोखिम का आकलन करें',
    'Assessment could not be completed. Check the inputs and backend connection.': 'आकलन पूरा नहीं हो सका। इनपुट और बैकएंड कनेक्शन जाँचें।',
    'User-selected coordinates': 'उपयोगकर्ता द्वारा चुने गए निर्देशांक',
    'illustrative coordinates': 'उदाहरणात्मक निर्देशांक',
    'Current category': 'वर्तमान श्रेणी',
    'Awaiting assessment': 'आकलन की प्रतीक्षा है',
    'DEMO ONLY': 'केवल डेमो',
    'Risk categories': 'जोखिम श्रेणियाँ',
    'Low': 'कम',
    'Moderate': 'मध्यम',
    'High': 'उच्च',
    'Choose inputs and submit. The category is not inferred on the frontend.': 'इनपुट चुनकर भेजें। श्रेणी का अनुमान फ्रंटएंड पर नहीं लगाया जाता।',
    'Selected field & assessment details': 'चयनित खेत और आकलन विवरण',
    'Location': 'स्थान',
    'Crop · demo profile': 'फसल · डेमो प्रोफ़ाइल',
    'Growth stage · demo profile': 'विकास अवस्था · डेमो प्रोफ़ाइल',
    'Coordinates': 'निर्देशांक',
    'Inputs used · DEMONSTRATION INPUTS — NOT LIVE DATA': 'उपयोग किए गए इनपुट · प्रदर्शन इनपुट — लाइव डेटा नहीं',
    'Why this category': 'यह श्रेणी क्यों',
    'Prototype demonstration only. This is not a trained model, validated prediction, or real flood warning. Follow official alerts and qualified agricultural advice.': 'केवल प्रोटोटाइप प्रदर्शन। यह प्रशिक्षित मॉडल, प्रमाणित पूर्वानुमान या वास्तविक बाढ़ चेतावनी नहीं है। आधिकारिक चेतावनियों और योग्य कृषि सलाह का पालन करें।',
    'Need another hypothetical rainfall scenario?': 'एक और काल्पनिक वर्षा परिदृश्य चाहिए?',
    'Open simulator': 'सिम्युलेटर खोलें',
    'Interactive field explorer': 'इंटरैक्टिव खेत एक्सप्लोरर',
    'Explore an OpenStreetMap basemap with illustrative FarmGuard demo markers. Marker categories are prototype examples—not verified flood zones, live measurements, or flood boundaries.': 'उदाहरणात्मक FarmGuard डेमो मार्करों के साथ OpenStreetMap मानचित्र देखें। मार्कर श्रेणियाँ प्रोटोटाइप उदाहरण हैं—सत्यापित बाढ़ क्षेत्र, लाइव माप या बाढ़ सीमाएँ नहीं।',
    'Locate coordinates': 'निर्देशांक पर जाएँ',
    'Coordinates are user-entered or illustrative demo values.': 'निर्देशांक उपयोगकर्ता द्वारा दर्ज किए गए या उदाहरणात्मक डेमो मान हैं।',
    'Map tiles could not be loaded. Check your connection or retry later; marker interaction and coordinate selection remain available.': 'मानचित्र टाइलें लोड नहीं हो सकीं। कनेक्शन जाँचें या बाद में पुनः प्रयास करें; मार्कर और निर्देशांक चयन उपलब्ध रहेंगे।',
    'Pilot demonstration region': 'पायलट प्रदर्शन क्षेत्र',
    'Basemap: OpenStreetMap · demo profiles are not surveyed farms': 'आधार मानचित्र: OpenStreetMap · डेमो प्रोफ़ाइल सर्वेक्षित खेत नहीं हैं',
    'Loading interactive map…': 'इंटरैक्टिव मानचित्र लोड हो रहा है…',
    'Tiles unavailable': 'टाइलें उपलब्ध नहीं',
    'Map ready': 'मानचित्र तैयार',
    'Loading map tiles…': 'मानचित्र टाइलें लोड हो रही हैं…',
    'Demo category:': 'डेमो श्रेणी:',
    'Input status:': 'इनपुट स्थिति:',
    'illustrative demo profile; no live data': 'उदाहरणात्मक डेमो प्रोफ़ाइल; कोई लाइव डेटा नहीं',
    'Assessment details:': 'आकलन विवरण:',
    'Not a verified flood zone or real warning.': 'सत्यापित बाढ़ क्षेत्र या वास्तविक चेतावनी नहीं।',
    'Use in assessment': 'आकलन में उपयोग करें',
    'No demonstration field profile or assessment data is available at these coordinates.': 'इन निर्देशांकों के लिए कोई डेमो खेत प्रोफ़ाइल या आकलन डेटा उपलब्ध नहीं है।',
    'No risk category is assigned to a map click.': 'मानचित्र पर क्लिक करने से कोई जोखिम श्रेणी निर्धारित नहीं होती।',
    'Use coordinates in assessment': 'आकलन में निर्देशांक उपयोग करें',
    'Demo category legend': 'डेमो श्रेणी संकेत',
    'Click map to select coordinates': 'निर्देशांक चुनने के लिए मानचित्र पर क्लिक करें',
    'Prototype demo category': 'प्रोटोटाइप डेमो श्रेणी',
    'Missing-data state: no crop profile or demo assessment is linked to map-selected coordinates. No category has been inferred.': 'डेटा अनुपलब्ध: मानचित्र पर चुने गए निर्देशांकों से कोई फसल प्रोफ़ाइल या डेमो आकलन जुड़ा नहीं है। कोई श्रेणी अनुमानित नहीं की गई है।',
    'Send location to dashboard': 'स्थान डैशबोर्ड पर भेजें',
    'Select a demo marker or click the map': 'डेमो मार्कर चुनें या मानचित्र पर क्लिक करें',
    'A popup will show demo inputs and available assessment details.': 'पॉपअप में डेमो इनपुट और उपलब्ध आकलन विवरण दिखेंगे।',
    'Prototype map notice': 'प्रोटोटाइप मानचित्र सूचना',
    'Marker colors represent static FarmGuard demo categories, not verified flood zones. The basemap is OpenStreetMap and does not show live flood, rainfall, or terrain measurements. Device location is used only when you request it and grant permission.': 'मार्कर रंग स्थिर FarmGuard डेमो श्रेणियाँ दिखाते हैं, सत्यापित बाढ़ क्षेत्र नहीं। OpenStreetMap आधार मानचित्र लाइव बाढ़, वर्षा या भू-भाग माप नहीं दिखाता। डिवाइस स्थान का उपयोग केवल आपके अनुरोध और अनुमति पर किया जाता है।',
    'Map latitude': 'मानचित्र अक्षांश',
    'Map longitude': 'मानचित्र देशांतर',
    'Invalid coordinates. Enter a latitude from -90 to 90 and a longitude from -180 to 180.': 'निर्देशांक अमान्य हैं। अक्षांश -90 से 90 और देशांतर -180 से 180 के बीच दर्ज करें।',
    'What-if planning': 'यदि-ऐसा-हो योजना',
    'Compare hypothetical rainfall inputs against the selected location’s demo-profile baseline. This is not a weather forecast, hydrological simulation, or trained model counterfactual.': 'चयनित स्थान की डेमो-प्रोफ़ाइल आधार स्थिति से काल्पनिक वर्षा इनपुट की तुलना करें। यह मौसम पूर्वानुमान, जलवैज्ञानिक सिमुलेशन या प्रशिक्षित मॉडल का प्रतिकल्प नहीं है।',
    'Reset scenarios': 'परिदृश्य रीसेट करें',
    'Hypothetical data:': 'काल्पनिक डेटा:',
    'rainfall is a user-entered total over a 24-hour scenario window, not an observed measurement. Categories come only from the existing backend demo assessment service.': 'वर्षा 24 घंटे की परिदृश्य अवधि के लिए उपयोगकर्ता द्वारा दर्ज कुल मात्रा है, अवलोकित माप नहीं। श्रेणियाँ केवल मौजूदा बैकएंड डेमो आकलन सेवा से आती हैं।',
    'Configure a scenario': 'परिदृश्य सेट करें',
    'Rainfall bounds: 0–300 mm per hypothetical 24-hour window.': 'वर्षा सीमा: काल्पनिक 24 घंटे की अवधि में 0–300 मिमी।',
    'Hypothetical 24-hour rainfall total': 'काल्पनिक 24 घंटे की कुल वर्षा',
    'Drainage condition': 'जल-निकासी स्थिति',
    'Include optional crop context': 'वैकल्पिक फसल संदर्भ शामिल करें',
    'Crop': 'फसल',
    'Growth stage': 'विकास अवस्था',
    'No specific crop context will be used for this scenario.': 'इस परिदृश्य में कोई विशिष्ट फसल संदर्भ उपयोग नहीं होगा।',
    'Demo profile baseline:': 'डेमो प्रोफ़ाइल आधार स्थिति:',
    'Running scenario…': 'परिदृश्य चल रहा है…',
    'Run Scenario': 'परिदृश्य चलाएँ',
    'Scenario could not be assessed. Check your inputs and the backend connection.': 'परिदृश्य का आकलन नहीं हो सका। इनपुट और बैकएंड कनेक्शन जाँचें।',
    'Before-and-after comparison': 'पहले और बाद की तुलना',
    'all values hypothetical': 'सभी मान काल्पनिक हैं',
    'Before · demo profile': 'पहले · डेमो प्रोफ़ाइल',
    'After · latest scenario': 'बाद में · नवीनतम परिदृश्य',
    'Run a scenario to compare its returned category.': 'लौटी हुई श्रेणी की तुलना करने के लिए परिदृश्य चलाएँ।',
    'No scenario results to chart yet': 'चार्ट के लिए अभी कोई परिदृश्य परिणाम नहीं',
    'Run hypothetical scenarios to see the backend-returned categories.': 'बैकएंड से लौटी श्रेणियाँ देखने के लिए काल्पनिक परिदृश्य चलाएँ।',
    'Categorical comparison only · each marker uses the category returned by the backend, not a numeric risk score.': 'केवल श्रेणी की तुलना · हर संकेतक बैकएंड से लौटी श्रेणी दिखाता है, संख्यात्मक जोखिम स्कोर नहीं।',
    'Why the category changed': 'श्रेणी क्यों बदली',
    'A baseline assessment is not available yet, so rule changes cannot be compared.': 'अभी आधार आकलन उपलब्ध नहीं है, इसलिए नियमों में बदलाव की तुलना नहीं हो सकती।',
    'The category stayed': 'श्रेणी वही रही',
    'Compare the backend rule details below to see which input rules differed.': 'कौन-से इनपुट नियम अलग थे, यह देखने के लिए नीचे बैकएंड नियम विवरण देखें।',
    'The backend rule descriptions that changed are:': 'बदले हुए बैकएंड नियम विवरण:',
    'Newly triggered:': 'नया सक्रिय:',
    'No longer triggered:': 'अब सक्रिय नहीं:',
    'The backend returned the same rule explanations for both assessments.': 'बैकएंड ने दोनों आकलनों के लिए समान नियम स्पष्टीकरण लौटाए।',
    'These are deterministic prototype rules, not a scientific counterfactual, flood forecast, or validated prediction.': 'ये निश्चित प्रोटोटाइप नियम हैं, वैज्ञानिक प्रतिकल्प, बाढ़ पूर्वानुमान या प्रमाणित भविष्यवाणी नहीं।',
    'Preventive planning': 'निवारक योजना',
    'Generate cautious, crop- and stage-aware general guidance from the latest backend demo assessment. Not a flood prediction or substitute for local expertise.': 'नवीनतम बैकएंड डेमो आकलन से फसल और अवस्था के अनुरूप सावधान सामान्य मार्गदर्शन प्राप्त करें। यह बाढ़ पूर्वानुमान या स्थानीय विशेषज्ञता का विकल्प नहीं है।',
    'Advisory context': 'सलाह संदर्भ',
    'Assessment values are passed to the backend; crop and stage can be adjusted for this advisory.': 'आकलन मान बैकएंड को भेजे जाते हैं; इस सलाह के लिए फसल और अवस्था बदली जा सकती है।',
    'Preferred language': 'पसंदीदा भाषा',
    'English': 'English',
    'हिन्दी (Hindi)': 'हिन्दी',
    'Latest demo assessment ·': 'नवीनतम डेमो आकलन ·',
    'hypothetical rainfall ·': 'काल्पनिक वर्षा ·',
    'terrain proxy ·': 'भू-भाग प्रतिनिधि मान ·',
    'drainage': 'जल-निकासी',
    'Assessment category and environmental inputs are demonstration values, not live observations.': 'आकलन श्रेणी और पर्यावरणीय इनपुट प्रदर्शन मान हैं, लाइव अवलोकन नहीं।',
    'Generating advisory…': 'सलाह तैयार हो रही है…',
    'Generate advisory': 'सलाह तैयार करें',
    'The advisory could not be loaded. Check the backend connection and retry.': 'सलाह लोड नहीं हो सकी। बैकएंड कनेक्शन जाँचकर पुनः प्रयास करें।',
    'Retry': 'पुनः प्रयास',
    'Complete a demo assessment first': 'पहले डेमो आकलन पूरा करें',
    'Crop advisory uses the latest backend assessment and its environmental inputs. No risk category is invented on this page.': 'फसल सलाह नवीनतम बैकएंड आकलन और उसके पर्यावरणीय इनपुट का उपयोग करती है। इस पृष्ठ पर कोई जोखिम श्रेणी नहीं गढ़ी जाती।',
    'Go to Dashboard': 'डैशबोर्ड पर जाएँ',
    'Preparing cautious guidance…': 'सावधान मार्गदर्शन तैयार हो रहा है…',
    'The backend will use its configured language model or switch to predefined guidance.': 'बैकएंड कॉन्फ़िगर किए गए भाषा मॉडल का उपयोग करेगा या पूर्वनिर्धारित मार्गदर्शन देगा।',
    'Your guidance will appear here': 'आपका मार्गदर्शन यहाँ दिखाई देगा',
    'Choose a language and generate general preventive guidance for this demo assessment.': 'भाषा चुनें और इस डेमो आकलन के लिए सामान्य निवारक मार्गदर्शन तैयार करें।',
    'Run a backend demo assessment, then return here to request crop guidance.': 'बैकएंड डेमो आकलन चलाएँ, फिर फसल सलाह के लिए यहाँ लौटें।',
    'Preventive guidance': 'निवारक मार्गदर्शन',
    'Summary': 'सारांश',
    'Preventive actions': 'निवारक कदम',
    'What to monitor': 'क्या निगरानी करें',
    'When to consult': 'कब सलाह लें',
    'Uncertainty': 'अनिश्चितता',
    'FarmGuard is a prototype. This advisory does not replace official alerts or advice from a qualified local agricultural professional. Actions may not suit every crop or field.': 'FarmGuard एक प्रोटोटाइप है। यह सलाह आधिकारिक चेतावनियों या योग्य स्थानीय कृषि विशेषज्ञ की सलाह का विकल्प नहीं है। हर कदम हर फसल या खेत के लिए उपयुक्त नहीं हो सकता।',
    'Assessment log · local prototype data': 'आकलन लॉग · स्थानीय प्रोटोटाइप डेटा',
    'Assessments are stored in this installation’s local database and shared by users of this prototype. There are no individual accounts or private farmer histories.': 'आकलन इस इंस्टॉलेशन के स्थानीय डेटाबेस में सहेजे जाते हैं और इस प्रोटोटाइप के उपयोगकर्ताओं के बीच साझा हैं। व्यक्तिगत खाते या निजी किसान इतिहास उपलब्ध नहीं हैं।',
    'Clear all history': 'पूरा इतिहास मिटाएँ',
    'Delete shared prototype history?': 'साझा प्रोटोटाइप इतिहास मिटाएँ?',
    'This permanently removes assessment records from this installation’s shared local database. This cannot be undone.': 'इससे इस इंस्टॉलेशन के साझा स्थानीय डेटाबेस से आकलन रिकॉर्ड स्थायी रूप से हट जाएँगे। इसे वापस नहीं किया जा सकता।',
    'Deleting…': 'मिटाया जा रहा है…',
    'Delete all records': 'सभी रिकॉर्ड मिटाएँ',
    'Cancel': 'रद्द करें',
    'Filter stored assessments': 'सहेजे गए आकलन फ़िल्टर करें',
    'From date': 'इस तारीख से',
    'To date': 'इस तारीख तक',
    'Location contains': 'स्थान में यह शब्द हो',
    'Location name': 'स्थान का नाम',
    'Category': 'श्रेणी',
    'All categories': 'सभी श्रेणियाँ',
    'Crop contains': 'फसल में यह शब्द हो',
    'Crop type': 'फसल का प्रकार',
    'Apply filters': 'फ़िल्टर लागू करें',
    'Reset filters': 'फ़िल्टर रीसेट करें',
    'Start date must not be after end date.': 'आरंभ तारीख, समाप्ति तारीख के बाद नहीं हो सकती।',
    'Database assessment records': 'डेटाबेस आकलन रिकॉर्ड',
    'Newest first · local/shared prototype database · demonstration inputs only': 'नवीनतम पहले · स्थानीय/साझा प्रोटोटाइप डेटाबेस · केवल प्रदर्शन इनपुट',
    'Refresh': 'रीफ़्रेश करें',
    'Loading database history…': 'डेटाबेस इतिहास लोड हो रहा है…',
    'Crop not supplied': 'फसल नहीं दी गई',
    'Close': 'बंद करें',
    'Details': 'विवरण',
    'Assessment details': 'आकलन विवरण',
    'Unique record ID': 'विशिष्ट रिकॉर्ड ID',
    'Timestamp': 'समय-मुद्रा',
    'Rule version': 'नियम संस्करण',
    'Environmental inputs': 'पर्यावरणीय इनपुट',
    'Crop context': 'फसल संदर्भ',
    'Demo-data status': 'डेमो डेटा स्थिति',
    'Explanation': 'स्पष्टीकरण',
    'Triggered rule descriptions': 'सक्रिय नियमों का विवरण',
    'Not supplied': 'नहीं दिया गया',
    'Loading assessment details…': 'आकलन विवरण लोड हो रहा है…',
    'No records match these filters': 'इन फ़िल्टर से कोई रिकॉर्ड नहीं मिला',
    'Try changing or resetting the filters.': 'फ़िल्टर बदलें या रीसेट करें।',
    'No assessment history yet': 'अभी कोई आकलन इतिहास नहीं',
    'Completed assessments from the dashboard and simulator will be saved here by the backend.': 'डैशबोर्ड और सिम्युलेटर से पूरे किए गए आकलन बैकएंड द्वारा यहाँ सहेजे जाएँगे।',
    'Loading records…': 'रिकॉर्ड लोड हो रहे हैं…',
    'database record': 'डेटाबेस रिकॉर्ड',
    'database records': 'डेटाबेस रिकॉर्ड',
    'shown · no authentication; shared local prototype data': 'दिखाए गए · लॉगिन नहीं; साझा स्थानीय प्रोटोटाइप डेटा',
    'Assessment history could not be loaded.': 'आकलन इतिहास लोड नहीं हो सका।',
    'Assessment details could not be loaded.': 'आकलन विवरण लोड नहीं हो सका।',
    'History could not be cleared.': 'इतिहास मिटाया नहीं जा सका।',
    'Transparency': 'पारदर्शिता',
    'Clear provenance for every prototype value. Nothing shown in this phase is a live observation or validated risk forecast.': 'हर प्रोटोटाइप मान का स्पष्ट स्रोत। इस चरण में कुछ भी लाइव अवलोकन या प्रमाणित जोखिम पूर्वानुमान नहीं है।',
    'Data source register': 'डेटा स्रोत सूची',
    'Prototype disclosure': 'प्रोटोटाइप प्रकटीकरण',
    'Risk category': 'जोखिम श्रेणी',
    'One deterministic demonstration rule in the backend returns Low, Moderate, or High. No score or probability is produced.': 'बैकएंड का एक निश्चित प्रदर्शन नियम कम, मध्यम या उच्च श्रेणी लौटाता है। कोई स्कोर या संभावना नहीं बनाई जाती।',
    'Field profiles': 'खेत प्रोफ़ाइल',
    'Four illustrative pilot profiles with sample coordinates, crop stages, and location names; no surveyed farm locations.': 'नमूना निर्देशांक, फसल अवस्थाओं और स्थान नामों सहित चार उदाहरणात्मक पायलट प्रोफ़ाइल; खेत स्थानों का सर्वेक्षण नहीं हुआ है।',
    'Weather & rainfall': 'मौसम और वर्षा',
    'No live weather, rainfall, forecast, river, flood, or satellite integrations. Rainfall is a hypothetical user input.': 'लाइव मौसम, वर्षा, पूर्वानुमान, नदी, बाढ़ या उपग्रह एकीकरण नहीं हैं। वर्षा उपयोगकर्ता का काल्पनिक इनपुट है।',
    'Terrain & drainage': 'भू-भाग और जल-निकासी',
    'Elevation proxy and drainage condition are illustrative inputs, not measured site conditions.': 'ऊँचाई प्रतिनिधि मान और जल-निकासी स्थिति उदाहरणात्मक इनपुट हैं, स्थल पर मापी गई स्थितियाँ नहीं।',
    'Crop guidance': 'फसल मार्गदर्शन',
    'Structured backend advisory generated by a configured LLM provider when available, otherwise predefined bilingual rules. Guidance is general, not verified or individualized agronomic advice.': 'उपलब्ध होने पर कॉन्फ़िगर किए गए LLM प्रदाता से बैकएंड सलाह बनती है, अन्यथा पूर्वनिर्धारित द्विभाषी नियम उपयोग होते हैं। यह सामान्य मार्गदर्शन है, सत्यापित या व्यक्तिगत कृषि सलाह नहीं।',
    'Application services': 'एप्लिकेशन सेवाएँ',
    'Backend health API': 'बैकएंड स्वास्थ्य API',
    'Connected': 'जुड़ा है',
    'Unavailable · frontend remains usable': 'अनुपलब्ध · फ्रंटएंड उपयोग योग्य है',
    'Checking…': 'जाँच हो रही है…',
    'Live environmental data': 'लाइव पर्यावरणीय डेटा',
    'Not connected': 'जुड़ा नहीं है',
    'Advisory language model': 'सलाह भाषा मॉडल',
    'Optional · fallback ready': 'वैकल्पिक · फ़ॉलबैक तैयार',
    'Custom ML model': 'कस्टम ML मॉडल',
    'Not included': 'शामिल नहीं',
    'Use responsible judgment': 'जिम्मेदारी से निर्णय लें',
    'FarmGuard is a prototype and does not replace official alerts or qualified agricultural advice. Always use local authorities and agricultural extension services for decisions.': 'FarmGuard एक प्रोटोटाइप है और आधिकारिक चेतावनियों या योग्य कृषि सलाह का विकल्प नहीं है। निर्णयों के लिए स्थानीय प्रशासन और कृषि विस्तार सेवाओं का सहारा लें।',
    'Page not found': 'पृष्ठ नहीं मिला',
    'That FarmGuard page is not available.': 'FarmGuard का यह पृष्ठ उपलब्ध नहीं है।',
    'Go back to Dashboard': 'डैशबोर्ड पर लौटें',
    'The language model was unavailable or returned an invalid response; predefined general guidance is shown.': 'भाषा मॉडल उपलब्ध नहीं था या उसका उत्तर मान्य नहीं था; पूर्वनिर्धारित सामान्य मार्गदर्शन दिखाया गया है।',
    'The advisory service returned an incomplete response.': 'सलाह सेवा ने अधूरा उत्तर दिया।',
    'Invalid request input.': 'अनुरोध इनपुट अमान्य है।',
    'Language': 'भाषा',
    'English language': 'अंग्रेज़ी भाषा',
    'Hindi language': 'हिंदी भाषा',
    'Skip to main content': 'मुख्य सामग्री पर जाएँ',
    'Primary navigation': 'मुख्य नेविगेशन',
    'Workspace navigation': 'कार्यक्षेत्र नेविगेशन',
    'Return to dashboard': 'डैशबोर्ड पर लौटें',
    'Latitude (°)': 'अक्षांश (°)',
    'Longitude (°)': 'देशांतर (°)',
    'Latitude (°; demo input)': 'अक्षांश (°; डेमो इनपुट)',
    'Longitude (°; demo input)': 'देशांतर (°; डेमो इनपुट)',
    'Latitude in degrees (demo input)': 'अक्षांश डिग्री में (डेमो इनपुट)',
    'Longitude in degrees (demo input)': 'देशांतर डिग्री में (डेमो इनपुट)',
    'Map latitude in degrees': 'मानचित्र अक्षांश डिग्री में',
    'Map longitude in degrees': 'मानचित्र देशांतर डिग्री में',
    'Advisory language follows the global language setting.': 'सलाह की भाषा वैश्विक भाषा सेटिंग के अनुसार है।',
    'RULE-BASED FALLBACK': 'नियम-आधारित फ़ॉलबैक',
    'Latitude must be between -90 and 90.': 'अक्षांश -90 और 90 के बीच होना चाहिए।',
    'Longitude must be between -180 and 180.': 'देशांतर -180 और 180 के बीच होना चाहिए।',
    'Coordinates must be valid numbers.': 'निर्देशांक मान्य संख्याएँ होने चाहिए।',
    'Enter both latitude and longitude.': 'अक्षांश और देशांतर दोनों दर्ज करें।',
    'Hypothetical rainfall input is at least 100 mm (+2 demo points).': 'काल्पनिक वर्षा इनपुट कम से कम 100 मिमी है (+2 डेमो अंक)।',
    'Hypothetical rainfall input is 50–99 mm (+1 demo point).': 'काल्पनिक वर्षा इनपुट 50–99 मिमी है (+1 डेमो अंक)।',
    'Hypothetical rainfall input is below 50 mm (no rainfall demo points).': 'काल्पनिक वर्षा इनपुट 50 मिमी से कम है (वर्षा के लिए कोई डेमो अंक नहीं)।',
    'Terrain elevation proxy is 15 m or lower (+1 demo point).': 'भू-भाग ऊँचाई प्रतिनिधि मान 15 मीटर या उससे कम है (+1 डेमो अंक)।',
    'Terrain elevation proxy is above 15 m (no low-elevation demo point).': 'भू-भाग ऊँचाई प्रतिनिधि मान 15 मीटर से अधिक है (कम ऊँचाई के लिए कोई डेमो अंक नहीं)।',
    'Selected drainage condition is poor (+1 demo point).': 'चुनी गई जल-निकासी स्थिति खराब है (+1 डेमो अंक)।',
    'Selected drainage condition is average (no drainage demo points).': 'चुनी गई जल-निकासी स्थिति औसत है (जल-निकासी के लिए कोई डेमो अंक नहीं)।',
    'Selected drainage condition is good (-1 demo point).': 'चुनी गई जल-निकासी स्थिति अच्छी है (-1 डेमो अंक)।',
    'DEMONSTRATION INPUTS — NOT LIVE DATA': 'प्रदर्शन इनपुट — लाइव डेटा नहीं',
    'good': 'अच्छी',
    'average': 'औसत',
    'poor': 'खराब',
    'The deterministic demonstration rules placed this input in the ': 'निश्चित प्रदर्शन नियमों ने इस इनपुट को ',
    ' category. The internal rule tally is not a probability, flood depth, or validated forecast.': ' श्रेणी में रखा। आंतरिक नियम गणना संभावना, बाढ़ की गहराई या प्रमाणित पूर्वानुमान नहीं है।',
    'The assessment service returned an invalid response.': 'आकलन सेवा ने अमान्य उत्तर दिया।',
    'Assessment request failed': 'आकलन अनुरोध विफल हुआ',
    'Advisory request failed': 'सलाह अनुरोध विफल हुआ',
    'Could not load the baseline assessment. Check the backend connection.': 'आधार आकलन लोड नहीं हो सका। बैकएंड कनेक्शन जाँचें।',
    'Could not load the baseline assessment. Check the backend connection': 'आधार आकलन लोड नहीं हो सका। बैकएंड कनेक्शन जाँचें',
    'Retry baseline': 'आधार स्थिति पुनः प्राप्त करें',
    'Baseline assessment is not available.': 'आधार आकलन उपलब्ध नहीं है।',
    'Assessment request failed (400)': 'आकलन अनुरोध विफल हुआ (400)',
    'Hypothetical 24-hour rainfall total in millimetres': 'काल्पनिक 24 घंटे की कुल वर्षा, मिलीमीटर में',
    'Terrain elevation proxy in metres': 'भू-भाग ऊँचाई प्रतिनिधि मान, मीटर में',
    'Latitude': 'अक्षांश',
    'Longitude': 'देशांतर',
    'Sowing': 'बुवाई',
    'Germination': 'अंकुरण',
    'Seedling': 'पौध अवस्था',
    'Vegetative': 'वानस्पतिक अवस्था',
    'Tillering': 'कल्ले निकलने की अवस्था',
    'Flowering': 'फूल आने की अवस्था',
    'Fruiting': 'फल लगने की अवस्था',
    'Maturity': 'परिपक्वता',
    'Harvest': 'कटाई',
    'before': 'पहले',
    'after': 'बाद में',
    'Coordinates (°)': 'निर्देशांक (°)',
    'Map-selected location': 'मानचित्र पर चुना गया स्थान',
    'Custom coordinate selection': 'निर्देशांक से चुना गया स्थान',
    'Custom coordinate input': 'कस्टम निर्देशांक इनपुट',
    'Backend demo assessment categories:': 'बैकएंड डेमो आकलन श्रेणियाँ:',
    'Hypothetical inputs': 'काल्पनिक इनपुट',
    'Returned category': 'लौटी हुई श्रेणी',
    'Backend rule details': 'बैकएंड नियम विवरण',
    'Backend explanations only · no numerical probability or custom risk score.': 'केवल बैकएंड स्पष्टीकरण · कोई संख्यात्मक संभावना या कस्टम जोखिम स्कोर नहीं।',
    'View saved assessment history': 'सहेजा गया आकलन इतिहास देखें',
    'scenario': 'परिदृश्य',
    'scenarios': 'परिदृश्य',
    'Demo risk assessment': 'डेमो जोखिम आकलन',
    'Category from the backend rule-based demo': 'बैकएंड नियम-आधारित डेमो से श्रेणी',
    'The assessment result and the exact inputs used will appear here after you submit.': 'जमा करने के बाद आकलन परिणाम और उपयोग किए गए सटीक इनपुट यहाँ दिखाई देंगे।',
    'Inputs used ·': 'उपयोग किए गए इनपुट ·',
    'm proxy ·': 'मीटर प्रतिनिधि मान ·',
    '42 m proxy ·': '42 मीटर प्रतिनिधि मान ·',
    'The backend returned ': 'बैकएंड ने लौटाया ',
    ' before and ': ' पहले और ',
    ' for this hypothetical scenario. The backend rule descriptions that changed are:': ' इस काल्पनिक परिदृश्य के लिए। बदले हुए बैकएंड नियम विवरण:',
    'The category stayed ': 'श्रेणी वही रही: ',
    '. Compare the backend rule details below to see which input rules differed.': '। कौन-से इनपुट नियम अलग थे, यह देखने के लिए नीचे बैकएंड नियम विवरण देखें।',
    'Inputs shown:': 'दिखाए गए इनपुट:',
    'mm hypothetical rainfall ·': 'मिमी काल्पनिक वर्षा ·',
    'm terrain proxy ·': 'मीटर भू-भाग प्रतिनिधि मान ·',
    'mm hypothetical rainfall;': 'मिमी काल्पनिक वर्षा;',
    'm terrain proxy;': 'मीटर भू-भाग प्रतिनिधि मान;',
    'mm demo rainfall,': 'मिमी डेमो वर्षा,',
    'm terrain proxy,': 'मीटर भू-भाग प्रतिनिधि मान,',
    'drainage.': 'जल-निकासी।',
    'mm / 24 h': 'मिमी / 24 घंटे',
    '24 h proxy ·': '24 घंटे प्रतिनिधि मान ·',

    'Predict · Protect · Prosper': 'पूर्वानुमान · सुरक्षा · समृद्धि',
    'Predictions': 'पूर्वानुमान',
    'Analytics': 'एनालिटिक्स (विश्लेषण)',
    'Risk Map': 'जोखिम मानचित्र',
    'Profile': 'प्रोफ़ाइल',
    'Notifications': 'सूचनाएँ',
    'Farmer Account': 'किसान खाता',
    'View & Edit Profile': 'प्रोफ़ाइल देखें और बदलें',
    'Change Farm Details': 'खेत विवरण बदलें',
    'Sign out': 'साइन आउट (लॉग आउट)',
    '© 2026 FarmGuard · Automatic Weather & Air Quality Agricultural Risk Intelligence': '© 2026 FarmGuard · स्वचालित मौसम और वायु गुणवत्ता आधारित कृषि जोखिम प्रणाली',
    'Switch to English': 'English में बदलें',
    'हिंदी भाषा': 'हिंदी भाषा',
    'Hello,': 'नमस्ते,',
    'Welcome back to your personalized farm risk intelligence overview.': 'आपके व्यक्तिगत कृषि जोखिम और मौसम अवलोकन में पुनः स्वागत है।',
    'Today\'s Farm Health': 'आज का खेत स्वास्थ्य',
    'Quick Tip': 'त्वरित कृषि सुझाव',
    'Overall Farm Health': 'समग्र खेत स्वास्थ्य',
    'Flood Risk': 'बाढ़ जोखिम',
    'Crop Damage Risk': 'फसल क्षति जोखिम',
    'Predicted Yield Loss': 'अनुमानित उपज हानि',
    'Plant Disease': 'पौध रोग',
    'Recommendation': 'अनुशंसित कृषि सलाह',
    'Live Weather & Air Quality': 'लाइव मौसम और वायु गुणवत्ता',
    'Auto-sync: Hourly via Spring Boot': 'ऑटो-सिंक: स्प्रिंग बूट द्वारा प्रति घंटा स्वचालित',
    'Last updated:': 'अंतिम अपडेट:',
    'Last updated': 'अंतिम अपडेट',
    'Temperature': 'तापमान',
    'Humidity': 'आर्द्रता (नमी)',
    'Relative Humidity': 'सापेक्ष आर्द्रता',
    'Rainfall (1d)': 'आज की वर्षा',
    'Today Rain': 'आज की वर्षा',
    'Rainfall (7d)': '7-दिवसीय वर्षा',
    '7-Day Rain': '7-दिवसीय वर्षा',
    'Wind Speed': 'हवा की गति',
    'Air Quality (AQI)': 'वायु गुणवत्ता (AQI)',
    'Air Quality': 'वायु गुणवत्ता',
    'Field Details': 'खेत की जानकारी',
    'Recent Activity': 'हालिया गतिविधियाँ',
    'Run New Assessment': 'नया आकलन चलाएँ',
    'View Detailed Analytics': 'विस्तृत एनालिटिक्स देखें',
    'Explore Risk Map': 'जोखिम मानचित्र देखें',
    'Area': 'क्षेत्रफल',
    'Soil Type': 'मिट्टी का प्रकार',
    'Soil pH': 'मिट्टी का pH',
    'Elevation': 'ऊँचाई',
    'Drainage': 'जल-निकासी',
    'Current Season': 'वर्तमान सीज़न',
    'Current Stage': 'वर्तमान अवस्था',
    'Field Name': 'खेत का नाम',
    'Soil': 'मिट्टी',
    'Season': 'सीज़न',
    'Low Risk': 'कम जोखिम',
    'Moderate Risk': 'मध्यम जोखिम',
    'High Risk': 'उच्च जोखिम',
    'Critical': 'अति-गंभीर',
    'Action Needed': 'कार्रवाई आवश्यक',
    'Caution': 'सावधानी बरतें',
    'Alert': 'चेतावनी',
    'Excellent': 'उत्कृष्ट',
    'Satisfactory': 'संतोषजनक',
    'Unhealthy': 'अस्वस्थ',
    'Normal Monitoring': 'सामान्य निगरानी',
    'Unknown': 'अज्ञात',
    'No Risk': 'कोई जोखिम नहीं',
    'Farm Predictions': 'खेत जोखिम पूर्वानुमान',
    'Understand the risks detected in your selected field.': 'अपने चयनित खेत में पहचाने गए जोखिमों और संभावित खतरों को समझें।',
    'Run Assessment': 'आकलन शुरू करें',
    'Running ML models…': 'एमएल मॉडल चल रहे हैं…',
    'Re-run Assessment': 'पुनः आकलन करें',
    '1. Flood Risk (Core ML Model)': '1. बाढ़ जोखिम (कोर एमएल मॉडल)',
    '2. Crop Damage & Yield Loss': '2. फसल क्षति और उपज हानि',
    '3. Crop Disease Risk (Tabular Environmental Model)': '3. फसल रोग जोखिम (पर्यावरणीय मॉडल)',
    '4. Plant Disease — Leaf Photo Upload': '4. पौध रोग — पत्ती फोटो अपलोड (विज़न मॉडल)',
    'Diagnose Disease': 'रोग की पहचान करें',
    'Analysing leaf pattern…': 'पत्ती के पैटर्न का विश्लेषण हो रहा है…',
    'Vision Model Result': 'विज़न मॉडल परिणाम',
    'Healthy Leaf': 'स्वस्थ पत्ती (रोगमुक्त)',
    'Pathology detected': 'रोग के लक्षण पाए गए',
    'No disease identified': 'कोई रोग नहीं पाया गया',
    'confidence': 'सटीकता (कॉन्फिडेंस)',
    'Treatment Advisory:': 'उपचार सलाह:',
    'Treatment Advisory': 'उपचार सलाह',
    'Next Action:': 'अगला कदम:',
    'Next Action': 'अगला कदम',
    'Top Predictions': 'शीर्ष संभावित रोग',
    'Probability Breakdown': 'संभावना विवरण (प्रोबेबिलिटी)',
    'Inputs Used': 'उपयोग किए गए इनपुट',
    'Estimated Yield Loss': 'अनुमानित उपज हानि',
    'Yield Loss Est.': 'अनुमानित उपज हानि',
    'Click or drag leaf photo here': 'पत्ती की फोटो यहाँ क्लिक करें या खींचें',
    'Supports JPG, PNG (Max 10MB)': 'JPG, PNG समर्थित (अधिकतम 10MB)',
    'Ready to analyse with genuine MobileNetV2 model.': 'प्रमाणित MobileNetV2 मॉडल द्वारा विश्लेषण के लिए तैयार।',
    'Responsible Use of FarmGuard Predictions': 'फार्मगार्ड भविष्यवाणियों का जिम्मेदार उपयोग',
    'Predictions are statistical indications generated from your provided field parameters and weather observations. They do not guarantee outcome and must not replace official meteorological warnings or certified agricultural extension advice.': 'भविष्यवाणियां आपके द्वारा दिए गए खेत मापदंडों और मौसम आंकड़ों पर आधारित सांख्यिकीय संकेत हैं। ये किसी परिणाम की गारंटी नहीं देतीं और आधिकारिक मौसम चेतावनियों अथवा कृषि अधिकारियों की सलाह का विकल्प नहीं हैं।',
    'Always verify with a qualified agricultural officer before applying treatments.': 'कोई भी रासायनिक उपचार करने से पहले हमेशा प्रमाणित कृषि अधिकारी से परामर्श लें।',
    'Verify this diagnosis with a qualified agricultural officer before applying chemical fungicides.': 'रासायनिक कवकनाशी (फंगीसाइड) का छिड़काव करने से पहले किसी कृषि विशेषज्ञ से पुष्टि करें।',
    'Crop damage assessment unavailable — field area or soil information is missing.': 'फसल क्षति आकलन अनुपलब्ध — खेत का क्षेत्रफल या मिट्टी की जानकारी अधूरी है।',
    'Flood risk unavailable — elevation or drainage not entered. Please update your farm profile.': 'बाढ़ जोखिम अनुपलब्ध — ऊँचाई या जल-निकासी दर्ज नहीं है। कृपया अपनी प्रोफ़ाइल अपडेट करें।',
    'Disease risk assessment unavailable — weather data or crop information is missing.': 'रोग जोखिम आकलन अनुपलब्ध — मौसम डेटा या फसल की जानकारी अधूरी है।',
    'Live Risk Intelligence': 'लाइव जोखिम बुद्धिमत्ता',
    'Risk Prediction Map': 'जोखिम पूर्वानुमान मानचित्र',
    'Run Predictions': 'पूर्वानुमान चलाएँ',
    'Analysing…': 'विश्लेषण जारी है…',
    'Overall Field Risk:': 'खेत का समग्र जोखिम:',
    'Overall Field Risk': 'खेत का समग्र जोखिम',
    'Risk Levels': 'जोखिम स्तर',
    'Risk Summary': 'जोखिम सारांश',
    'Live Weather': 'लाइव मौसम',
    'Field Information': 'खेत की जानकारी',
    'Edit farm profile': 'खेत प्रोफ़ाइल संपादित करें',
    'Inner ring = high confidence zone · Outer ring = extended area': 'भीतरी चक्र = उच्च विश्वास क्षेत्र · बाहरी चक्र = विस्तारित क्षेत्र',
    'Important': 'महत्वपूर्ण सूचना',
    'Set up your farm profile with field coordinates to see live risk predictions overlaid on the map.': 'मानचित्र पर लाइव जोखिम भविष्यवाणियां देखने के लिए अपने खेत के निर्देशांक दर्ज करें।',
    'Complete Farm Setup': 'खेत सेटअप पूरा करें',
    'Risk predictions are ML model estimates based on your farm data and live weather. They are not official flood warnings or government advisories. Always verify with local agricultural offices and meteorological services.': 'जोखिम पूर्वानुमान आपके फ़ार्म डेटा और लाइव मौसम पर आधारित एमएल मॉडल अनुमान हैं। ये आधिकारिक सरकारी चेतावनियाँ नहीं हैं। हमेशा स्थानीय कृषि विभाग से पुष्टि करें।',
    'Field History & Agronomic Action Focus': 'खेत इतिहास और कृषि कार्य बिंदु',
    'Track your field\'s environmental log and view dynamic, weather-adapted priority actions.': 'अपने खेत का पर्यावरणीय इतिहास देखें और मौसम अनुसार प्राथमिकता वाले कृषि कार्य जानें।',
    'Priority Agronomic Focus Areas': 'प्राथमिकता वाले कृषि कार्य क्षेत्र',
    'What to watch and take action on right now based on live field conditions.': 'वर्तमान खेत परिस्थितियों के आधार पर तुरंत क्या ध्यान दें और क्या कदम उठाएँ।',
    'Verified Field History Timeline': 'सत्यापित खेत इतिहास टाइमलाइन',
    'Showing records saved in your verified database': 'डेटाबेस में सहेजे गए रिकॉर्ड दिखाए जा रहे हैं',
    'No field history recorded yet.': 'अभी तक कोई खेत इतिहास रिकॉर्ड नहीं हुआ है।',
    'Observation Time': 'निरीक्षण समय',
    'Retrieved At': 'प्राप्त समय',
    'Weather Source': 'मौसम स्रोत',
    'AQI Source': 'वायु गुणवत्ता स्रोत',
    'Station Name': 'स्टेशन का नाम',
    'Station': 'स्टेशन',
    'Distance': 'दूरी',
    'Single logged snapshot': 'एकल रिकॉर्ड सुरक्षित',
    'Normal Soil Drainage': 'सामान्य जल-निकासी निगरानी',
    'High Flood Caution': 'बाढ़ व जलभराव से बचाव',
    'Active Disease Surveillance': 'सक्रिय फसल रोग निगरानी',
    'Pest & Moisture Monitoring': 'कीट व नमी निगरानी',
    'Heat & Moisture Stress Watch': 'तापमान व नमी तनाव पर नजर',
    'Favorable Crop Conditions': 'फसल हेतु अनुकूल परिस्थितियाँ',
    'Air Quality Alert (PM2.5 / PM10)': 'वायु गुणवत्ता अलर्ट (धूल व धुआँ)',
    'Farmer Profile': 'किसान प्रोफ़ाइल',
    'Manage your farm parameters, crop details, and field coordinates.': 'अपने खेत के मापदंड, फसल विवरण और निर्देशांक प्रबंधित करें।',
    'Save Profile Changes': 'प्रोफ़ाइल परिवर्तन सहेजें',
    'Saving Changes…': 'सहेजा जा रहा है…',
    'Profile saved successfully!': 'प्रोफ़ाइल सफलतापूर्वक सहेजी गई!',
    'Soil Health Card / Test Report': 'मृदा स्वास्थ्य कार्ड / टेस्ट रिपोर्ट',
    'Upload PDF or image to auto-populate form parameters': 'फ़ॉर्म विवरण स्वतः भरने के लिए PDF या फोटो अपलोड करें',
    'Section 1: Farmer Information': 'भाग 1: किसान जानकारी',
    'Section 2: Field & Soil Parameters': 'भाग 2: खेत और मिट्टी के मापदंड',
    'Section 3: Crop & Sowing Parameters': 'भाग 3: फसल और बुवाई मापदंड',
    'Section 4: Coordinates & Automated Weather Link': 'भाग 4: निर्देशांक और स्वचालित मौसम लिंक',
    'Full Name': 'पूरा नाम',
    'State': 'राज्य',
    'District': 'ज़िला',
    'Village / Locality': 'गाँव / क्षेत्र',
    'Village': 'गाँव',
    'Farm Area': 'खेत का क्षेत्रफल',
    'Elevation (metres)': 'ऊँचाई (मीटर में)',
    'Soil Drainage': 'मिट्टी की जल-निकासी',
    'Crop Name': 'फसल का नाम',
    'Sowing Date': 'बुवाई की तारीख',
    'Growth Stage': 'वृद्धि अवस्था',
    'Season / Cycle': 'सीज़न / चक्र',
    'Field Geographic Coordinates (For Auto-Weather & AQI)': 'खेत के भौगोलिक निर्देशांक (स्वचालित मौसम व AQI हेतु)',
    'Welcome to FarmGuard': 'FarmGuard में आपका स्वागत है',
    'Set up your farm profile to get personalized AI predictions and live weather alerts.': 'व्यक्तिगत AI भविष्यवाणियां और मौसम अलर्ट प्राप्त करने के लिए अपना खेत प्रोफ़ाइल सेट करें।',
    'Step 1: Your Details': 'चरण 1: आपका विवरण',
    'Step 2: Field Information': 'चरण 2: खेत की जानकारी',
    'Step 3: Crop Information': 'चरण 3: फसल की जानकारी',
    'Step 4: Location & Coordinates': 'चरण 4: स्थान और निर्देशांक',
    'Step 5: Soil Health Card (Optional)': 'चरण 5: मृदा स्वास्थ्य कार्ड (वैकल्पिक)',
    'Save and Continue': 'सहेजें और आगे बढ़ें',
    'Use my current location': 'वर्तमान स्थान का उपयोग करें',
    'Use Location': 'स्थान उपयोग करें',
    'Soil Health Card Auto-Extraction': 'मृदा स्वास्थ्य कार्ड स्वतः स्कैन',
    'Upload PDF or photo of your Soil Health Card to automatically fill this form.': 'इस फ़ॉर्म को अपने-आप भरने के लिए अपने मृदा स्वास्थ्य कार्ड की PDF या फ़ोटो अपलोड करें।',
    'Sign in to your account': 'अपने खाते में साइन इन करें',
    'Create your account': 'अपना नया खाता बनाएँ',
    'Email address': 'ईमेल पता',
    'Password': 'पासवर्ड',
    'Confirm Password': 'पासवर्ड की पुष्टि करें',
    'Sign In': 'साइन इन करें',
    'Sign Up': 'साइन अप करें',
    'Signing in…': 'साइन इन हो रहा है…',
    'Creating account…': 'खाता बनाया जा रहा है…',
    'Don\'t have an account? Sign up': 'खाता नहीं है? साइन अप करें',
    'Already have an account? Sign in': 'पहले से खाता है? साइन इन करें',
    'Remember me': 'मुझे याद रखें',
    'Forgot password?': 'पासवर्ड भूल गए?',
    'Wheat': 'गेहूँ',
    'Maize': 'मक्का',
    'Cotton': 'कपास',
    'Sugarcane': 'गन्ना',
    'Soybean': 'सोयाबीन',
    'Clay': 'चिकनी मिट्टी (Clay)',
    'Loam': 'दोमट मिट्टी (Loam)',
    'Sandy': 'बलुई मिट्टी (Sandy)',
    'Silty': 'गाद वाली मिट्टी (Silty)',
    'Mixed': 'मिश्रित मिट्टी (Mixed)',
    'Kharif': 'खरीफ़',
    'Rabi': 'रबी',
    'Zaid': 'ज़ायद',
    'Year-round': 'वर्ष भर',
    'Emergency Agro Chat': 'आपातकालीन कृषि चैट',
    'Close Advisory': 'सलाह बंद करें',
    'FarmGuard Emergency Assistant': 'फार्मगार्ड आपातकालीन कृषि सलाहकार',
    'Live AI Agricultural Advisory': 'लाइव AI कृषि आपातकालीन सेवा',
    'Kisan Call Centre 24x7 Hotline: 1800-180-1551': 'किसान कॉल सेंटर 24x7 टोल-फ्री: 1800-180-1551',
    'Ask any urgent crop question...': 'फसल रोग, कीट या आपातकालीन कृषि सलाह पूछें...',
    'Send': 'भेजें',
    'Connecting…': 'जुड़ रहा है…',
    'Maximize': 'बड़ा करें',
    'Minimize': 'छोटा करें',
    'Run Full Assessment': 'पूर्ण आकलन चलाएँ',
    '1. Flood Risk Prediction': '1. बाढ़ जोखिम पूर्वानुमान',
    'Susceptibility Level': 'संवेदनशीलता स्तर',
    'SUSCEPTIBILITY LEVEL': 'संवेदनशीलता स्तर',
    'CONFIDENCE': 'सटीकता (कॉन्फिडेंस)',
    'Confidence': 'सटीकता',
    'Class Probabilities (Calibrated)': 'वर्ग संभावना विवरण (कैलिब्रेटेड)',
    'Inputs used for this prediction:': 'इस पूर्वानुमान में उपयोग किए गए इनपुट:',
    'Inputs used for this prediction': 'इस पूर्वानुमान में उपयोग किए गए इनपुट',
    'Damage Risk Level': 'क्षति जोखिम स्तर',
    'Damage Classification Breakdown': 'क्षति वर्गीकरण विवरण',
    '3. Disease Risk Assessment (Environmental)': '3. फसल रोग जोखिम आकलन (पर्यावरणीय)',
    '4. Plant Disease — Leaf Photo Analysis': '4. पौध रोग — पत्ती फोटो विश्लेषण',
    'Live weather retrieved for': 'लाइव मौसम विवरण प्राप्त',
    'humidity': 'आर्द्रता',
    '24h precipitation': '24 घंटे की वर्षा',
    'Drainage code:': 'जल-निकासी कोड:',
    'Source: Open-Meteo (live forecast)': 'स्रोत: Open-Meteo (लाइव पूर्वानुमान)',
    'Rainfall:': 'वर्षा:',
    'Elevation:': 'ऊँचाई:',
    'Drainage:': 'जल निकासी:',
    'Damage Risk': 'क्षति जोखिम',
    'Yield Loss': 'उपज हानि',
    'Disease Risk': 'रोग जोखिम',
    'Run Flood Prediction': 'बाढ़ जोखिम आकलन चलाएँ',
    'Run Crop Damage Assessment': 'फसल क्षति आकलन चलाएँ',
    'Run Disease Assessment': 'रोग जोखिम आकलन चलाएँ',
    'Analyse Leaf Photo': 'पत्ती फोटो का विश्लेषण करें',

    // ── Mockup Layout & Navigation Translations ─────────────────
    'Gov subsidies': 'सरकारी योजनाएं और सब्सिडी',
    'Gov Subsidies': 'सरकारी योजनाएं और सब्सिडी',
    'Government Subsidies': 'सरकारी योजनाएं और सब्सिडी',
    'Government Subsidies & Schemes': 'सरकारी कृषि योजनाएं एवं सब्सिडी',
    'Explore Government Welfare Schemes & Subsidies': 'सरकारी किसान कल्याण योजनाएं, अनुदान और सब्सिडी देखें',
    'Home': 'होम',
    'All farms': 'सभी खेत',
    'Settings': 'सेटिंग्स',
    'Greenvalley Cardamom': 'ग्रीनवैली इलायची',
    'Saroj Nadar': 'सरोज नादर',
    'Farm manager': 'खेत प्रबंधक',
    'Crop name': 'फसल का नाम',
    'Last production': 'पिछला उत्पादन',
    'Air temperature': 'वायु तापमान',
    'Water content': 'नमी की मात्रा',
    'pH value': 'पीएच मान',
    'Financial statistics': 'वित्तीय आंकड़े',
    'compare with last time': 'पिछले समय से तुलना',
    'All data': 'सभी आंकड़े',
    'Achieved': 'हासिल किया',
    'Current profit': 'वर्तमान लाभ',
    'Expected profit': 'अपेक्षित लाभ',
    'Production details': 'उत्पादन विवरण',
    'Add crop': 'फसल जोड़ें',
    '+ Add crop': '+ फसल जोड़ें',
    'Add farm': 'खेत जोड़ें',
    '+ Add farm': '+ खेत जोड़ें',
    'You can manage multiple farms here': 'आप यहाँ कई खेतों का प्रबंधन कर सकते हैं',
    'Cardamom': 'इलायची',
    '53 Acre': '53 एकड़',
    '1200 kg': '1200 किग्रा',
    '64 Lakh': '64 लाख',
    '82 Lakh': '82 लाख',
    '38 C': '38°C',
    '32%': '32%',
    'Attention Needed': 'ध्यान देने योग्य',
    'Good Health': 'उत्कृष्ट स्वास्थ्य',
    'Your Farm is in': 'आपका खेत है',
    'Safe conditions': 'सुरक्षित स्थिति',
    'Some risk detected': 'कुछ जोखिम की पहचान',
    'Stable outlook': 'स्थिर स्थिति',
    'No disease detected': 'कोई रोग नहीं पाया गया',
    'Our Recommendation': 'हमारी सलाह',
    'View Details': 'विवरण देखें',
    'Automated Field Weather & Air Quality (Hourly Scheduled Updates)': 'स्वचालित खेत मौसम एवं वायु गुणवत्ता (प्रति घंटा अपडेट)',
    'Your Farm Details': 'आपके खेत की जानकारी',
    'Prediction completed successfully': 'पूर्वानुमान सफलतापूर्वक पूरा हुआ',
    'Weather & AQI data updated': 'मौसम और AQI डेटा अपडेट हुआ',
    'Field information saved': 'खेत की जानकारी सुरक्षित हुई',
    'Active profile': 'सक्रिय प्रोफ़ाइल',
    'Hourly sync': 'प्रति घंटा सिंक',
    'Today, 10:30 AM': 'आज, प्रातः 10:30',
    'Lakh': 'लाख',
    'Acre': 'एकड़',
    'kg': 'किग्रा',
    'Soil Moisture': 'मृदा नमी',
    'Quick Agronomic Tip': 'त्वरित कृषि सुझाव',
    'Keep monitoring your field drainage trenches and soil moisture before the next rainfall cycle.': 'अगली बारिश से पहले अपने खेत की जल-निकासी नालियों और मिट्टी की नमी की निगरानी जारी रखें।',
    'Timely clearing of furrows prevents root waterlogging and reduces bacterial wilt susceptibility in Rice.': 'नालियों की समय पर सफाई से जड़ों में जलभराव रुकता है और धान में जीवाणु झुलसा रोग की संभावना कम होती है।',
    'Timely clearing of furrows prevents root waterlogging and reduces bacterial wilt susceptibility in Cardamom.': 'नालियों की समय पर सफाई से जड़ों में जलभराव रुकता है और इलायची में सड़न रोग की संभावना कम होती है।',
    'Continue regular monitoring and check for any unusual foliage discoloration in your field.': 'नियमित निगरानी जारी रखें और अपने खेत में पत्तियों के असामान्य रंग परिवर्तन की जाँच करें।',
    'No critical risks detected at the moment across your monitored plots.': 'वर्तमान में आपके निगरानी वाले खेतों में कोई गंभीर जोखिम नहीं पाया गया है।',
    'Moderate stress factors detected. Inspect drainage and weather forecast.': 'मध्यम तनाव कारक पाए गए हैं। जल-निकासी नालियों और मौसम पूर्वानुमान की जाँच करें।',
    'Last Assessment': 'अंतिम आकलन',
    'Observed': 'अवलोकित',
    'Atmospheric': 'वातावरणीय',
    '24h observed': '24 घंटे अवलोकित',
    'Observed sum': 'कुल योग',
    'Data Sources': 'डेटा स्रोत',
    'PM2.5 / PM10': 'PM2.5 / PM10',
    'Precipitation': 'वर्षा',
    '7d Cumulative': '7-दिवसीय संचयी वर्षा',
    'Runoff model: Stable': 'जलप्रवाह मॉडल: स्थिर',
    'Soil moisture monitoring': 'मिट्टी की नमी निगरानी',
    'Yield regression: Normal': 'उपज प्रतिगमन: सामान्य',
    'MobileNetV2 Vision model': 'MobileNetV2 विज़न मॉडल',
    'January': 'जनवरी',
    'February': 'फ़रवरी',
    'March': 'मार्च',
    'April': 'अप्रैल',
    'May': 'मई',
    'June': 'जून',
    'July': 'जुलाई',
    'August': 'अगस्त',
    'September': 'सितंबर',
    'October': 'अक्टूबर',
    'November': 'नवंबर',
    'December': 'दिसंबर',
    'Jan': 'जनवरी',
    'Feb': 'फ़रवरी',
    'Mar': 'मार्च',
    'Apr': 'अप्रैल',
    'Jun': 'जून',
    'Jul': 'जुलाई',
    'Aug': 'अगस्त',
    'Sep': 'सितंबर',
    'Oct': 'अक्टूबर',
    'Nov': 'नवंबर',
    'Dec': 'दिसंबर',
    'Apply Online': 'ऑनलाइन आवेदन करें',
    'Calculate Subsidy': 'सब्सिडी गणना करें',
    'Eligible Benefit': 'अनुमानित लाभ',
    'Ministry': 'मंत्रालय',
    'Key Benefits': 'प्रमुख लाभ',
    'Required Documents': 'आवश्यक दस्तावेज़',
    'Direct Benefit Transfer': 'प्रत्यक्ष लाभ अंतरण (DBT)',
    'All Categories': 'सभी श्रेणियां',
    'Income Support': 'आय सहायता',
    'Crop Insurance': 'फसल बीमा',
    'Farm Machinery': 'कृषि यंत्र',
    'Irrigation': 'सिंचाई',
    'Soil & Organic': 'मृदा एवं जैविक खेती',
    'Low-Interest Credit': 'सस्ता कृषि ऋण',
    'Farmer Type': 'किसान वर्ग',
    'Small & Marginal': 'लघु एवं सीमांत किसान',
    'Large Farmer': 'बड़ा किसान',
    'Women Farmer': 'महिला किसान',
    'Estimated Subsidy': 'अनुमानित सरकारी अनुदान',
    'Farmer Contribution': 'किसान का अंशदान',
    'Official Portal': 'आधिकारिक पोर्टल',
    'Toll-Free Helpline': 'टोल-फ्री हेल्पलाइन',
    'Search schemes by name, keyword or benefit…': 'योजना का नाम, कीवर्ड या लाभ खोजें…',
    'Select State': 'राज्य चुनें',
    'All India Schemes': 'अखिल भारतीय योजनाएं',
    'View Scheme Guidelines': 'योजना दिशानिर्देश देखें',
    'Close Modal': 'बंद करें',
    'Save Farm': 'खेत सहेजें',
    'Save Crop': 'फसल सहेजें',
    'New Farm Name': 'नए खेत का नाम',
    'Plot Size': 'खेत का आकार',
    'Select Crop': 'फसल चुनें',
    'Sowing Season': 'बुवाई का सीज़न',
  },
};

const LanguageContext = createContext({ language: 'en', setLanguage: () => {}, toggleLanguage: () => {}, t: (str) => str })

export function readLanguage() {
  try {
    return localStorage.getItem(languageKey) === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

export function persistLanguage(language) {
  try {
    localStorage.setItem(languageKey, language === 'hi' ? 'hi' : 'en')
  } catch {
    // Storage is optional; the active in-memory selection still works.
  }
}

export function translateDOM(root, language) {
  // Legacy no-op stub retained for backward compatibility
  return
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readLanguage)

  const setLanguage = (newLang) => {
    const val = newLang === 'hi' ? 'hi' : 'en'
    persistLanguage(val)
    setLanguageState(val)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = val
    }
  }

  const toggleLanguage = () => {
    setLanguageState((curr) => {
      const next = curr === 'hi' ? 'en' : 'hi'
      persistLanguage(next)
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next
      }
      return next
    })
  }

  const t = (phrase) => translatePhrase(phrase, language)

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language
    }
    persistLanguage(language)
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, isHi: language === 'hi', setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  const t = (str) => translatePhrase(str, ctx?.language || 'en')
  return { ...ctx, t, isHi: ctx?.language === 'hi' }
}

export function toAdvisoryLanguage(language) {
  return language === 'hi' ? 'HINDI' : 'ENGLISH'
}

export function translatePhrase(text, language) {
  if (language !== 'hi' || typeof text !== 'string') return text
  const trimmed = text.trim()
  if (!trimmed) return text

  // 1. Direct dictionary match
  let translated = translations.hi[trimmed]

  // 2. Trailing colon match (e.g. "Confidence:", "Status:", "Temperature:")
  if (!translated && trimmed.endsWith(':')) {
    const withoutColon = trimmed.slice(0, -1).trim()
    if (translations.hi[withoutColon]) {
      translated = translations.hi[withoutColon] + ':'
    }
  }

  if (translated) {
    const leading = text.match(/^\s*/)?.[0] || ''
    const trailing = text.match(/\s*$/)?.[0] || ''
    return `${leading}${translated}${trailing}`
  }

  // 3. Backward-compatible rule fallback explanation
  const explanation = trimmed.match(/^The deterministic demonstration rules placed this input in the (Low|Moderate|High) category\. The internal rule tally is not a probability, flood depth, or validated forecast\.$/)
  if (explanation) {
    const category = translations.hi[explanation[1]] || explanation[1]
    return `निश्चित प्रदर्शन नियमों ने इस इनपुट को ${category} श्रेणी में रखा। आंतरिक नियम गणना संभावना, बाढ़ की गहराई या प्रमाणित पूर्वानुमान नहीं है।`
  }
  const requestError = trimmed.match(/^(Assessment|History|Advisory) request failed \((\d{3})\)(?::\s*(.*))?$/)
  if (requestError) {
    const kind = requestError[1] === 'Assessment' ? 'आकलन' : requestError[1] === 'History' ? 'इतिहास' : 'सलाह'
    const rest = requestError[3] ? `: ${translatePhrase(requestError[3], language)}` : ''
    return `${kind} अनुरोध विफल हुआ (${requestError[2]})${rest}`
  }

  // Dynamic regex translations
  // 1. Hello / Good Morning, Name
  const helloMatch = trimmed.match(/^Hello,\s*(.*)$/i)
  if (helloMatch) return `नमस्ते, ${helloMatch[1]}`

  const gmMatch = trimmed.match(/^Good\s+(morning|afternoon|evening|night)(?:,\s*(.*))?$/i)
  if (gmMatch) {
    const timeWord = gmMatch[1].toLowerCase()
    const trTime = timeWord === 'morning' ? 'सुप्रभात' : timeWord === 'afternoon' ? 'शुभ दोपहर' : timeWord === 'evening' ? 'शुभ संध्या' : 'शुभ रात्रि'
    return gmMatch[2] ? `${trTime}, ${gmMatch[2]}` : trTime
  }

  // 2. Confidence: X% or X% confidence
  const confMatch1 = trimmed.match(/^Confidence:\s*(\d+(?:\.\d+)?%?)$/i)
  if (confMatch1) return `सटीकता: ${confMatch1[1]}`
  const confMatch2 = trimmed.match(/^(\d+(?:\.\d+)?%)\s*confidence$/i)
  if (confMatch2) return `${confMatch2[1]} सटीकता (कॉन्फिडेंस)`

  // 3. Status: X
  const statusMatch = trimmed.match(/^Status:\s*(.*)$/i)
  if (statusMatch) {
    const s = statusMatch[1].trim()
    const trS = translations.hi[s] || s
    return `स्थिति: ${trS}`
  }

  // 4. Severity: X
  const sevMatch = trimmed.match(/^Severity:\s*(.*)$/i)
  if (sevMatch) {
    const s = sevMatch[1].trim()
    const trS = translations.hi[s] || s
    return `गंभीरता: ${trS}`
  }

  // 5. Updated X
  const updMatch = trimmed.match(/^Updated\s+(.*)$/i)
  if (updMatch) return `अपडेट: ${updMatch[1]}`

  // 6. Overall Field Risk: X
  const riskMatch = trimmed.match(/^Overall Field Risk:\s*(.*)$/i)
  if (riskMatch) {
    const r = riskMatch[1].trim()
    const trR = translations.hi[r] || r
    return `खेत का समग्र जोखिम: ${trR}`
  }

  // 7. Crop — Disease pattern
  const diseaseMatch = trimmed.match(/^(.*?)\s*—\s*(.*?)$/)
  if (diseaseMatch) {
    const c = diseaseMatch[1].trim()
    const d = diseaseMatch[2].trim()
    const trC = translations.hi[c] || c
    const trD = translations.hi[d] || d
    return `${trC} — ${trD}`
  }

  // 8. Units: X ha, X m, X mm, X °C, X kg, X Lakh, X Acre
  const kgMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*kg$/i)
  if (kgMatch) return `${kgMatch[1]} किग्रा`
  const lakhMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*Lakh$/i)
  if (lakhMatch) return `${lakhMatch[1]} लाख`
  const acreMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*Acres?$/i)
  if (acreMatch) return `${acreMatch[1]} एकड़`
  const achMatch = trimmed.match(/^Achieved\s*(\d+(?:\.\d+)?%?)$/i)
  if (achMatch) return `हासिल ${achMatch[1]}`
  const haMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*ha$/i)
  if (haMatch) return `${haMatch[1]} हेक्टेयर`
  const mMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*m$/i)
  if (mMatch) return `${mMatch[1]} मीटर`
  const mmMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*mm$/i)
  if (mmMatch) return `${mmMatch[1]} मिमी`
  const cMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*°?C$/i)
  if (cMatch) return `${cMatch[1]}°C`

  // 9. Showing records saved in your verified database (X logged snapshot)
  const recMatch = trimmed.match(/^Showing records saved in your verified database\s*\((.*?)\)$/i)
  if (recMatch) return `सत्यापित डेटाबेस में सहेजे गए रिकॉर्ड (${recMatch[1]})`

  // 10. File: X
  const fileMatch = trimmed.match(/^File:\s*(.*)$/i)
  if (fileMatch) return `फ़ाइल: ${fileMatch[1]}`

  return text
}

function translateTree(node, language) {
  if (language !== 'hi') return node
  if (typeof node === 'string') return translatePhrase(node, language)
  if (Array.isArray(node)) return node.map((child) => translateTree(child, language))
  if (!isValidElement(node)) return node
  if (node.props?.['data-no-translate']) return node

  const props = {}
  for (const property of ['aria-label', 'aria-description', 'title', 'placeholder']) {
    if (typeof node.props[property] === 'string') {
      props[property] = translatePhrase(node.props[property], language)
    }
  }
  if (node.props.children !== undefined) {
    props.children = Children.map(node.props.children, (child) => translateTree(child, language))
  }
  return cloneElement(node, props)
}

export function LocalizedTree({ language, children }) {
  return translateTree(children, language)
}
