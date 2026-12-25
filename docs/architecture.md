# BD Legal AI — Engine Architecture (Implementation Roadmap)

## Non-negotiable product constraints
- Bengali Unicode (UTF-8) is the primary data format; English and bilingual output are supported. Bijoy/SutonnyOMJ are out of scope.
- Local-first and free-first. No document upload or external runtime request without explicit user consent.
- No model training/fine-tuning is active. Dataset ingestion and training are future gated capabilities.
- The current PR remains draft; do not merge or deploy until gates pass.
- The browser's localStorage is not an encrypted vault. Sensitive case documents must not be committed to this public repository.

## Modular engine boundaries
1. **Document Processing**: file type and size checks; PDF.js text layer extraction; DOCX OOXML paragraph/heading/table extraction; UTF-8 TXT ingestion; source/page provenance.
2. **OCR**: PDF.js page rendering into canvas, then locally vendored Tesseract.js worker/WASM with Bengali `ben.traineddata` and English `eng.traineddata`. OCR confidence and page indexes remain attached to extracted text.
3. **Report Model**: versioned structured report object containing metadata, sections, factual claims, source references and tables with explicit column keys.
4. **Template Engine**: reviewed document-specific templates (CR, GR, FIR, CD/Case Diary, Application, Other); templates structure content but must not invent facts or statutory wording.
5. **Validation Engine**: deterministic schema/table checks, required fields, source-reference resolution, uncited-claim blocking, Unicode and consistency checks; human review remains required.
6. **Export adapters**: DOCX using self-hosted docx package; XLSX using self-hosted ExcelJS. Generated output must preserve row/column boundaries, headers, styles and Bengali Unicode. Export libraries and licenses must be vendored and checksum-verified before use.
7. **AI provider boundary**: Gemini, OpenAI and Local Model are adapter choices behind one provider contract. Cloud adapters must require explicit informed consent; credentials are runtime user configuration and never committed. No adapter is active until deliberately configured.
8. **Local model runtime**: adapter boundary designed for later browser, Android and Windows runtimes; model format/device requirements and memory constraints will be evaluated in a future phase.
9. **Training/Fine-tuning**: future separate pipeline for lawful/licensed sources, de-identification, reviewer approval, split hygiene, reproducibility, evaluation and release gates. No training job or runtime is currently implemented.

## Report validation policy
- Every table has unique stable column keys and each row cell count equals the declared column count.
- Every factual/legal claim must include one or more source references; each reference must resolve to a source entry.
- Unknown citations and malformed tables block export.
- Low-confidence OCR, unsupported legal assertions and unverified statutory references must be surfaced for human review.
- Bengali/English text is Unicode. The application does not promise automatic perfect spelling, OCR, translation or legal correctness.

## Vendor asset acquisition and integrity gate
Vendor distributions must come from official releases/package distributions, be pinned to exact versions, include license notices, and have SHA-256 checksums recorded. CI should verify the manifest and required files. PDF.js library/worker and Tesseract.js wrapper/worker/core WASM plus Bengali/English traineddata must be hosted from this repository. No CDN fallback is allowed. If reliable binary acquisition is blocked, feature status stays BLOCKED rather than falsely marked offline-ready.

## Current implementation status
- Existing workspace has browser-local save/load/delete and UTF-8 TXT export.
- DOCX importer is a custom ZIP/XML extraction prototype with heading Markdown and pipe-delimited tables; not full fidelity.
- PDF import is a basic regex parser, not PDF.js; font mapping is incomplete and scanned OCR is unavailable.
- Report schema, deterministic validator and provider consent contract are introduced as engine scaffolding; not wired to UI and not a DOCX/XLSX export engine yet.
