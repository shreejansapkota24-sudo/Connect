import type { PostData } from "@/lib/data";

/** Starter Nepal travel guides for /blog (shown when DB has no posts or as fallback). */
export const STARTER_POSTS: PostData[] = [
  {
    id: "starter-permits",
    slug: "nepal-trekking-permits-tims-and-park-fees",
    titleEn: "Nepal Trekking Permits Explained: TIMS, ACAP & National Park Fees",
    titleNe: "नेपाल ट्रेकिङ अनुमति (TIMS र राष्ट्रिय निकुञ्ज शुल्क) गाइड",
    excerptEn: "Everything travellers need to know about trekking permits in Annapurna, Everest, Langtang and Chitwan, where to get them, and how a local guide helps.",
    excerptNe: "अन्नपूर्ण, सगरमाथा, लाङटाङ र चितवनमा चाहिने ट्रेकिङ अनुमति कहाँ र कसरी लिने भन्ने सम्पूर्ण जानकारी।",
    bodyEn: `Planning a trek in Nepal means arranging the right conservation and national park permits before hitting the trail.

## 1. Annapurna & Langtang (ACAP / LNP + TIMS)
- **ACAP (Annapurna Conservation Area Permit)** is required for Annapurna Base Camp, Poon Hill, Mardi Himal and the Annapurna Circuit.
- **TIMS (Trekkers' Information Management System)** records your emergency contact and route details.
- Permits are issued in Kathmandu (Nepal Tourism Board office, Bhrikutimandap) or Pokhara (Damside).

## 2. Everest Region (Khumbu)
- Instead of TIMS, the Everest region requires the **Khumbu Pasang Lhamu Rural Municipality Permit** (paid at Lukla or Monjo) and the **Sagarmatha National Park Entry Permit** (paid at Monjo or Kathmandu).

## 3. Chitwan National Park
- Entry permits are issued per day at the park gates in Sauraha or Kasara; your licensed nature guide handles registration at the gate.

## Tips
- Carry **2–4 passport-sized photos** and a copy of your passport and travel insurance.
- Keep **cash in NPR** for local municipality checkpoints where cards are not accepted.
- Always confirm current official fees with your verified local guide in Connect before departure, as government tariffs are updated periodically.`,
    bodyNe: `नेपालमा पदयात्रा सुरु गर्नु अघि सम्बन्धित संरक्षण क्षेत्र तथा राष्ट्रिय निकुञ्जको अनुमति लिनु आवश्यक हुन्छ।

## १. अन्नपूर्ण र लाङटाङ (ACAP र TIMS)
- अन्नपूर्ण आधार शिविर, पुन हिल, मर्दी हिमाल र अन्नपूर्ण सर्किटका लागि **ACAP अनुमति** अनिवार्य छ।
- काठमाडौँ (भृकुटीमण्डपस्थित नेपाल पर्यटन बोर्ड) वा पोखरा (ड्यामसाइड) बाट अनुमति लिन सकिन्छ।

## २. सगरमाथा (खुम्बु) क्षेत्र
- यहाँ **खुम्बु पासाङ ल्हामु गाउँपालिका प्रवेश शुल्क** (लुक्ला वा मोन्जोमा) र **सगरमाथा राष्ट्रिय निकुञ्ज प्रवेश अनुमति** आवश्यक पर्छ।

## ३. आवश्यक कागजात
- पासपोर्ट आकारका २–४ फोटो, राहदानीको प्रतिलिपि र यात्रा बीमा कागजात साथमा राख्नुहोस्।
- पहाडी चेकपोस्टमा कार्ड नचल्ने भएकाले नेपाली रुपैयाँ (नगद) राख्नुहोस्।`,
    imageUrl: "/images/everest.jpg",
    category: "Permits",
    publishedAt: "2026-11-15T06:00:00.000Z",
  },
  {
    id: "starter-best-time",
    slug: "best-time-to-visit-nepal",
    titleEn: "Best Time to Visit Nepal: Season-by-Season Weather Guide",
    titleNe: "नेपाल भ्रमण गर्ने उत्तम समय: मौसमअनुसार गाइड",
    excerptEn: "Autumn skies, spring rhododendrons, quiet winter valleys or lush monsoon trips. Pick the right season for your Nepal itinerary.",
    excerptNe: "शरदको सफा आकाश, वसन्तको गुराँस, शान्त हिउँद वा हरियाली वर्षा, तपाईंको यात्राका लागि कुन मौसम उत्तम छ?",
    bodyEn: `Nepal's geography stretches from 150 m in the Terai to 8,848 m in the Himalayas, so there is always somewhere rewarding to visit.

## Autumn (Late September – November)
- **Best overall for trekking.** Post-monsoon air is crystal clear, daytime temperatures are mild, and Dashain & Tihar festivals light up the cities.
- Book popular guides early, as this is peak season.

## Spring (March – May)
- **Warm trails and blooming rhododendrons** across Annapurna, Langtang and lower Khumbu.
- Mornings are clear; afternoons can bring light haze in the lower valleys.

## Winter (December – February)
- **Quiet trails and bright sunny days** in Kathmandu, Pokhara, Chitwan, Lumbini and lower treks like Poon Hill.
- High passes above 4,500 m can be cold or snow-bound.

## Monsoon (June – August)
- Rain brings lush waterfalls and green terraced hills, plus great conditions in rain-shadow regions like **Upper Mustang** and **Dolpo**.`,
    bodyNe: `तराईदेखि हिमालसम्म फैलिएको नेपालमा वर्षको जुनसुकै समयमा घुम्न मिल्ने गन्तव्य छन्।

## शरद ऋतु (असोज – मंसिर)
- ट्रेकिङका लागि सबैभन्दा उत्तम समय। आकाश सफा हुन्छ र दशैं-तिहारको रौनक रहन्छ।

## वसन्त ऋतु (चैत – जेठ)
- न्यानो मौसम र पहाडभरि लालीगुराँस फुल्ने सिजन।

## हिउँद (पुस – फागुन)
- काठमाडौँ, पोखरा, चितवन, लुम्बिनी र पुन हिल जस्ता कम उचाइका ट्रेकका लागि शान्त र घमाइलो समय।

## वर्षा (असार – भदौ)
- हरियाली र मुस्ताङ तथा डोल्पा जस्ता वर्षा-छाया क्षेत्रका लागि उपयुक्त।`,
    imageUrl: "/images/pokhara.jpg",
    category: "Planning",
    publishedAt: "2026-11-22T06:00:00.000Z",
  },
  {
    id: "starter-packing",
    slug: "essential-nepal-packing-list",
    titleEn: "Essential Nepal Packing List for City, Safari & Trekking",
    titleNe: "नेपाल यात्राको आवश्यक प्याकिङ सूची",
    excerptEn: "Pack light and smart for Nepal: layering basics, footwear, adapters, water filtration and what you can easily buy in Kathmandu or Pokhara.",
    excerptNe: "नेपालको शहर, सफारी र ट्रेकिङका लागि हल्का र स्मार्ट प्याकिङ कसरी गर्ने।",
    bodyEn: `Packing smart makes moving between Kathmandu, Pokhara and mountain trails much easier.

## Layering & Clothing
- Moisture-wicking base layers, a warm fleece/mid-layer, and a windproof rain shell.
- Lightweight down jacket for evenings above 2,500 m.
- Modest, breathable clothing for temples and village visits.

## Footwear
- Broken-in trekking boots (for mountain trails) plus comfortable walking shoes or sandals for teahouses and cities.

## Health & Essentials
- Reusable water bottle + purification tablets or filter (reduces plastic waste in the mountains).
- High-SPF sunscreen, UV sunglasses, lip balm and a basic personal first-aid kit.
- Power bank, headlamp and a universal travel adapter (Types C, D and M).

## Don't overpack
- Trekking poles, sleeping bags and warm layers can be rented or bought easily in Thamel (Kathmandu) and Lakeside (Pokhara). Ask your Connect guide before buying gear.`,
    bodyNe: `काठमाडौँ, पोखरा र हिमाली पदमार्गबीच यात्रा गर्दा हल्का प्याकिङले यात्रा धेरै सहज बनाउँछ।

## कपडा र जुत्ता
- तहगत (layering) कपडा: थर्मल, फ्लीस, वाटरप्रुफ ज्याकेट र उचाइका लागि डाउन ज्याकेट।
- पहिले नै लगाएर बानी परेको ट्रेकिङ बुट र शहरका लागि आरामदायी जुत्ता।

## स्वास्थ्य र आवश्यक सामग्री
- पुनः प्रयोग हुने पानीको बोतल र पानी शुद्ध पार्ने फिल्टर/ट्याब्लेट।
- सनस्क्रिन, चस्मा, पावर बैंक, हेडल्याम्प र प्राथमिक उपचार सामग्री।`,
    imageUrl: "/images/about.jpg",
    category: "Packing",
    publishedAt: "2026-11-29T06:00:00.000Z",
  },
  {
    id: "starter-altitude",
    slug: "altitude-sickness-basics-nepal",
    titleEn: "Altitude Sickness (AMS) Basics: How to Trek Safely in the Himalayas",
    titleNe: "उचाइको बिरामी (लेक लाग्ने) बाट बच्ने आधारभूत जानकारी",
    excerptEn: "Learn the early symptoms of Acute Mountain Sickness, the golden rules of acclimatisation, and why an experienced local guide matters above 3,000 m.",
    excerptNe: "लेक लाग्ने (AMS) का प्रारम्भिक लक्षण, सुरक्षित उचाइ अनुकूलनका नियम र अनुभवी स्थानीय गाइडको महत्व।",
    bodyEn: `Above 2,500–3,000 metres, air pressure drops and your body needs time to adjust to lower oxygen levels.

## Common early symptoms
- Persistent headache, loss of appetite, nausea, unusual fatigue or trouble sleeping.

## Golden rules of safe acclimatisation
1. **Climb high, sleep low**: after 3,000 m, aim to increase sleeping altitude by no more than 300 to 500 m per day, with a rest day every ~1,000 m gained.
2. **Walk slowly ("bistarai, bistarai")**: rushing is the #1 cause of altitude trouble.
3. **Hydrate well**: drink 3 to 4 litres of water or warm tea daily and avoid alcohol while ascending.
4. **Never ascend with worsening symptoms**: if symptoms don't improve after rest, **descend immediately**.

## Travel insurance & verified guides
- Ensure your travel insurance explicitly covers trekking altitude (e.g. up to 5,500 m) and helicopter evacuation.
- A verified, first-aid trained local guide knows when to slow down, check oxygen saturation and arrange help early.`,
    bodyNe: `२,५००–३,००० मिटरभन्दा माथि अक्सिजनको मात्रा कम हुने भएकाले शरीरलाई घुलमिल हुन समय चाहिन्छ।

## प्रारम्भिक लक्षण
- लगातार टाउको दुख्नु, भोक नलाग्नु, वाकवाकी, असामान्य थकान वा निद्रा नलाग्नु।

## सुरक्षित नियमहरू
१. **बिस्तारै हिँड्नुहोस्**: हतार गर्नु लेक लाग्ने मुख्य कारण हो।
२. **पर्याप्त पानी र झोलिलो पदार्थ** (दैनिक ३ देखि ४ लिटर) पिउनुहोस् र उकालोमा मदिरा नखानुहोस्।
३. ३,००० मिटरमाथि दैनिक ३०० देखि ५०० मिटरभन्दा बढी उचाइमा नसुत्नुहोस्।
४. लक्षण बढेमा कहिल्यै माथि नजानुहोस्, **तुरुन्त तल झर्नुहोस्**।`,
    imageUrl: "/images/hero.jpg",
    category: "Safety",
    publishedAt: "2026-12-05T06:00:00.000Z",
  },
];
