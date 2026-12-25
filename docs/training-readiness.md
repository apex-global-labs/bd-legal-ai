# ভবিষ্যৎ AI Training প্রস্তুতি (Training Readiness)

## বর্তমান সিদ্ধান্ত
- Interface এবং সব নথির মূল লেখা বাংলা Unicode (UTF-8) হবে।
- Bijoy conversion এবং SutonnyOMJ legacy font support scope-এর বাইরে।
- এখন কোনো model training/fine-tuning চালানো হবে না। এই নথি শুধু ভবিষ্যৎ training workflow-এর নকশা।
- Training Center-এ ভবিষ্যতে configuration, dataset inventory, validation status এবং training job status দেখানোর জন্য জায়গা রাখা হবে; বর্তমানে UI placeholder।

## প্রস্তাবিত ধাপ
1. **Dataset intake** — অনুমোদিত/লাইসেন্স-সম্মত নথি হাতে যাচাই করে UTF-8 text হিসেবে গ্রহণ।
2. **De-identification** — নাম, ফোন, ঠিকানা, NID, মামলা-সংক্রান্ত শনাক্তকারী ও অন্যান্য ব্যক্তিগত/গোপন তথ্য সরানো বা synthetic করা।
3. **Schema validation** — প্রতিটি record-এ task, input, target, source/license, review status, language এবং split metadata যাচাই।
4. **Quality review** — বাংলা বানান/যুক্তাক্ষর, আইনি পরিভাষা, কাঠামো, factual/legal correctness এবং reviewer approval।
5. **Dataset split** — train/validation/test আলাদা রাখা; একই source বা near-duplicate একাধিক split-এ ছড়িয়ে পড়া ঠেকানো।
6. **Training configuration** — model/base model, method, hyperparameters, runtime/device, dataset version এবং reproducibility info স্পষ্টভাবে নথিভুক্ত।
7. **Training execution** — কেবল user-approved, resource/cost যাচাইকৃত পরিবেশে; এখন execution নয়।
8. **Evaluation & release gate** — held-out test, hallucination/fabrication checks, sensitive-data leakage review, Bengali quality review এবং human legal expert review; PASS না হলে release নয়।

## Dataset record format (future proposal)
JSONL-এর প্রতি লাইনে একটি record, UTF-8 encoded:
- `record_id`: unique synthetic/non-identifying ID
- `task`: যেমন `legal_draft`, `summarize`, `classification`
- `instruction`: task instruction
- `input`: de-identified case facts/context
- `target`: reviewed reference output
- `source_ref`: internal non-sensitive source reference
- `license`: usage permission/license
- `review_status`: `pending` / `approved` / `rejected`
- `language`: `bn-BD`
- `split`: `train` / `validation` / `test`

Sensitive real case records, unreviewed public uploads, or materials without lawful usage rights must not be used. Dataset files should not be committed to this public repository.

## Training Center future UI scope
- Dataset catalog and version metadata (not dataset contents)
- Validation/review counts and clear status
- Model/base-model configuration placeholder
- Training/evaluation run history, logs summary and artifacts reference
- Explicit consent/approval gate before any upload, paid service, or compute
- Privacy notice and deletion/retention controls

## Not implemented / not verified
No dataset upload/ingestion, de-identification engine, model configuration form, training runtime, evaluation engine, secure storage, or training job exists yet. Do not represent this readiness document as an operational training system.
