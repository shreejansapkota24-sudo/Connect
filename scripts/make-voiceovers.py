"""
Generates natural, studio-quality English and Nepali scene voiceovers
via Microsoft Azure AI Neural voices (edge-tts) with automatic retry on transient drops.

- English: en-US-AndrewMultilingualNeural (warm, confident, natural commercial pace)
- Nepali:  ne-NP-HemkalaNeural (native Nepali neural voice, fluent Kathmandu phrasing,
           100% Devanagari phonetics so there are zero awkward foreign accent breaks)
"""
import asyncio
import os
import edge_tts

OUT_DIR = os.path.join(os.getcwd(), "storage", "tts")
os.makedirs(OUT_DIR, exist_ok=True)

EN_VOICE = "en-US-AndrewMultilingualNeural"
NE_VOICE = "ne-NP-HemkalaNeural"

SCENES_EN = [
    "Every trail, temple, and valley in Nepal has a story waiting to be told.",
    "Yet when you travel, finding a local guide you can genuinely trust shouldn't feel like guesswork.",
    "Meet Connect. Built to help you explore Nepal with a local you can truly trust.",
    "Connect brings travellers and verified local guides together across two simple apps. Connect User for travellers, and Connect Guide for local guides.",
    "Getting started as a traveller is effortless. Step one: download Connect User, and set up your account in under a minute.",
    "Step two: browse guides by destination, spoken language, and real traveller ratings.",
    "Step three: check every guide's verified badge, credentials, and honest reviews. Our team manually reviews each ID and licence before a guide goes live.",
    "Step four: message your guide directly inside the app, shape your itinerary together, and agree on a clear, fair price.",
    "Step five: confirm your booking securely right inside the app, using trusted Nepali wallets like eSewa, Khalti, Fonepay, IME Pay, or international cards.",
    "Step six: enjoy every moment of your journey, then leave an honest review to help the next traveller.",
    "And if you're a local guide in Nepal, download Connect Guide and submit your documents. Once our team verifies you, create your own tours, set your own rates, and earn on your terms.",
    "Connect. Explore Nepal with a local you can trust. Stay tuned! Our app is coming soon. We're working hard to bring you an amazing experience!",
]

# Natural, conversational Kathmandu Nepali — written natively (not word-for-word English translation).
# Brand & payment names are written phonetically in Devanagari so the native Nepali neural voice
# speaks every sentence smoothly with accurate local rhythm and zero foreign accent glitches.
SCENES_NE = [
    "नेपालको हरेक गल्ली, पहाड र हिमालमा आफ्नै सुन्दर कथा लुकेको छ।",
    "तर घुम्न आउँदा साँच्चै भरपर्दो र अनुभवी स्थानीय गाइड भेट्टाउन सधैं सजिलो हुँदैन।",
    "त्यही समस्याको समाधान लिएर आएको छ, कनेक्ट। अब भरपर्दो स्थानीय गाइडसँगै ढुक्क भएर नेपाल घुम्नुहोस्।",
    "कनेक्टले यात्रु र प्रमाणित स्थानीय गाइडलाई एउटै प्लेटफर्ममा जोड्छ। यसका लागि दुईवटा सहज एप छन्, यात्रुका लागि कनेक्ट युजर, र गाइडका लागि कनेक्ट गाइड।",
    "यात्रुका लागि प्रयोग गर्न निकै सजिलो छ। सबैभन्दा पहिले कनेक्ट युजर एप डाउनलोड गर्नुहोस्, अनि एक मिनेटमै आफ्नो खाता खोल्नुहोस्।",
    "त्यसपछि आफू जान चाहेको ठाउँ, मिल्ने भाषा र अरू यात्रुको समीक्षा हेरेर उपयुक्त गाइड रोज्नुहोस्।",
    "हरेक गाइडको परिचयपत्र र इजाजतपत्र हाम्रो टोलीले आफैं जाँच गरेको हुन्छ। त्यसैले प्रोफाइलमा प्रमाणित चिह्न र वास्तविक अनुभव ढुक्क भएर हेर्नुहोस्।",
    "मन परेको गाइडसँग एपभित्रै सिधै कुराकानी गर्नुहोस्, यात्राको योजना मिलाउनुहोस्, र दुवै जनालाई मिल्ने उचित मूल्य तय गर्नुहोस्।",
    "सबै कुरा मिलेपछि एपभित्रै सुरक्षित रूपमा बुकिङ पक्का गर्नुहोस्। इ-सेवा, खल्ती, फोनपे, आइएमई पे वा कार्डबाट सहजै भुक्तानी गर्न सकिन्छ।",
    "ढुक्क भएर आफ्नो यात्राको भरपुर आनन्द लिनुहोस्। अनि यात्रा सकिएपछि आफ्नो इमानदार अनुभव सेयर गरेर अरू यात्रुलाई पनि सहयोग गर्नुहोस्।",
    "यदि तपाईं स्थानीय गाइड हुनुहुन्छ भने, कनेक्ट गाइड एप डाउनलोड गरी आफ्नो विवरण र कागजात पठाउनुहोस्। हाम्रो टोलीबाट प्रमाणित भएपछि आफ्नै टुर राख्नुहोस्, आफ्नै मूल्य तोक्नुहोस्, र स्वतन्त्र रूपमा कमाउनुहोस्।",
    "कनेक्ट। भरपर्दो स्थानीयसँगै नेपाल घुम्नुहोस्। सँगै रहनुहोला! हाम्रो एप छिट्टै आउँदैछ। तपाईंलाई एउटा उत्कृष्ट अनुभव दिन हामी निरन्तर मिहिनेत गरिरहेका छौं!",
]


async def synth_with_retry(text: str, voice: str, path: str, rate: str, label: str):
    last_err = None
    for attempt in range(1, 6):
        try:
            comm = edge_tts.Communicate(text, voice, rate=rate)
            await comm.save(path)
            size = os.path.getsize(path)
            if size < 4000:
                raise RuntimeError(f"Audio clip unexpectedly small ({size} bytes)")
            print(f"  [{label}] saved ({size} bytes)", flush=True)
            return
        except Exception as exc:
            last_err = exc
            wait = attempt * 2.0
            print(f"  [{label}] attempt {attempt} failed ({type(exc).__name__}), retrying in {wait:.0f}s...", flush=True)
            await asyncio.sleep(wait)
    raise last_err


async def main():
    for i, text in enumerate(SCENES_EN):
        out = os.path.join(OUT_DIR, f"en-{i:02d}.mp3")
        await synth_with_retry(text, EN_VOICE, out, "-3%", f"EN {i:02d}")
        await asyncio.sleep(0.4)

    for i, text in enumerate(SCENES_NE):
        out = os.path.join(OUT_DIR, f"ne-{i:02d}.mp3")
        await synth_with_retry(text, NE_VOICE, out, "-4%", f"NE {i:02d}")
        await asyncio.sleep(0.4)

    print(f"Done: {len(SCENES_EN)} EN + {len(SCENES_NE)} NE voiceover clips in {OUT_DIR}", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
