# BD Legal AI — বাংলাদেশ AI Legal Drafting Assistant

বাংলাদেশের আইনি ও দাপ্তরিক নথি খসড়া তৈরিতে সহায়ক একটি free-first, local-first Progressive Web App (PWA)।

## ভাষা নীতি
- মূল লেখা, input, copy, search এবং ভবিষ্যৎ dataset: বাংলা Unicode (UTF-8)।
- Bijoy legacy encoding এবং SutonnyOMJ font support এই প্রকল্পের scope-এ নেই।
- ব্যক্তিগত বা গোপন case file public repository-তে রাখা যাবে না।

## Phase 1 — Foundation & Dashboard
Responsive dashboard shell, navigation, document-category overview, roadmap, theme toggle, and mobile sidebar have been scaffolded. Non-dashboard pages are explicit UI placeholders.

**Not implemented yet:** AI text generation, operational training ingestion/runtime, persistent knowledge, case-document workflows, encrypted storage, DOCX/PDF export, and offline service worker. UI must not imply these are functional.

## ভবিষ্যৎ Training প্রস্তুতি
Future AI training workflow, dataset record proposal, review gates, privacy safeguards এবং Training Center-এর scope `docs/training-readiness.md`-এ নথিভুক্ত। এখন কোনো model training চলছে না বা training pipeline operational নয়।

## লক্ষ্য
- Android ও Windows-এ responsive PWA
- Free/no-paid API লক্ষ্য
- পরবর্তী ধাপে browser-local AI ও IndexedDB ভিত্তিক knowledge store
- CR, GR, FIR, CD, আবেদন ও অন্যান্য নথির workflow

## Privacy ও নিরাপত্তা (Phase 1 সীমা)
- বর্তমান dashboard কোনো legal document, case data বা user input সংগ্রহ/সংরক্ষণ করে না; theme preference ছাড়া localStorage-এ কোনো user data লেখা হয় না।
- Google Fonts বা অন্য third-party runtime dependency ব্যবহার করা হয় না; UI font device-এর locally available font fallback ব্যবহার করে।
- এই সীমিত dashboard-কে পূর্ণাঙ্গ secure legal-document system হিসেবে গণ্য করা যাবে না। Authentication, encryption, secure document storage, backup, threat modeling ও deployment security এখনো implement/verify করা হয়নি।
- এই repository-তে user documents, sample case files, ব্যক্তিগত তথ্য বা sensitive legal material commit করবেন না।
