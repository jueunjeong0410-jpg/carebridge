// 사이트 문구·이미지 데이터 — 문구를 바꾸려면 이 파일만 고치고 `npm run build` 하면 됩니다.
// 대상: 국민건강보험에 가입한 한국 거주 외국인 중 수술·암 등 정밀진료를 앞둔 사람

// 사진: Unsplash (Unsplash License — 무료, 출처 표기 의무 없음). 공식 이미지 서버에서 크기에 맞춰 불러옵니다.
const img = (id, w, h) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=75`;

export const images = {
  hero: img('photo-1762625570087-6d98fca29531', 1200, 1500),
};

// 가격 — 홈·서비스 페이지·신청서에 같은 값이 나오도록 한 곳에서 관리
export const price = {
  hourly: '₩60,000',
  hourlyLabel: 'per hour',
  example: '₩240,000',
  exampleLabel: 'for a typical 4-hour hospital visit',
  documents: '₩30,000',
  documentsLabel: 'per document or claim request',
};

// 'Why Care Bridge?' — 실제 운영 원칙과 반드시 일치해야 합니다.
export const whyUs = [
  {
    icon: 'ri-nurse-line',
    title: 'A nurse, not just an interpreter',
    text: 'Medical words are where mistakes happen. A licensed nurse who speaks your language understands what the doctor means, and makes sure you do too.',
  },
  {
    icon: 'ri-scales-3-line',
    title: 'On your side, not the hospital\'s',
    text: 'We take no commission from any hospital. We recommend the hospital that fits your condition, and your National Health Insurance applies as usual.',
  },
  {
    icon: 'ri-price-tag-3-line',
    title: 'Price shown upfront',
    text: '₩60,000 per hour, shown before you book. The hospital bill stays the same as for any Korean patient.',
  },
];
export const pledges = ['0% hospital commission', '₩60,000 per hour, shown upfront', 'Your health insurance still applies'];

export const journey = [
  { number: '01', title: 'Tell us', text: 'Share your visit date and what the visit is for. Four short fields.', icon: 'ri-chat-voice-line' },
  { number: '02', title: 'We plan', text: 'We suggest the right hospital, book it and send you the price.', icon: 'ri-calendar-check-line' },
  { number: '03', title: 'We go with you', text: 'A nurse who speaks your language stays with you through the visit.', icon: 'ri-walk-line' },
  { number: '04', title: 'We follow up', text: 'A written summary, documents and insurance claims after the visit.', icon: 'ri-file-list-3-line' },
];

export const services = [
  {
    slug: 'medical-coordination', number: '01', title: 'Hospital matching & booking',
    tagline: 'The right hospital for your condition, chosen on your side.',
    summary: 'We recommend the hospital and department that fit your condition, book the appointment and tell you the expected cost first.',
    detail: 'Hospital matching · Booking · Cost guide',
    intro: 'Before surgery, cancer care or a detailed test, the hardest question is often where to go. We listen to your condition and recommend the hospital and department that fit it — with the reasons for each. We take no commission from any hospital, so the recommendation follows your needs. Then we book the appointment, explain the referral letter if one is needed, and tell you what to expect to pay before the day.',
    image: img('photo-1544377193-33dcf4d68fb5', 1400, 1000),
    inclusions: [
      'Recommendation of the hospital and department that fit your condition, with reasons',
      'Appointment booking, including the referral letter steps under National Health Insurance',
      'A cost guide before the visit: what insurance covers and what it does not',
      'Communication with the hospital before your visit',
      'One clear plan for the day: where to go, what to bring, how long it takes',
    ],
    flow: [
      { title: 'We listen', text: 'You tell us what the visit is for and any results you already have.' },
      { title: 'We recommend', text: 'We suggest the hospital and department that fit, and explain why.' },
      { title: 'We book', text: 'We confirm the appointment and send you the plan and the expected cost.' },
    ],
    note: 'Coordination only. Medical assessment, diagnosis and treatment decisions remain with the licensed provider. We take no commission from hospitals.',
  },
  {
    slug: 'personal-accompaniment', number: '02', title: 'Nurse accompaniment',
    tagline: 'A licensed nurse who speaks your language, in the room with you.',
    summary: 'A licensed nurse who speaks English, Chinese, Japanese or Vietnamese goes with you — from registration to the consultation room to the pharmacy.',
    detail: 'Licensed nurse · Interpretation · Visit summary',
    intro: 'In a serious appointment, one misunderstood word can change a decision. A licensed nurse who speaks your language meets you at the hospital, stays with you through registration, the consultation, tests and the pharmacy, and helps you speak with doctors and nurses. Because they are a nurse, they understand the medical explanation — not only the words. Afterwards you receive a written summary of what was said and what to do next.',
    image: img('photo-1777269749032-d8d458ae594d', 1400, 1000),
    inclusions: [
      'A licensed nurse in English, Chinese, Japanese or Vietnamese for the whole visit',
      'Help at registration, payment and every step around the hospital',
      'On-the-spot interpretation of medical explanations in the consultation room',
      'Help asking the questions you came with',
      'A written summary of the consultation, results and next steps',
    ],
    flow: [
      { title: 'Before the visit', text: 'A short call to go over the appointment and the questions you want to ask.' },
      { title: 'At the hospital', text: 'Your nurse stays with you and interprets as the doctor explains.' },
      { title: 'After the visit', text: 'You receive a written summary of what was said and what comes next.' },
    ],
    note: 'Interpretation and support only. Clinical advice is given by the treating healthcare professionals; your summary records what they explained.',
  },
  {
    slug: 'documents-insurance', number: '03', title: 'Documents & insurance claims',
    tagline: 'Medical certificates and claims, handled after the visit.',
    summary: 'We request your medical certificates and records from the hospital and help you file claims with your private insurer.',
    detail: 'Certificates · Records · Insurance claims',
    intro: 'After a serious visit come the forms: diagnosis certificates, receipts, records for your employer, school or insurer. We request the right documents from the hospital — in English where available — and help you prepare and submit claims to your private insurance. Your National Health Insurance is applied at the hospital as usual; we help with everything that comes after.',
    image: img('photo-1554757387-2a28855c78fb', 1400, 1000),
    inclusions: [
      'Requests for diagnosis certificates, receipts and medical records',
      'English documents where the hospital provides them',
      'Help preparing and submitting claims to your private insurer',
      'Documents for your employer or school when needed',
    ],
    flow: [
      { title: 'We check what you need', text: 'Which documents your insurer, employer or school asks for.' },
      { title: 'We request them', text: 'We ask the hospital for the right documents on your behalf.' },
      { title: 'We help you claim', text: 'We prepare the claim with you and help you submit it.' },
    ],
    note: 'Claim outcomes are decided by your insurer. National Health Insurance is applied by the hospital at the time of your visit.',
  },
];

// 예전 주소 → 새 주소 (이전에 공유된 링크가 깨지지 않게)
export const redirects = [{ from: 'a-seamless-stay', to: 'documents-insurance' }];

// 신청서 '진료 종류' 선택지 (하나만 선택, 선택 사항)
export const visitTypes = [
  'Surgery',
  'Cancer care',
  'Detailed tests or test results',
  'Hospital stay',
  'Other / not sure yet',
];

// 신청서 '국민건강보험' 선택지 (선택 사항)
export const nhisOptions = ['Yes, through work', 'Yes, on my own', 'Not yet', 'Not sure'];

export const languages = ['English', '中文', '日本語', 'Tiếng Việt'];

// 챗봇(자주 묻는 질문) — 사이트 안에서만 답하고, 입력한 글은 어디에도 보내지 않습니다.
// keys: 방문자가 쓴 글에 이 단어가 있으면 이 답을 보여 줍니다 (영어·한국어).
export const faq = [
  { id: 'price', q: 'How much does it cost?', keys: ['price', 'cost', 'fee', 'how much', 'expensive', 'pay', '₩', 'won', '가격', '얼마', '비용'],
    a: 'Nurse accompaniment is ₩60,000 per hour. A typical 4-hour hospital visit is ₩240,000. Documents and insurance claims are ₩30,000 per request. We confirm the price with you before anything is booked.' },
  { id: 'nhis', q: 'Does my health insurance still apply?', keys: ['insurance', 'nhis', 'health insurance', 'covered', 'coverage', '건강보험', '보험'],
    a: 'Yes. You pay the hospital the same as any insured patient in Korea, with your National Health Insurance applied. Our fee is separate, and we take no commission from hospitals.' },
  { id: 'nurse', q: 'Who comes with me?', keys: ['nurse', 'who', 'language', 'interpret', 'translat', 'english', 'chinese', 'japanese', 'vietnam', '中文', '日本', 'tiếng', '간호사', '통역', '언어'],
    a: 'A licensed nurse who speaks your language: English, Chinese, Japanese or Vietnamese. They stay with you from registration to the pharmacy and interpret what the doctor explains.' },
  { id: 'visits', q: 'What kind of visits do you help with?', keys: ['surgery', 'cancer', 'test', 'result', 'operation', 'hospital stay', 'admission', 'check', '수술', '암', '검사', '입원'],
    a: 'Visits that are too important to get wrong: surgery, cancer care, detailed tests or test results, and hospital stays.' },
  { id: 'hospital', q: 'Can you recommend a hospital?', keys: ['hospital', 'recommend', 'which', 'doctor', 'clinic', 'department', '병원', '추천'],
    a: 'Yes. We recommend the hospital and department that fit your condition and explain why. We take no commission from any hospital, so the recommendation follows your needs. We also book the appointment for you.' },
  { id: 'documents', q: 'Can you help with documents and claims?', keys: ['document', 'certificate', 'claim', 'receipt', 'record', 'paper', '서류', '진단서', '청구'],
    a: 'Yes. We request diagnosis certificates, receipts and records from the hospital, in English where available, and help you file claims with your private insurer.' },
  { id: 'book', q: 'How do I book?', keys: ['book', 'request', 'apply', 'reserve', 'start', 'contact', 'sign up', '신청', '예약', '문의'],
    a: 'Fill in four short fields: name, email, phone and visit date. We reply within 12 hours with a suggested plan and the price.', action: 'form' },
  { id: 'advice', q: 'Do you give medical advice?', keys: ['advice', 'diagnos', 'treat', 'medicine', 'prescri', '진료 상담', '처방'],
    a: 'No. We provide non-clinical support. Diagnosis and treatment decisions stay with your doctors; we help you understand and ask what you need.' },
];
export const faqFallback = 'I am not sure about that one. Leave your question in the request form and we will reply within 12 hours.';
