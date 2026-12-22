import { Injectable, inject } from '@angular/core';
import { LocalStoreService } from '../storage/local-store';

const en = {
  calculator:'Calculator', basic:'Basic', gst:'GST', discount:'Discount', history:'History', settings:'Settings', help:'Help', installApp:'Install app', updateApp:'Update app',
  basicTitle:'Basic calculator', gstTitle:'GST calculator', discountTitle:'Discount calculator',
  expression:'Expression', result:'Result', displayLabel:'Calculator display', keypadLabel:'Calculator keypad', modesLabel:'Calculator modes', clear:'Clear all', backspace:'Backspace', sign:'Toggle sign', equals:'Equals',
  everyday:'Everyday maths, made clear', percentHelp:'For addition and subtraction, a percent is based on the preceding value. Example: 200 + 10% = 220.',
  gstIntro:'Enter the rate that applies to your item. Displayed currency values are rounded to two decimals.', amount:'Amount', gstAmountHelp:'Enter the price before or after GST, according to the mode.', gstRate:'GST rate (%)', calculation:'Calculation', addGst:'Add GST to base amount', removeGst:'Remove GST from total', calculateGst:'Calculate GST', breakdown:'Breakdown', baseAmount:'Base amount', gstAmount:'GST amount', total:'Total', copyTotal:'Copy total', copied:'Copied', gstFine:'Confirm the correct GST rate for your item. This tool is for calculation, not tax advice.',
  discountIntro:'Find your savings and final price. Displayed currency values are rounded to two decimals.', originalPrice:'Original price', discountType:'Discount type', percentage:'Percentage (%)', fixedAmount:'Fixed amount (₹)', discountPercent:'Discount percentage', discountAmount:'Discount amount', calculateDiscount:'Calculate discount', youSave:'You save', finalPrice:'Final price', copyFinal:'Copy final price', discountFine:'A fixed discount cannot exceed the original price.',
  historyIntro:'Completed calculations are stored only on this device.', emptyHistory:'No calculations saved yet.', copy:'Copy', delete:'Delete', clearHistory:'Clear history', clearConfirm:'Delete all saved calculations on this device?',
  language:'Language', theme:'Theme', system:'System', light:'Light', dark:'Dark', decimalDisplay:'Decimal display', fullPrecision:'Full precision', twoDecimals:'Two decimal places', settingsIntro:'Preferences are saved on this device.', storageWarning:'Local storage is unavailable; changes may not persist.',
  helpTitle:'Help', helpIntro:'Use the keypad or your keyboard to enter expressions. Enter evaluates; Escape clears; Backspace removes the last character.', helpGst:'For an inclusive price of ₹1180 at 18% GST, the base is ₹1000 and the tax is ₹180.', backTo:'Back to calculator', copyFailed:'Could not copy the result',
  about:'About', aboutIntro:'ARIVITHAI is an everyday calculator for arithmetic, GST and discounts. It has no account or ads.', aboutOffline:'The installed web app works offline after its first complete online load. Calculation history and preferences stay on this device.', aboutRounding:'GST and discount amounts are displayed to two decimal places. Confirm the GST rate that applies to your item.',
  privacy:'Privacy policy', privacyIntro:'ARIVITHAI does not require an account. Its calculator features run on your device.', privacyStoredTitle:'Information stored on your device', privacyStored:'The web calculator keeps saved foods, recipes, meals, usage, prices, water logs and targets in this browser. Clearing site data removes them. Barcode photos are processed locally. Completed calculations, language, theme and display preferences are stored in local browser or app storage. They are not synchronized between devices.', privacySharingTitle:'Sharing', privacySharing:'The calculator does not send your calculations or history to a server. When you visit the website, the hosting provider may process standard connection information needed to serve the page.', privacyDeleteTitle:'Deleting your data', privacyDelete:'Use Clear history to remove saved calculations. Clearing browser or app storage removes history and preferences. Uninstalling the app may also remove them.', privacyOfflineTitle:'Offline use', privacyOffline:'The web app caches its files for offline use after a successful online load. Offline calculations do not require a network connection.',
  privacyContactTitle:'Contact',
} as const;
type Key = keyof typeof en;
const ta: Record<Key, string> = {
  calculator:'கணிப்பான்', basic:'அடிப்படை', gst:'ஜிஎஸ்டி', discount:'தள்ளுபடி', history:'வரலாறு', settings:'அமைப்புகள்', help:'உதவி', installApp:'செயலியை நிறுவு', updateApp:'செயலியை புதுப்பி',
  basicTitle:'அடிப்படை கணிப்பான்', gstTitle:'ஜிஎஸ்டி கணிப்பான்', discountTitle:'தள்ளுபடி கணிப்பான்',
  expression:'கணக்கு', result:'விடை', displayLabel:'கணிப்பான் காட்சி', keypadLabel:'கணிப்பான் விசைப்பலகை', modesLabel:'கணிப்பான் வகைகள்', clear:'அனைத்தையும் அழி', backspace:'கடைசி எழுத்தை அழி', sign:'குறியை மாற்று', equals:'சமம்',
  everyday:'அன்றாடக் கணக்குகள் எளிதாக', percentHelp:'கூட்டல் மற்றும் கழித்தலில் சதவீதம் முன் உள்ள மதிப்பைச் சார்ந்தது. எ.கா. 200 + 10% = 220.',
  gstIntro:'உங்கள் பொருளுக்கான வரி விகிதத்தை உள்ளிடவும். பண மதிப்புகள் இரண்டு தசம இடங்களுக்கு வட்டமிடப்படும்.', amount:'தொகை', gstAmountHelp:'தேர்ந்தெடுத்த முறைக்கேற்ப வரிக்கு முன் அல்லது பின் உள்ள விலையை உள்ளிடவும்.', gstRate:'ஜிஎஸ்டி விகிதம் (%)', calculation:'கணக்கீடு', addGst:'அடிப்படைத் தொகையுடன் வரி சேர்', removeGst:'மொத்தத்திலிருந்து வரியை நீக்கு', calculateGst:'ஜிஎஸ்டி கணக்கிடு', breakdown:'விவரம்', baseAmount:'அடிப்படைத் தொகை', gstAmount:'வரித் தொகை', total:'மொத்தம்', copyTotal:'மொத்தத்தை நகலெடு', copied:'நகலெடுக்கப்பட்டது', gstFine:'உங்கள் பொருளுக்கான சரியான வரி விகிதத்தை உறுதிசெய்க. இது வரி ஆலோசனை அல்ல.',
  discountIntro:'சேமிப்பையும் இறுதி விலையையும் காண்க. பண மதிப்புகள் இரண்டு தசம இடங்களுக்கு வட்டமிடப்படும்.', originalPrice:'அசல் விலை', discountType:'தள்ளுபடி வகை', percentage:'சதவீதம் (%)', fixedAmount:'நிலையான தொகை (₹)', discountPercent:'தள்ளுபடி சதவீதம்', discountAmount:'தள்ளுபடித் தொகை', calculateDiscount:'தள்ளுபடி கணக்கிடு', youSave:'சேமிப்பு', finalPrice:'இறுதி விலை', copyFinal:'இறுதி விலையை நகலெடு', discountFine:'நிலையான தள்ளுபடி அசல் விலையை மீறக்கூடாது.',
  historyIntro:'முடிக்கப்பட்ட கணக்குகள் இந்தச் சாதனத்தில் மட்டும் சேமிக்கப்படும்.', emptyHistory:'இன்னும் கணக்குகள் சேமிக்கப்படவில்லை.', copy:'நகலெடு', delete:'நீக்கு', clearHistory:'வரலாற்றை அழி', clearConfirm:'இந்தச் சாதனத்தில் சேமித்த எல்லா கணக்குகளையும் நீக்கவா?',
  language:'மொழி', theme:'தோற்றம்', system:'சாதன அமைப்பு', light:'ஒளி', dark:'இருள்', decimalDisplay:'தசமக் காட்சி', fullPrecision:'முழு துல்லியம்', twoDecimals:'இரண்டு தசம இடங்கள்', settingsIntro:'விருப்பங்கள் இந்தச் சாதனத்தில் சேமிக்கப்படும்.', storageWarning:'உள்ளூர் சேமிப்பு கிடைக்கவில்லை; மாற்றங்கள் நிலைக்காமல் போகலாம்.',
  helpTitle:'உதவி', helpIntro:'கணக்கை உள்ளிட விசைப்பலகையைப் பயன்படுத்தவும். Enter கணக்கிடும்; Escape அழிக்கும்; Backspace கடைசி எழுத்தை நீக்கும்.', helpGst:'18% வரி உட்பட்ட ₹1180 விலையில் அடிப்படை ₹1000, வரி ₹180.', backTo:'கணிப்பானுக்குத் திரும்பு', copyFailed:'விடையை நகலெடுக்க முடியவில்லை',
  about:'பற்றி', aboutIntro:'ARIVITHAI என்பது அடிப்படைக் கணக்குகள், ஜிஎஸ்டி மற்றும் தள்ளுபடிக்கான கணிப்பான். கணக்கு உருவாக்கவோ விளம்பரங்களைப் பார்க்கவோ தேவையில்லை.', aboutOffline:'நிறுவப்பட்ட இணையச் செயலி முதல் முழுமையான இணையப் பதிவிறக்கத்திற்குப் பிறகு இணையமின்றி இயங்கும். கணக்கு வரலாறும் விருப்பங்களும் இந்தச் சாதனத்தில் இருக்கும்.', aboutRounding:'ஜிஎஸ்டி மற்றும் தள்ளுபடித் தொகைகள் இரண்டு தசம இடங்களுக்கு வட்டமிடப்படும். உங்கள் பொருளுக்குப் பொருந்தும் வரி விகிதத்தை உறுதிசெய்க.',
  privacy:'தனியுரிமைக் கொள்கை', privacyIntro:'ARIVITHAI-க்கு பயனர் கணக்கு தேவையில்லை. கணக்கீடுகள் உங்கள் சாதனத்திலேயே நடக்கும்.', privacyStoredTitle:'சாதனத்தில் சேமிக்கப்படும் தகவல்', privacyStored:'உணவு, சமையல் குறிப்புகள், விலை, தண்ணீர் பதிவுகள் மற்றும் இலக்குகள் இந்த உலாவியில் சேமிக்கப்படும். தளத் தரவை அழித்தால் இவை நீங்கும். முடிக்கப்பட்ட கணக்குகள், மொழி, தோற்றம் மற்றும் காட்சி விருப்பங்கள் உலாவி அல்லது செயலியின் உள்ளூர் சேமிப்பகத்தில் இருக்கும். அவை சாதனங்களுக்கு இடையே ஒத்திசைக்கப்படாது.', privacySharingTitle:'தகவல் பகிர்வு', privacySharing:'உங்கள் கணக்குகளோ வரலாறோ சேவையகத்திற்கு அனுப்பப்படுவதில்லை. இணையதளத்தைப் பார்க்கும்போது பக்கத்தை வழங்கத் தேவையான வழக்கமான இணைப்புத் தகவலை வலை வழங்குநர் கையாளலாம்.', privacyDeleteTitle:'தகவலை நீக்குதல்', privacyDelete:'சேமித்த கணக்குகளை நீக்க வரலாற்றை அழி என்பதைப் பயன்படுத்தவும். உலாவி அல்லது செயலிச் சேமிப்பகத்தை அழித்தால் வரலாறும் விருப்பங்களும் நீங்கும். செயலியை நிறுவல் நீக்கினாலும் அவை நீங்கலாம்.', privacyOfflineTitle:'இணையமற்ற பயன்பாடு', privacyOffline:'முதல் முழுமையான இணையப் பதிவிறக்கத்திற்குப் பிறகு செயலியின் கோப்புகள் இணையமற்ற பயன்பாட்டிற்காகச் சேமிக்கப்படும். இணையமின்றியும் கணக்கிடலாம்.',
  privacyContactTitle:'தொடர்பு',
};
const tamilErrors: Record<string, string> = {
  'Enter an expression':'கணக்கை உள்ளிடவும்', 'Expression is too long':'கணக்கு மிக நீளமாக உள்ளது',
  'Invalid number':'தவறான எண்', 'Unsupported character':'பயன்படுத்த முடியாத எழுத்து',
  'Incomplete expression':'முழுமையற்ற கணக்கு', 'Missing closing parenthesis':'மூடும் அடைப்புக்குறி இல்லை',
  'Invalid expression':'தவறான கணக்கு', 'Too many nested parentheses':'அதிகமான அடைப்புக்குறிகள்',
  'Cannot divide by zero':'பூஜ்ஜியத்தால் வகுக்க முடியாது', 'Result is out of range':'விடை வரம்பை மீறுகிறது',
  'Enter a valid amount':'சரியான தொகையை உள்ளிடவும்', 'Enter a valid GST rate':'சரியான வரி விகிதத்தை உள்ளிடவும்',
  'Enter a valid original price':'சரியான அசல் விலையை உள்ளிடவும்', 'Enter a valid discount':'சரியான தள்ளுபடியை உள்ளிடவும்',
  'GST rate must be 100% or less':'வரி விகிதம் 100% அல்லது குறைவாக இருக்க வேண்டும்',
  'Discount percent must be 100% or less':'தள்ளுபடி சதவீதம் 100% அல்லது குறைவாக இருக்க வேண்டும்',
  'Discount cannot exceed the original price':'தள்ளுபடி அசல் விலையை மீறக்கூடாது',
  'Invalid GST mode':'தவறான வரி முறை', 'Invalid discount type':'தவறான தள்ளுபடி வகை',
  'Calculation failed':'கணக்கிட முடியவில்லை', 'Could not copy the result':'விடையை நகலெடுக்க முடியவில்லை',
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private store = inject(LocalStoreService);
  t(key: Key): string { return this.store.language() === 'ta' ? ta[key] : en[key]; }
  error(message: string): string { return this.store.language() === 'ta' ? tamilErrors[message] ?? message : message; }
}
