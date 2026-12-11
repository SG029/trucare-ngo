// English / Hindi strings for the teen-facing screens. Missing keys fall back to English.
const hi = {
  'Home': 'होम', 'Talk': 'बात करें', 'Circles': 'सर्कल', 'Me': 'मैं', 'Get help': 'मदद लें', 'Exit': 'बाहर',
  'Log in': 'लॉग इन', 'Join with my NGO code': 'NGO कोड से जुड़ें', 'I already have an account': 'मेरा पहले से अकाउंट है',
  'Good morning': 'सुप्रभात', 'Good afternoon': 'नमस्ते', 'Good evening': 'शुभ संध्या',
  'Want to talk to someone?': 'किसी से बात करनी है?',
  'Your NGO counsellors are here to listen whenever you need a safe, private chat.': 'जब भी आपको सुरक्षित, निजी बातचीत चाहिए, आपके NGO काउंसलर सुनने के लिए यहाँ हैं।',
  'I want to talk': 'मुझे बात करनी है', 'Your counsellor': 'आपके काउंसलर', 'Message': 'संदेश',
  'Your next circle': 'आपका अगला सर्कल', 'Upcoming circles': 'आने वाले सर्कल', 'This week': 'इस हफ़्ते',
  'Small win today?': 'आज की छोटी जीत?', 'Save my win': 'मेरी जीत सेव करें', 'Join': 'जुड़ें', 'Going ✓': 'जा रहे हैं ✓',
  'Opens 10 min before': '10 मिनट पहले खुलेगा', 'Online now': 'अभी ऑनलाइन', 'Away': 'अभी उपलब्ध नहीं',
  'Get help now': 'अभी मदद लें', 'You did the right thing by reaching out.': 'आपने संपर्क करके सही किया।', 'Close': 'बंद करें',
  'Message my counsellor': 'मेरे काउंसलर को संदेश', 'Free 24/7 helplines': 'मुफ़्त 24/7 हेल्पलाइन',
  "We've let the counsellors know. Someone will reply soon.": 'हमने काउंसलर को बता दिया है। जल्द ही कोई जवाब देगा।',
  'Cancel request': 'अनुरोध रद्द करें', 'If it’s urgent, call now': 'अगर ज़रूरी है, अभी कॉल करें',
  'Send': 'भेजें', 'Write a message…': 'संदेश लिखें…', 'Book a session': 'सेशन बुक करें',
  'Group circles': 'ग्रुप सर्कल', "I'll come": 'मैं आऊँगा/आऊँगी', 'Me & settings': 'मैं और सेटिंग्स', 'Language': 'भाषा',
  'Log out': 'लॉग आउट', 'Welcome back': 'फिर से स्वागत है', 'Next': 'आगे', 'Back': 'पीछे',
  'Enter your NGO code': 'अपना NGO कोड डालें', 'Create your login': 'अपना लॉगिन बनाएँ', "When's your birthday?": 'आपका जन्मदिन कब है?',
  'What should we call you?': 'हम आपको क्या बुलाएँ?', "Who's your parent or guardian?": 'आपके माता-पिता या अभिभावक कौन हैं?',
  'Almost there!': 'बस थोड़ा और!', 'Need to talk right now?': 'अभी बात करनी है?',
  "You don't have to figure it out alone.": 'आपको सब अकेले नहीं सुलझाना है।',
};
export function translate(lang, s) { return lang === 'hi' ? hi[s] || s : s; }
