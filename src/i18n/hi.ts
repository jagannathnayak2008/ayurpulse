import type { TranslationKey } from './en'

export const hi: Partial<Record<TranslationKey, string>> = {
  'app.badge': 'अभ्यास डेमो',
  'app.demoBanner':
    'यह केवल एक डेमो प्रोटोटाइप है: केवल काल्पनिक जानकारी भरें। इसमें कोई निदान या दवा की सलाह नहीं दी जाती।',
  'app.footer':
    'AyurPulse प्रोटोटाइप • केवल काल्पनिक डेमो डेटा • वास्तविक चिकित्सीय निर्णय के लिए नहीं',
  'app.languageLabel': 'ऐप की भाषा',

  'nav.landing': 'होम',
  'nav.form': 'मरीज़ फ़ॉर्म',
  'nav.prakriti': 'प्रकृति क्विज़',
  'nav.readings': 'मेरी रीडिंग्स',
  'nav.records': 'मेरे रिकॉर्ड',
  'nav.doctor': 'डॉक्टर डैशबोर्ड',

  'common.safetyNotice':
    'किसी चेतावनी पर टिक न लगाने का मतलब यह नहीं है कि आप सुरक्षित हैं। चिंता होने पर डॉक्टर से मिलें।',
  'common.refresh': 'रीफ्रेश करें',
  'common.refreshing': 'रीफ्रेश हो रहा है...',

  'warnings.chestPain': 'सीने में दर्द',
  'warnings.severeBreathing': 'सांस लेने में गंभीर कठिनाई',
  'warnings.fainting': 'बेहोशी आना',

  'units.hours': 'घंटे',
  'units.days': 'दिन',
  'units.weeks': 'सप्ताह',
  'units.months': 'महीने',

  'landing.badge': 'केवल काल्पनिक डेमो डेटा',
  'landing.headline':
    'डॉक्टर से मिलने से पहले ही आपकी स्वास्थ्य जानकारी तैयार।',
  'landing.subtitle':
    'बताएँ कि क्या परेशानी है। हम चेतावनी संकेतों की जाँच करते हैं और डॉक्टर के देखने के लिए आपकी जानकारी व्यवस्थित करते हैं।',
  'landing.ctaForm': 'मरीज़ फ़ॉर्म शुरू करें',
  'landing.ctaRecords': 'मेरे रिकॉर्ड',
  'landing.ctaDoctor': 'डॉक्टर डैशबोर्ड',
  'landing.safetyLead': 'सुरक्षा और काल्पनिक डेटा सूचना:',
  'landing.safetyTail':
    'केवल काल्पनिक विवरण दर्ज करें। यह प्रोटोटाइप कोई निदान या दवा की सलाह नहीं देता।',
  'landing.card1Title': '1. आपातकालीन जाँच',
  'landing.card1Body':
    'फ़ॉर्म के ऊपर सीने में दर्द, सांस लेने में गंभीर कठिनाई और बेहोशी के लिए चेतावनी बॉक्स तथा सीधे 112 कॉल अलर्ट की सुविधा।',
  'landing.card2Title': '2. मरीज़ फ़ॉर्म और रिकॉर्ड',
  'landing.card2Body':
    'काल्पनिक नाम, उम्र, समस्या और अवधि भरने के आसान फ़ील्ड, जो लॉग-इन किए हुए मरीज़ के लिए मेरे रिकॉर्ड में दिखते हैं।',
  'landing.card3Title': '3. डॉक्टर डैशबोर्ड',
  'landing.card3Body':
    'लॉग-इन डॉक्टरों को ज़रूरी मामले सबसे पहले दिखते हैं और वे "Demo reply" लेबल के साथ जवाब लिख सकते हैं।',

  'form.title': 'मरीज़ जानकारी फ़ॉर्म',
  'form.subtitle':
    'केवल काल्पनिक विवरण भरें। यह फ़ॉर्म केवल जानकारी नोट करता है और कोई निदान या दवा नहीं बताता।',
  'form.warningsLegend':
    'आपातकालीन चेतावनी जाँच (यदि अभी मौजूद हो तो टिक करें)',
  'form.urgentSelected':
    'आपातकालीन चेतावनी चुनी गई है। तुरंत मदद लें या अभी 112 पर कॉल करें।',
  'form.openUrgentBtn': 'आपातकालीन मदद अलर्ट (112) खोलें',
  'form.nameLabel': 'काल्पनिक नाम',
  'form.namePlaceholder': 'जैसे, आरव डेमो',
  'form.nameHint': 'कृपया अपना असली नाम नहीं, बल्कि काल्पनिक नाम लिखें।',
  'form.ageLabel': 'उम्र',
  'form.agePlaceholder': 'जैसे, 34',
  'form.ageHint':
    '1 से 120 के बीच पूर्ण संख्या। 1 साल से कम के शिशुओं के लिए सीधे डॉक्टर से मिलें।',
  'form.problemLabel': 'समस्या',
  'form.problemPlaceholder':
    'सरल शब्दों में मुख्य समस्या लिखें (केवल काल्पनिक डेमो विवरण)',
  'form.problemHint':
    'कम से कम 15 अक्षर लिखें, फिर वैकल्पिक अतिरिक्त प्रश्नों के लिए "हो गया" दबाएँ।',
  'form.voiceLanguageLabel': 'आवाज़ की भाषा',
  'form.speakBtn': 'बोलें',
  'form.stopBtn': 'रोकें',
  'form.listening': 'सुन रहा है...',
  'form.voiceUnavailable':
    'आपके ब्राउज़र में इस भाषा के लिए आवाज़ उपलब्ध नहीं है। कृपया टाइप करें।',
  'form.voiceDenied':
    'माइक्रोफ़ोन की अनुमति अस्वीकार कर दी गई। कृपया ब्राउज़र सेटिंग्स में अनुमति दें या टाइप करें।',
  'form.voiceNoMic':
    'इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला। कृपया विवरण टाइप करें।',
  'form.voiceNoSpeech':
    'कोई आवाज़ सुनाई नहीं दी। कृपया फिर प्रयास करें या टाइप करें।',
  'form.voiceFailed':
    'वॉइस इनपुट पूरा नहीं हो सका। कृपया विवरण टाइप करें।',
  'form.doneBtn': 'हो गया',
  'form.doneLimitReached':
    'इस फ़ॉर्म के लिए {max} बार "हो गया" की सीमा पूरी हो गई है। आप फिर भी विवरण संपादित करके सहेज सकते हैं।',
  'form.openUrgentCallBtn': 'आपातकालीन मदद (112 कॉल) खोलें',
  'form.followUpsTitle': 'वैकल्पिक अतिरिक्त प्रश्न (केवल तथ्यों के लिए)',
  'form.followUpsNote':
    'तथ्य जुटाने के लिए ये प्रश्न अपने-आप तैयार किए गए हैं। ये चिकित्सीय सलाह नहीं हैं।',
  'form.followUpsStandardBadge': 'मानक प्रश्न दिखाए जा रहे हैं',
  'form.followUpsPreparing': 'कुछ प्रश्न तैयार किए जा रहे हैं...',
  'form.followUpAnswerPlaceholder': 'आपका उत्तर (वैकल्पिक)',
  'form.durationLabel': 'अवधि',
  'form.durationNumberLabel': 'संख्या',
  'form.durationNumberPlaceholder': 'जैसे, 8',
  'form.durationUnitLabel': 'इकाई',
  'form.durationSelectUnit': 'इकाई चुनें',
  'form.savingNotice': 'आपका मामला सुरक्षित रूप से सहेजा जा रहा है...',
  'form.saveErrorPrefix': 'मामला सहेजा नहीं जा सका:',
  'form.saveErrorFallback':
    'आपका मामला सहेजा नहीं जा सका। कृपया पुनः प्रयास करें।',
  'form.submitSaving': 'सहेजा जा रहा है...',
  'form.submitUrgentText': 'आपातकालीन मदद (112) खोलें',
  'form.submitUrgentCheckbox': 'ज़रूरी मामला सहेजें और 112 अलर्ट खोलें',
  'form.submitSave': 'मामला सहेजें',

  'form.errName': 'कृपया एक काल्पनिक नाम दर्ज करें।',
  'form.errAgeEmpty': 'कृपया उम्र दर्ज करें (1 से 120 तक पूर्ण संख्या)।',
  'form.errAgeWhole':
    'उम्र 1 से 120 के बीच पूर्ण संख्या होनी चाहिए (दशमलव या अक्षर नहीं)।',
  'form.errAgeBaby':
    'उम्र 1 से 120 के बीच पूर्ण संख्या होनी चाहिए। 1 साल से कम के शिशुओं के लिए सीधे डॉक्टर से मिलें।',
  'form.errAgeRange': 'उम्र 1 से 120 के बीच पूर्ण संख्या होनी चाहिए।',
  'form.errProblemEmpty':
    'कृपया थोड़ा और विवरण जोड़ें ताकि डॉक्टर आपकी मदद कर सकें (कम से कम 15 अक्षर लिखें)।',
  'form.errProblemShort':
    'कृपया थोड़ा और विवरण जोड़ें ताकि डॉक्टर आपकी मदद कर सकें (कम से कम 15 अक्षर)।',
  'form.errDurationEmpty': 'कृपया अवधि की संख्या दर्ज करें।',
  'form.errDurationInvalid': 'कृपया 1 या उससे अधिक की पूर्ण संख्या दर्ज करें।',
  'form.errDurationUnit':
    'कृपया एक इकाई चुनें (घंटे, दिन, सप्ताह, या महीने)।',
  'form.missingAge': 'उम्र',
  'form.missingProblem': 'समस्या का विवरण',
  'form.missingProblemDetail': 'समस्या में अधिक विवरण (कम से कम 15 अक्षर)',
  'form.missingDuration': 'अवधि',
  'form.missingSummary':
    'कृपया थोड़ा और विवरण जोड़ें ताकि डॉक्टर आपकी मदद कर सकें। छूटी हुई जानकारी: {gaps}।',

  'urgent.badge': 'आपातकालीन चेतावनी',
  'urgent.title': 'अभी तुरंत चिकित्सीय मदद लें',
  'urgent.defaultMessage':
    'एक या अधिक आपातकालीन चेतावनी संकेत चुने गए हैं। ऑनलाइन जवाब की प्रतीक्षा न करें—तुरंत आपातकालीन सेवा को कॉल करें या नज़दीकी अस्पताल जाएँ।',
  'urgent.outOfScope':
    'यह आपातकालीन स्थिति हो सकती है। कृपया अभी 112 पर कॉल करें या नज़दीकी अस्पताल जाएँ। यह ऐप आपातकालीन स्थिति नहीं संभाल सकता।',
  'urgent.indicatorsTitle': 'पहचाने गए आपातकालीन संकेत:',
  'urgent.savedNote':
    'आपका ज़रूरी विवरण सहेज लिया गया है और डॉक्टर डैशबोर्ड में सबसे ऊपर रखा गया है।',
  'urgent.call112': '112 पर कॉल करें',
  'urgent.back': 'वापस जाएँ',
  'urgent.viewDoctor': 'डॉक्टर डैशबोर्ड देखें',

  'saved.badge': 'सहेजा गया',
  'saved.title': 'मामला सहेजा गया',
  'saved.subtitle':
    'आपका काल्पनिक विवरण सहेज लिया गया है और अब मेरे रिकॉर्ड तथा डॉक्टर डैशबोर्ड में दिखाई देगा।',
  'saved.name': 'काल्पनिक नाम',
  'saved.age': 'उम्र',
  'saved.duration': 'अवधि',
  'saved.problem': 'समस्या',
  'saved.savedAt': 'सहेजने का समय',
  'saved.viewRecords': 'मेरे रिकॉर्ड देखें',
  'saved.submitAnother': 'एक और मामला भेजें',
  'saved.backLanding': 'होम पर वापस जाएँ',

  'records.title': 'मेरे रिकॉर्ड',
  'records.subtitle':
    'लॉग-इन मरीज़ के काल्पनिक रिकॉर्ड। डॉक्टर के जवाब नीचे "Demo reply" लेबल के साथ दिखेंगे।',
  'records.newFormBtn': 'नया मरीज़ फ़ॉर्म',
  'records.loading': 'आपके सहेजे गए रिकॉर्ड लोड हो रहे हैं...',
  'records.errorPrefix': 'रिकॉर्ड लोड करने में त्रुटि:',
  'records.emptyTitle': 'अभी कोई सहेजा गया मामला नहीं है',
  'records.emptySignedIn':
    'यहाँ अपना रिकॉर्ड और डॉक्टर के डेमो जवाब देखने के लिए मरीज़ फ़ॉर्म में एक काल्पनिक मामला भेजें।',
  'records.emptySignedOut':
    'अभी कोई मरीज़ सत्र सक्रिय नहीं है। अनाम सत्र शुरू करने और अपना पहला काल्पनिक मामला सहेजने के लिए मरीज़ फ़ॉर्म भरें।',
  'records.goToForm': 'मरीज़ फ़ॉर्म पर जाएँ',

  'card.age': 'उम्र:',
  'card.duration': 'अवधि:',
  'card.saved': 'सहेजा गया:',
  'card.urgentBadge': 'ज़रूरी चेतावनी',
  'card.noWarningBadge': 'कोई चेतावनी टिक नहीं',
  'card.warningsTicked': 'चयनित आपातकालीन चेतावनियाँ:',
  'card.reportedProblem': 'बताई गई समस्या:',
  'card.repliesTitle': 'जवाब',

  'doctor.title': 'डॉक्टर डैशबोर्ड',
  'doctor.checkingAuth': 'डॉक्टर साइन-इन स्थिति की जाँच हो रही है...',
  'doctor.signInTitle': 'डॉक्टर साइन इन',
  'doctor.signInSubtitle':
    'सभी मरीज़ मामले देखने और जवाब भेजने के लिए सत्यापित डॉक्टर ईमेल और पासवर्ड से साइन इन करें।',
  'doctor.emailLabel': 'ईमेल',
  'doctor.emailPlaceholder': 'doctor@example.com',
  'doctor.passwordLabel': 'पासवर्ड',
  'doctor.passwordPlaceholder': 'पासवर्ड दर्ज करें',
  'doctor.errEmail': 'कृपया अपना ईमेल दर्ज करें।',
  'doctor.errPassword': 'कृपया अपना पासवर्ड दर्ज करें।',
  'doctor.signingInStatus': 'साइन इन और डॉक्टर खाते की जाँच हो रही है...',
  'doctor.signInBtn': 'साइन इन करें',
  'doctor.signingInBtn': 'साइन इन हो रहा है...',
  'doctor.subtitle':
    'ज़रूरी मामले सबसे पहले दिखाए गए हैं। यहाँ सहेजे गए जवाब मेरे रिकॉर्ड में "Demo reply" लेबल के साथ दिखते हैं।',
  'doctor.signedInAs': '{email} के रूप में साइन इन',
  'doctor.totalBadge': 'कुल: {count}',
  'doctor.urgentBadge': 'ज़रूरी: {count}',
  'doctor.signOutBtn': 'साइन आउट',
  'doctor.signingOutBtn': 'साइन आउट हो रहा है...',
  'doctor.demoNote':
    'डेमो दृश्य: जवाब डेटाबेस में सहेजे जाते हैं लेकिन वे वास्तविक चिकित्सीय सलाह नहीं हैं। केवल काल्पनिक डेटा उपयोग करें।',
  'doctor.loadingCases': 'मरीज़ों के मामले लोड हो रहे हैं...',
  'doctor.errorLoadingPrefix': 'मामले लोड करने में त्रुटि:',
  'doctor.emptyTitle': 'अभी कोई मरीज़ मामला दर्ज नहीं हुआ है',
  'doctor.emptySubtitle':
    'ज़रूरी क्रम और डेमो जवाब जाँचने के लिए मरीज़ फ़ॉर्म में एक काल्पनिक मामला भेजें।',
  'doctor.openFormBtn': 'मरीज़ फ़ॉर्म खोलें',
  'doctor.summarizeBtn': 'AI से सारांश बनाएँ',
  'doctor.summarizingBtn': 'सारांश बन रहा है...',
  'doctor.aiLabel': 'डॉक्टर की समीक्षा के लिए AI ड्राफ्ट। चिकित्सीय सलाह नहीं।',
  'doctor.writeReplyLabel': 'डेमो जवाब लिखें',
  'doctor.replyPlaceholder': 'मरीज़ को अपना जवाब लिखें',
  'doctor.errReplyEmpty': 'भेजने से पहले कृपया जवाब लिखें।',
  'doctor.sendReplyBtn': 'डेमो जवाब भेजें',
  'doctor.sendingReplyBtn': 'भेजा जा रहा है...',
  'doctor.prakritiBadge': 'प्रकृति: {dominant} ({vata}/{pitta}/{kapha}%)',

  'records.prakritiTitle': 'नवीनतम प्रकृति परिणाम',
  'records.prakritiLoading': 'आपका नवीनतम प्रकृति परिणाम लोड हो रहा है...',
  'records.prakritiEmpty': 'आपने अभी तक प्रकृति क्विज़ पूरा नहीं किया है।',
  'records.prakritiTakeBtn': 'प्रकृति क्विज़ लें',
  'records.prakritiRetakeBtn': 'दोबारा क्विज़ लें',

  'prakriti.title': 'प्रकृति क्विज़',
  'prakriti.subtitle':
    'अपनी सामान्य और लंबे समय से चली आ रही प्रवृत्तियों के बारे में 10 सरल प्रश्नों के उत्तर दें।',
  'prakriti.disclaimer':
    'केवल शैक्षिक जानकारी के लिए। यह कोई चिकित्सीय निदान या उपचार की सलाह नहीं है।',
  'prakriti.progress': 'प्रश्न {current} / {total}',
  'prakriti.back': 'पीछे',
  'prakriti.next': 'आगे',
  'prakriti.finish': 'परिणाम देखें',
  'prakriti.selectPrompt': 'आगे बढ़ने से पहले कृपया एक विकल्प चुनें।',
  'prakriti.resultTitle': 'आपका प्रकृति सारांश',
  'prakriti.dominantLabel': 'प्रमुख प्रवृत्ति:',
  'prakriti.saving': 'आपका परिणाम सहेजा जा रहा है...',
  'prakriti.savedNote': 'परिणाम आपके रिकॉर्ड में सहेजा गया।',
  'prakriti.saveError': 'परिणाम सहेजा नहीं जा सका: {error}',
  'prakriti.retakeBtn': 'दोबारा क्विज़ लें',
  'prakriti.viewRecordsBtn': 'मेरे रिकॉर्ड देखें',

  'prakriti.dosha.Vata': 'वात',
  'prakriti.dosha.Pitta': 'पित्त',
  'prakriti.dosha.Kapha': 'कफ',
  'prakriti.dosha.Mixed': 'मिश्रित',

  'prakriti.desc.Vata':
    'वात प्रवृत्ति को आमतौर पर हल्की, तेज़ और ऊर्जा, भूख व दिनचर्या में बदलती रहने वाली माना जाता है।',
  'prakriti.desc.Pitta':
    'पित्त प्रवृत्ति को आमतौर पर गर्म, तीक्ष्ण, केंद्रित और नियमित भूख व उत्साह वाली माना जाता है।',
  'prakriti.desc.Kapha':
    'कफ प्रवृत्ति को आमतौर पर शांत, स्थिर, संतुलित और टिकाऊ ऊर्जा वाली माना जाता है।',
  'prakriti.desc.Mixed':
    'आपके उत्तर एक से अधिक प्रवृत्तियों में लगभग संतुलित हैं, जो बहुत सामान्य है।',

  'prakriti.q1.prompt': '1. आपकी प्राकृतिक शारीरिक बनावट कैसी है?',
  'prakriti.q1.vata': 'पतला या हल्का शरीर, वजन बढ़ना मुश्किल',
  'prakriti.q1.pitta': 'मध्यम, चुस्त या संतुलित शरीर',
  'prakriti.q1.kapha': 'चौड़ा या मज़बूत शरीर, वजन आसानी से बढ़ता है',

  'prakriti.q2.prompt': '2. आपकी सामान्य भूख कैसी रहती है?',
  'prakriti.q2.vata': 'अनियमित—कभी तेज़ भूख, कभी खाना याद नहीं रहता',
  'prakriti.q2.pitta': 'तेज़ और नियमित—भोजन देर होने पर चिड़चिड़ाहट होती है',
  'prakriti.q2.kapha': 'संतुलित और हल्की—आसानी से एक समय का भोजन टाल सकते हैं',

  'prakriti.q3.prompt': '3. आपकी नींद आमतौर पर कैसी रहती है?',
  'prakriti.q3.vata': 'हल्की नींद, जल्दी खुल जाती है या मन सक्रिय रहता है',
  'prakriti.q3.pitta': 'मध्यम और अच्छी नींद, पर रात में गर्मी लग सकती है',
  'prakriti.q3.kapha': 'गहरी और लंबी नींद, देर तक सोना अच्छा लगता है',

  'prakriti.q4.prompt': '4. तनाव में आपकी सामान्य प्रतिक्रिया क्या होती है?',
  'prakriti.q4.vata': 'जल्दी चिंता, बेचैनी या घबराहट महसूस होती है',
  'prakriti.q4.pitta': 'अधीरता, झुंझलाहट या तेज़ प्रतिक्रिया आती है',
  'prakriti.q4.kapha': 'शांत और चुप रहते हैं, टकराव से बचना पसंद करते हैं',

  'prakriti.q5.prompt': '5. आपकी त्वचा आमतौर पर कैसी रहती है?',
  'prakriti.q5.vata': 'रूखी, खुरदरी या छूने में ठंडी',
  'prakriti.q5.pitta': 'गर्म, संवेदनशील या जल्दी लाल होने वाली',
  'prakriti.q5.kapha': 'मुलायम, चिकनी और स्वाभाविक रूप से नमी युक्त',

  'prakriti.q6.prompt': '6. आपकी दैनिक ऊर्जा कैसी रहती है?',
  'prakriti.q6.vata': 'तेज़ शुरुआत, पर जल्दी थकान महसूस होती है',
  'prakriti.q6.pitta': 'केंद्रित, लक्ष्य-उन्मुख और सक्रिय',
  'prakriti.q6.kapha': 'शुरुआत धीमी, पर लंबे समय तक टिकने वाली ऊर्जा',

  'prakriti.q7.prompt': '7. कौन-सा मौसम आपको सबसे अधिक असहज लगता है?',
  'prakriti.q7.vata': 'ठंडा, सूखा और तेज़ हवा वाला मौसम',
  'prakriti.q7.pitta': 'गर्म और उमस भरा मौसम',
  'prakriti.q7.kapha': 'ठंडा, नमी भरा और बादलों वाला मौसम',

  'prakriti.q8.prompt': '8. अधिकतर समय आपका पाचन कैसा रहता है?',
  'prakriti.q8.vata': 'बदलता रहता है—गैस या अनियमितता जल्दी होती है',
  'prakriti.q8.pitta': 'तेज़ और मज़बूत—गर्मी या खट्टापन महसूस हो सकता है',
  'prakriti.q8.kapha': 'धीमा और स्थिर—भारी भोजन के बाद आलस्य या भारीपन लगता है',

  'prakriti.q9.prompt': '9. आपके बोलने और चलने का अंदाज़ कैसा है?',
  'prakriti.q9.vata': 'तेज़, बातूनी और चुस्त',
  'prakriti.q9.pitta': 'स्पष्ट, सीधा और निर्णायक',
  'prakriti.q9.kapha': 'शांत, सधा हुआ और सहज',

  'prakriti.q10.prompt': '10. आप नई बातें कैसे याद रखते हैं?',
  'prakriti.q10.vata': 'जल्दी सीखते हैं, लेकिन जल्दी भूल भी जाते हैं',
  'prakriti.q10.pitta': 'विवरण और क्रम साफ़-साफ़ याद रहते हैं',
  'prakriti.q10.kapha': 'आराम से सीखते हैं और लंबे समय तक याद रखते हैं',

  'readings.title': 'मेरी रीडिंग्स',
  'readings.subtitle':
    'अभ्यास के लिए सहेजी गई काल्पनिक स्वास्थ्य रीडिंग्स और 7 दिनों के ट्रेंड चार्ट।',
  'readings.disclaimer':
    'डेमो डेटा, किसी असली डिवाइस से नहीं। यह चिकित्सीय सलाह नहीं है।',
  'readings.generateBtn': 'डेमो रीडिंग्स बनाएँ',
  'readings.generatingBtn': 'बनाई जा रही हैं...',
  'readings.generatedNote': '7 दिनों की काल्पनिक रीडिंग्स जोड़ी गईं।',
  'readings.manualTitle': 'एक रीडिंग जोड़ें',
  'readings.kindLabel': 'रीडिंग का प्रकार',
  'readings.valueLabel': 'मान',
  'readings.addBtn': 'रीडिंग जोड़ें',
  'readings.addingBtn': 'सहेजा जा रहा है...',
  'readings.errRange': '{min} से {max} {unit} के बीच मान दर्ज करें।',
  'readings.loading': 'रीडिंग्स लोड हो रही हैं...',
  'readings.empty':
    'अभी कोई रीडिंग नहीं है। 7 दिनों की डेमो रीडिंग्स बनाएँ या ऊपर से जोड़ें।',
  'readings.doctorEmpty': 'इस मरीज़ के लिए अभी कोई काल्पनिक रीडिंग दर्ज नहीं है।',
  'readings.latest': 'नवीनतम: {value} {unit}',
  'readings.typicalRange': 'सामान्य सीमा: {min}–{max} {unit}',
  'readings.showDoctor': 'कृपया अपने डॉक्टर को दिखाएँ',
  'readings.trendLabel': 'ट्रेंड:',
  'readings.trend.rising': 'बढ़ रहा है',
  'readings.trend.steady': 'स्थिर',
  'readings.trend.falling': 'घट रहा है',
  'readings.trend.insufficient': 'कम से कम 2 दिनों की रीडिंग्स चाहिए',

  'readings.kind.bp_sys': 'रक्तचाप (ऊपरी / सिस्टोलिक)',
  'readings.kind.bp_dia': 'रक्तचाप (निचला / डायस्टोलिक)',
  'readings.kind.pulse': 'नब्ज़ (पल्स)',
  'readings.kind.temp': 'तापमान',
  'readings.kind.sugar': 'ब्लड शुगर',

  'doctor.viewReadingsBtn': 'रीडिंग्स देखें',
  'doctor.hideReadingsBtn': 'रीडिंग्स छिपाएँ',
  'doctor.readingsTitle': 'मरीज़ की रीडिंग्स (केवल देखने के लिए)',
  'doctor.readingsLoading': 'मरीज़ की रीडिंग्स लोड हो रही हैं...',
  'doctor.pulseMiniTitle': 'नब्ज़ (हाल की रीडिंग्स, डेमो डेटा)',
  'doctor.pulseMiniEmpty': 'अभी कोई नब्ज़ रीडिंग नहीं है।',

  'landing.emergencyBtn': 'आपातकाल: 112 कॉल करें',

  'nav.more': 'अधिक',

  'shell.offlineBanner':
    'ऑफ़लाइन। ऑनलाइन लौटने तक बदलाव प्रतीक्षा करेंगे।',
  'shell.moreTitle': 'अधिक विकल्प',
  'shell.closeMore': 'बंद करें',
  'shell.previewRoleLabel': 'भूमिका के रूप में पूर्वावलोकन',
  'shell.previewNotice':
    'केवल लेआउट पूर्वावलोकन। वास्तविक पहुँच अभी भी डेटाबेस द्वारा नियंत्रित है।',

  'roles.patient': 'मरीज़',
  'roles.doctor': 'डॉक्टर',
  'roles.pharmacy': 'फ़ार्मेसी',
  'roles.farmer': 'किसान',
  'roles.buyer': 'खरीदार',
  'roles.health_worker': 'स्वास्थ्य कार्यकर्ता',
  'roles.admin': 'एडमिन',

  'sections.health': 'स्वास्थ्य',
  'sections.cases': 'मामले',
  'sections.quickmeds': 'क्विकमेड्स',
  'sections.agri': 'कृषि',
  'sections.marketplace': 'बाज़ार',
  'sections.platform': 'प्लेटफ़ॉर्म',

  'planned.badge': 'नियोजित मॉड्यूल',
  'planned.goHome': 'स्वास्थ्य होम पर वापस जाएँ',
  'planned.pharmacyTitle': 'क्विकमेड्स फ़ार्मेसी ऑर्डर',
  'planned.pharmacyDesc':
    'आने वाले प्रिस्क्रिप्शन ऑर्डर, स्टॉक और डिलीवरी स्थिति चरण 2 के लिए नियोजित हैं। केवल लेआउट पूर्वावलोकन।',
  'planned.farmerTitle': 'कृषि और पौधा मार्गदर्शन',
  'planned.farmerDesc':
    'पौधों की जानकारी, पत्ती स्कैनर और उपज सूची चरण 3–4 के लिए नियोजित हैं। केवल लेआउट पूर्वावलोकन।',
  'planned.buyerTitle': 'आयुर्वेदिक उपज बाज़ार',
  'planned.buyerDesc':
    'उपज ब्राउज़ करना, गुणवत्ता जाँच और खरीदार पूछताछ चरण 4 के लिए नियोजित हैं। केवल लेआउट पूर्वावलोकन।',
  'planned.healthWorkerTitle': 'स्वास्थ्य कार्यकर्ता फ़ील्ड कतार',
  'planned.healthWorkerDesc':
    'सहायता प्राप्त पंजीकरण, गाँव सूची और ऑफ़लाइन सिंक कतार चरण 5 के लिए नियोजित हैं। केवल लेआउट पूर्वावलोकन।',
  'planned.adminTitle': 'प्लेटफ़ॉर्म एडमिन और लॉग',
  'planned.adminDesc':
    'प्रभाव डैशबोर्ड, गतिविधि लॉग और भूमिका प्रबंधन चरण 5 के लिए नियोजित हैं। केवल लेआउट पूर्वावलोकन।',
  'app.navLabel': 'मुख्य नेविगेशन',
  'shell.soonBadge': 'जल्द',
  'nav.pharmacy': 'फ़ार्मेसी ऑर्डर',
  'nav.agri': 'पौधा व पत्ती सहायता',
  'nav.marketplace': 'उपज बाज़ार',
  'nav.fieldQueue': 'फ़ील्ड कतार',
  'nav.admin': 'एडमिन व लॉग',
}
