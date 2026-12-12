"""Generates studio-quality English and Nepali scene voiceovers via Microsoft Edge Neural TTS."""
import asyncio
import os
import edge_tts

OUT_DIR = os.path.join(os.getcwd(), "storage", "tts")
os.makedirs(OUT_DIR, exist_ok=True)

SCENES_EN = [
    "Nepal is full of stories waiting to be discovered.",
    "Finding a local guide you can truly trust should never be hard.",
    "Introducing Connect. Explore Nepal with a local you can trust.",
    "Connect is Nepal's marketplace linking travellers with verified local guides across two focused apps.",
    "For travellers, step one: download Connect User and create your account in a minute.",
    "Step two: search guides by destination, spoken language, and real reviews.",
    "Step three: check the verified badge, profile credentials, and honest traveller ratings.",
    "Step four: chat directly inside the app and agree on a fair price.",
    "Step five: confirm your booking securely inside the app with local and card payments.",
    "Step six: enjoy your Nepal journey, then leave an honest review for the community.",
    "For local guides: download Connect Guide, submit your documents, get verified, set your own rates, and earn.",
    "Connect. Explore Nepal with a local you can trust. Full launch video coming soon.",
]

SCENES_NE = [
    "नेपाल कथाहरूले भरिएको अद्भुत देश हो।",
    "भरपर्दो स्थानीय गाइड खोज्न कहिल्यै गाह्रो हुनु हुँदैन।",
    "प्रस्तुत छ कनेक्ट। भरपर्दो स्थानीयसँग नेपाल घुम्नुहोस्।",
    "कनेक्ट प्रमाणित स्थानीय गाइड र यात्रुलाई जोड्ने नेपालको भरपर्दो बजार हो।",
    "यात्रुका लागि चरण एक: कनेक्ट युजर एप डाउनलोड गरी एक मिनेटमा खाता बनाउनुहोस्।",
    "चरण दुई: गन्तव्य, भाषा र समीक्षाअनुसार आफ्नो गाइड खोज्नुहोस्।",
    "चरण तीन: प्रमाणित ब्याज, प्रोफाइल र वास्तविक यात्रु समीक्षा हेर्नुहोस्।",
    "चरण चार: एप भित्रै गाइडसँग च्याट गरी उचित मूल्यमा सहमति गर्नुहोस्।",
    "चरण पाँच: स्थानीय वालेट वा कार्डमार्फत एप भित्रै सुरक्षित बुकिङ पक्का गर्नुहोस्।",
    "चरण छ: यात्राको आनन्द लिनुहोस् र इमानदार समीक्षा दिनुहोस्।",
    "स्थानीय गाइडका लागि: कनेक्ट गाइड डाउनलोड गरी कागजात प्रमाणीकरणपछि आफ्नै मूल्यमा कमाउनुहोस्।",
    "कनेक्ट। भरपर्दो स्थानीयसँग नेपाल घुम्नुहोस्। पूर्ण लन्च भिडियो छिट्टै आउँदैछ।",
]

async def synth_one(text: str, voice: str, path: str, rate: str = "+4%"):
    comm = edge_tts.Communicate(text, voice, rate=rate)
    await comm.save(path)

async def main():
    tasks = []
    for i, text in enumerate(SCENES_EN):
        tasks.append(synth_one(text, "en-US-AndrewNeural", os.path.join(OUT_DIR, f"en-{i:02d}.mp3"), "+5%"))
    for i, text in enumerate(SCENES_NE):
        tasks.append(synth_one(text, "ne-NP-SagarNeural", os.path.join(OUT_DIR, f"ne-{i:02d}.mp3"), "+6%"))
    await asyncio.gather(*tasks)
    print(f"Generated {len(tasks)} voiceover clips in {OUT_DIR}")

if __name__ == "__main__":
    asyncio.run(main())
