# BD Legal AI — বাংলাদেশ AI Legal Drafting Assistant

বাংলাদেশের আইনি ও দাপ্তরিক নথি খসড়া তৈরিতে সহায়ক একটি free-first, local-first Progressive Web App (PWA)।

## ভাষা ও ফন্ট নীতি
- মূল ডেটা, search, copy এবং storage: বাংলা Unicode।
- SutonnyOMJ/Bijoy legacy encoding ব্যবহারের আগে Unicode↔Bijoy conversion ও rendering যাচাই আবশ্যক।
- ব্যক্তিগত বা গোপন case file public repository-তে রাখা যাবে না।

## Phase 1 — Foundation & Dashboard
Responsive dashboard shell, navigation, document-category overview, roadmap, theme toggle, and mobile sidebar have been scaffolded. Non-dashboard pages are explicit UI placeholders.

**Not implemented yet:** AI text generation, training ingestion, persistent knowledge, case-document workflows, encrypted storage, DOCX/PDF export, and offline service worker. UI must not imply these are functional.

## লক্ষ্য
- Android ও Windows-এ responsive PWA
- Free/no-paid API লক্ষ্য
- পরবর্তী ধাপে browser-local AI ও IndexedDB ভিত্তিক knowledge store
- CR, GR, FIR, CD, আবেদন ও অন্যান্য নথির workflow

## Privacy
এই repository-তে user documents, sample case files, ব্যক্তিগত তথ্য বা sensitive legal material commit করবেন না। Privacy/security controls পরবর্তী phases-এ যাচাই করা হবে।
