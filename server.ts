import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { VERIFIED_KNOWLEDGE_BASE } from './src/data/knowledgeBase.ts';
import { matchKnowledgeDeterministic } from './src/engine/taxEngine.ts';
import type {
  ExplainerResponse,
  Language,
  TransparencyFeedbackItem,
  UserProfile,
  UserSegment,
} from './src/types/yusr.ts';

dotenv.config();

const PORT = 3000;
const SESSION_COOKIE_NAME = 'yusr_session';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.resolve(DATA_DIR, 'yusr-db.json');

interface OtpChallengeRecord {
  email: string;
  fullName: string;
  segment: UserSegment;
  preferredLanguage: Language;
  salt: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

interface StoreShape {
  users: Record<string, UserProfile>;
  feedback: TransparencyFeedbackItem[];
}

function ensureSafeDbPath(): string {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration');
  }
  return DB_FILE;
}

function loadStore(): StoreShape {
  try {
    const filePath = ensureSafeDbPath();
    if (!fs.existsSync(filePath)) {
      const initial: StoreShape = {
        users: {},
        feedback: [
          {
            id: 'fb-seed-1',
            authorLabel: 'مشروع ناشئ — القاهرة',
            segment: 'small_business',
            rating: 5,
            comment: 'وضوح الفرق بين النظام المبسط والتقديرات التقليدية ساعدنا في ترتيب أوراق التسجيل الرسمي.',
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          {
            id: 'fb-seed-2',
            authorLabel: 'Digital Creator — Alexandria',
            segment: 'freelancer_creator',
            rating: 5,
            comment: 'Having exact rule citations and transparent formulas instead of vague promises builds real trust.',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
      };
      fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as StoreShape;
    return {
      users: parsed.users || {},
      feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
    };
  } catch {
    return { users: {}, feedback: [] };
  }
}

function saveStore(store: StoreShape): void {
  const filePath = ensureSafeDbPath();
  fs.writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf8');
}

const store: StoreShape = loadStore();
const pendingOtps = new Map<string, OtpChallengeRecord>();
const explainerCache = new Map<string, { response: ExplainerResponse; cachedAt: number }>();

function hashOtp(otp: string, salt: string): string {
  return crypto.createHash('sha256').update(`${salt}:${otp}`).digest('hex');
}

function signSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      iat: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.email;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = decodeURIComponent(pair.slice(idx + 1).trim());
      out[k] = v;
    }
  }
  return out;
}

function getAuthenticatedEmail(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const email = verifySessionToken(token);
    if (email) return email;
  }
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[SESSION_COOKIE_NAME]) {
    // Enforce custom header check on cookie-authenticated mutations to mitigate CSRF
    if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'YusrClient') {
      return null;
    }
    return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  }
  return null;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function sanitizeSegment(val: unknown): UserSegment {
  const allowed: UserSegment[] = [
    'individual_family',
    'small_business',
    'freelancer_creator',
    'investor',
    'green_initiative',
  ];
  return typeof val === 'string' && allowed.includes(val as UserSegment)
    ? (val as UserSegment)
    : 'small_business';
}

function sanitizeLanguage(val: unknown): Language {
  return val === 'en' ? 'en' : 'ar';
}

async function sendEmailViaResend(email: string, otp: string, lang: Language): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !apiKey.trim()) return false;
  try {
    const subject =
      lang === 'ar'
        ? `كود التحقق الخاص بك في منصة يُسْر: ${otp}`
        : `Your YUSR AI Verification Code: ${otp}`;
    const html =
      lang === 'ar'
        ? `<p>مرحباً بك في منصة يُسْر.</p><p>كود التحقق المكون من 6 أرقام هو: <strong>${otp}</strong></p><p>صالح لمدة 5 دقائق.</p>`
        : `<p>Welcome to YUSR AI.</p><p>Your 6-digit verification code is: <strong>${otp}</strong></p><p>Valid for 5 minutes.</p>`;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'YUSR AI <onboarding@resend.dev>',
        to: [email],
        subject,
        html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', statelessReady: true });
  });

  // 1. Request Email OTP
  app.post('/api/auth/request-otp', async (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!isValidEmail(rawEmail)) {
      res.status(400).json({ error: 'Invalid email address' });
      return;
    }
    const fullName =
      typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 80) : '';
    const segment = sanitizeSegment(req.body?.segment);
    const preferredLanguage = sanitizeLanguage(req.body?.preferredLanguage);

    const otp = crypto.randomInt(100000, 999999).toString();
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = hashOtp(otp, salt);

    pendingOtps.set(rawEmail, {
      email: rawEmail,
      fullName,
      segment,
      preferredLanguage,
      salt,
      otpHash,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    const deliveredExternally = await sendEmailViaResend(rawEmail, otp, preferredLanguage);

    res.json({
      success: true,
      email: rawEmail,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      deliveryMode: deliveredExternally ? 'email' : 'preview_sandbox',
      // Only return preview helper code when no external email provider is configured
      demoPreviewCode: deliveredExternally ? undefined : otp,
    });
  });

  // 2. Verify Email OTP & Establish Session
  app.post('/api/auth/verify-otp', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (!isValidEmail(rawEmail) || !/^\d{6}$/.test(code)) {
      res.status(400).json({ error: 'Valid email and 6-digit code are required' });
      return;
    }

    const challenge = pendingOtps.get(rawEmail);
    if (!challenge) {
      res.status(400).json({ error: 'No active verification challenge found. Request a new code.' });
      return;
    }

    if (Date.now() > challenge.expiresAt) {
      pendingOtps.delete(rawEmail);
      res.status(400).json({ error: 'Verification code expired. Please request a new code.' });
      return;
    }

    challenge.attempts += 1;
    if (challenge.attempts > OTP_MAX_ATTEMPTS) {
      pendingOtps.delete(rawEmail);
      res.status(429).json({ error: 'Too many failed attempts. Please request a new code.' });
      return;
    }

    const submittedHash = hashOtp(code, challenge.salt);
    const a = Buffer.from(submittedHash);
    const b = Buffer.from(challenge.otpHash);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Incorrect verification code.' });
      return;
    }

    pendingOtps.delete(rawEmail);

    const existing = store.users[rawEmail];
    const nowIso = new Date().toISOString();

    const profile: UserProfile = existing
      ? {
          ...existing,
          fullName: challenge.fullName || existing.fullName,
          segment: challenge.segment || existing.segment,
          preferredLanguage: challenge.preferredLanguage || existing.preferredLanguage,
          activityHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: nowIso,
              actionType: 'auth' as const,
              descriptionAr: 'تم تسجيل الدخول عبر التحقق بالبريد الإلكتروني (OTP)',
              descriptionEn: 'Signed in via 6-digit Email OTP verification',
            },
            ...existing.activityHistory,
          ].slice(0, 30),
        }
      : {
          email: rawEmail,
          fullName: challenge.fullName || rawEmail.split('@')[0],
          segment: challenge.segment,
          preferredLanguage: challenge.preferredLanguage,
          verifiedAt: nowIso,
          savedEligibility: [],
          savedSimulations: [],
          bookmarkedGuidance: [],
          reminders: [
            {
              id: `rem-default-1`,
              titleAr: 'مراجعة موعد الإقرار الضريبي السنوي (31 مارس للأفراد / 30 أبريل للشركات)',
              titleEn: 'Review annual tax return window (March 31 individuals / April 30 corporates)',
              dueDate: '2027-03-31',
              completed: false,
            },
          ],
          activityHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: nowIso,
              actionType: 'auth' as const,
              descriptionAr: 'تم إنشاء وتوثيق الحساب الشخصي عبر كود البريد الإلكتروني',
              descriptionEn: 'Personal account created and verified via Email OTP',
            },
          ],
        };

    store.users[rawEmail] = profile;
    saveStore(store);

    const token = signSessionToken(rawEmail);
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';

    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? 'none' : 'lax',
      partitioned: isHttps,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      success: true,
      token,
      profile,
    });
  });

  // 3. Get Current Session
  app.get('/api/auth/session', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.json({ authenticated: false, profile: null });
      return;
    }
    const freshToken = signSessionToken(email);
    res.json({
      authenticated: true,
      token: freshToken,
      profile: store.users[email],
    });
  });

  // 4. Logout
  app.post('/api/auth/logout', (req, res) => {
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? 'none' : 'lax',
      partitioned: isHttps,
      path: '/',
    });
    res.json({ success: true });
  });

  // 5. Update Profile Details
  app.patch('/api/profile', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = store.users[email];
    const fullName =
      typeof req.body?.fullName === 'string' && req.body.fullName.trim()
        ? req.body.fullName.trim().slice(0, 80)
        : user.fullName;
    const segment = req.body?.segment ? sanitizeSegment(req.body.segment) : user.segment;
    const preferredLanguage = req.body?.preferredLanguage
      ? sanitizeLanguage(req.body.preferredLanguage)
      : user.preferredLanguage;

    const updated: UserProfile = {
      ...user,
      fullName,
      segment,
      preferredLanguage,
      activityHistory: [
        {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actionType: 'profile' as const,
          descriptionAr: 'تحديث بيانات الملف الشخصي وتفضيلات اللغة',
          descriptionEn: 'Updated profile details and language preferences',
        },
        ...user.activityHistory,
      ].slice(0, 30),
    };
    store.users[email] = updated;
    saveStore(store);
    res.json({ profile: updated });
  });

  // 6. Save / Delete Eligibility Checks
  app.post('/api/records/eligibility', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const result = req.body?.result;
    if (!result || !Array.isArray(result.tracks)) {
      res.status(400).json({ error: 'Invalid eligibility record payload' });
      return;
    }
    const user = store.users[email];
    const titleAr = typeof req.body?.titleAr === 'string' ? req.body.titleAr.slice(0, 120) : 'تقييم أهلية مالي';
    const titleEn = typeof req.body?.titleEn === 'string' ? req.body.titleEn.slice(0, 120) : 'Eligibility Assessment';
    const record = {
      id: `elig-${Date.now()}`,
      createdAt: new Date().toISOString(),
      titleAr,
      titleEn,
      result,
    };
    user.savedEligibility = [record, ...user.savedEligibility].slice(0, 20);
    user.activityHistory = [
      {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actionType: 'eligibility' as const,
        descriptionAr: `حفظ تقييم أهلية (${result.tracks.length} مسارات)`,
        descriptionEn: `Saved eligibility check (${result.tracks.length} matched tracks)`,
      },
      ...user.activityHistory,
    ].slice(0, 30);
    saveStore(store);
    res.json({ profile: user });
  });

  app.delete('/api/records/eligibility/:id', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = store.users[email];
    user.savedEligibility = user.savedEligibility.filter((r) => r.id !== req.params.id);
    saveStore(store);
    res.json({ profile: user });
  });

  // 7. Save / Delete Financial Simulation Scenarios
  app.post('/api/records/simulations', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const result = req.body?.result;
    if (!result || !result.withFacilitation || !result.currentBaseline) {
      res.status(400).json({ error: 'Invalid simulation payload' });
      return;
    }
    const user = store.users[email];
    const labelAr = typeof req.body?.labelAr === 'string' ? req.body.labelAr.slice(0, 120) : 'سيناريو محاكاة مالية';
    const labelEn = typeof req.body?.labelEn === 'string' ? req.body.labelEn.slice(0, 120) : 'Cashflow Simulation';
    const record = {
      id: `sim-${Date.now()}`,
      createdAt: new Date().toISOString(),
      labelAr,
      labelEn,
      result,
    };
    user.savedSimulations = [record, ...user.savedSimulations].slice(0, 20);
    user.activityHistory = [
      {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actionType: 'simulation' as const,
        descriptionAr: `حفظ سيناريو محاكاة بوفْر تقديري ${result.annualNetGainEgp.toLocaleString()} ج.م`,
        descriptionEn: `Saved cashflow simulation (est. gain EGP ${result.annualNetGainEgp.toLocaleString()})`,
      },
      ...user.activityHistory,
    ].slice(0, 30);
    saveStore(store);
    res.json({ profile: user });
  });

  app.delete('/api/records/simulations/:id', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = store.users[email];
    user.savedSimulations = user.savedSimulations.filter((r) => r.id !== req.params.id);
    saveStore(store);
    res.json({ profile: user });
  });

  // 8. Save / Delete Bookmarked Guidance
  app.post('/api/records/bookmarks', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const { ruleId, question, answer, sourceRef, classification } = req.body || {};
    if (typeof ruleId !== 'string' || typeof answer !== 'string') {
      res.status(400).json({ error: 'Invalid bookmark payload' });
      return;
    }
    const user = store.users[email];
    const record = {
      id: `bm-${Date.now()}`,
      ruleId: ruleId.slice(0, 40),
      createdAt: new Date().toISOString(),
      question: typeof question === 'string' ? question.slice(0, 200) : '',
      answer: answer.slice(0, 1500),
      sourceRef: typeof sourceRef === 'string' ? sourceRef.slice(0, 200) : '',
      classification: classification === 'illustrative_guidance' ? 'illustrative_guidance' as const : 'official_rule' as const,
    };
    user.bookmarkedGuidance = [record, ...user.bookmarkedGuidance].slice(0, 30);
    user.activityHistory = [
      {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actionType: 'explainer' as const,
        descriptionAr: `حفظ إرشاد موثّق (${record.ruleId})`,
        descriptionEn: `Bookmarked verified guidance (${record.ruleId})`,
      },
      ...user.activityHistory,
    ].slice(0, 30);
    saveStore(store);
    res.json({ profile: user });
  });

  app.delete('/api/records/bookmarks/:id', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = store.users[email];
    user.bookmarkedGuidance = user.bookmarkedGuidance.filter((b) => b.id !== req.params.id);
    saveStore(store);
    res.json({ profile: user });
  });

  // 9. Reminders CRUD
  app.post('/api/records/reminders', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 160) : '';
    const dueDate = typeof req.body?.dueDate === 'string' ? req.body.dueDate.slice(0, 20) : '2027-03-31';
    if (!title) {
      res.status(400).json({ error: 'Reminder title required' });
      return;
    }
    const user = store.users[email];
    user.reminders = [
      {
        id: `rem-${Date.now()}`,
        titleAr: title,
        titleEn: title,
        dueDate,
        completed: false,
      },
      ...user.reminders,
    ].slice(0, 30);
    saveStore(store);
    res.json({ profile: user });
  });

  app.patch('/api/records/reminders/:id', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = store.users[email];
    user.reminders = user.reminders.map((r) =>
      r.id === req.params.id ? { ...r, completed: Boolean(req.body?.completed) } : r
    );
    saveStore(store);
    res.json({ profile: user });
  });

  app.delete('/api/records/reminders/:id', (req, res) => {
    const email = getAuthenticatedEmail(req);
    if (!email || !store.users[email]) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const user = store.users[email];
    user.reminders = user.reminders.filter((r) => r.id !== req.params.id);
    saveStore(store);
    res.json({ profile: user });
  });

  // 10. Transparency Overview & Feedback
  app.get('/api/transparency/overview', (_req, res) => {
    const totalUsers = Object.keys(store.users).length;
    let totalSavedChecks = 0;
    let totalSimulations = 0;
    for (const u of Object.values(store.users)) {
      totalSavedChecks += u.savedEligibility.length;
      totalSimulations += u.savedSimulations.length;
    }
    res.json({
      verifiedRulesCount: VERIFIED_KNOWLEDGE_BASE.length,
      registeredProfilesCount: totalUsers,
      savedChecksCount: totalSavedChecks,
      savedSimulationsCount: totalSimulations,
      feedback: store.feedback,
    });
  });

  app.post('/api/transparency/feedback', (req, res) => {
    const email = getAuthenticatedEmail(req);
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 400) : '';
    const ratingRaw = Number(req.body?.rating);
    const rating = Number.isFinite(ratingRaw) ? Math.max(1, Math.min(5, Math.round(ratingRaw))) : 5;
    if (!comment || comment.length < 4) {
      res.status(400).json({ error: 'Please write at least a brief feedback comment.' });
      return;
    }

    const user = email ? store.users[email] : undefined;
    const item: TransparencyFeedbackItem = {
      id: `fb-${Date.now()}`,
      authorLabel: user ? user.fullName : 'Guest Preview Participant',
      segment: user ? user.segment : sanitizeSegment(req.body?.segment),
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    store.feedback = [item, ...store.feedback].slice(0, 40);
    saveStore(store);
    res.json({ success: true, feedback: store.feedback });
  });

  // 11. Verified Legal & Policy Explainer (Deterministic-First + Memoized Cache + Grounded Gemini Fallback)
  app.post('/api/explainer/ask', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 500) : '';
    const lang = sanitizeLanguage(req.body?.lang);
    if (!query) {
      res.status(400).json({ error: 'Query is required' });
      return;
    }

    const cacheKey = `${lang}:${query.toLowerCase()}`;
    const cached = explainerCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached.response, cacheHit: true });
      return;
    }

    // Tier 1: Zero-cost deterministic rule retrieval
    const deterministic = matchKnowledgeDeterministic(query, lang);
    if (deterministic) {
      explainerCache.set(cacheKey, { response: deterministic, cachedAt: Date.now() });
      res.json(deterministic);
      return;
    }

    // Tier 2: Grounded Server-Side Gemini 4 Hydrogen (strictly bounded to VERIFIED_KNOWLEDGE_BASE)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      const fallbackOutOfScope: ExplainerResponse = {
        status: 'out_of_scope',
        answer:
          lang === 'ar'
            ? 'لم يتطابق استفسارك بشكل مباشر مع القواعد المختصرة في قاعدة المعرفة المحلية. يرجى تحديد أحد الموضوعات الموثّقة (النظام المبسط للمشروعات، الإعفاء الشخصي، الفاتورة الإلكترونية، تسوية المنازعات، أو الحوافز الخضراء) أو التواصل مع مصلحة الضرائب المصرية على 16395.'
            : 'Your question did not directly match an exact rule in our local verified knowledge base. Please select one of the verified policy topics or verify directly with the Egyptian Tax Authority (eta.gov.eg / 16395).',
        citedRuleIds: ['MOF-TRANSP-07'],
        classification: 'official_rule',
        sourceLabel:
          lang === 'ar'
            ? 'قاعدة المعرفة المحلية — وحدة الشفافية'
            : 'Local Verified Knowledge Base — Transparency Unit',
        transparencyNote:
          lang === 'ar'
            ? 'استعلام غير مطابق للبنود الموثّقة محلياً — لم يتم توليد أي نص تخميني.'
            : 'No unverified claims generated — official verification advised.',
        officialChannels:
          lang === 'ar'
            ? 'بوابة مصلحة الضرائب (eta.gov.eg) — مركز الاتصالات 16395 — وزارة المالية (mof.gov.eg).'
            : 'Egyptian Tax Authority (eta.gov.eg) — Hotline 16395 — Ministry of Finance (mof.gov.eg).',
        cacheHit: false,
      };
      res.json(fallbackOutOfScope);
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const kbContext = VERIFIED_KNOWLEDGE_BASE.map((r) => ({
        id: r.id,
        title: lang === 'ar' ? r.titleAr : r.titleEn,
        legalRef: lang === 'ar' ? r.legalRefAr : r.legalRefEn,
        summary: lang === 'ar' ? r.summaryAr : r.summaryEn,
        details: lang === 'ar' ? r.detailsAr : r.detailsEn,
        channels: lang === 'ar' ? r.officialChannelsAr : r.officialChannelsEn,
      }));

      const systemInstruction = `You are the strictly grounded Policy Explainer for YUSR AI (Ministry of Finance Transparency Spirit).
CRITICAL ANTI-HALLUCINATION RULES:
1. Answer ONLY using facts explicitly present in the VERIFIED_KNOWLEDGE_BASE JSON provided below.
2. NEVER invent law numbers, dates, percentages, tax thresholds, or court outcomes not in the context.
3. If the user's question is outside the provided knowledge base or requires specific legal/accounting judgment, set status to "out_of_scope", state clearly that it is outside the verified knowledge base, and direct them to official channels (eta.gov.eg / 16395 / mof.gov.eg).
4. Respond in ${lang === 'ar' ? 'clear, natural Modern Standard Arabic' : 'clear, concise English'}.

VERIFIED_KNOWLEDGE_BASE:
${JSON.stringify(kbContext)}`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: query,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                description: 'Must be either "grounded" or "out_of_scope"',
              },
              answer: {
                type: Type.STRING,
                description: 'Clear grounded explanation or transparent out-of-scope notice.',
              },
              citedRuleIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'List of rule IDs from VERIFIED_KNOWLEDGE_BASE used.',
              },
              officialChannels: {
                type: Type.STRING,
                description: 'Relevant official government channels for verification.',
              },
            },
            required: ['status', 'answer', 'citedRuleIds', 'officialChannels'],
          },
        },
      });

      const parsed = JSON.parse((aiResponse.text ?? '{}').trim()) as {
        status?: string;
        answer?: string;
        citedRuleIds?: string[];
        officialChannels?: string;
      };

      const validRuleIds = Array.isArray(parsed.citedRuleIds)
        ? parsed.citedRuleIds.filter((id) => VERIFIED_KNOWLEDGE_BASE.some((k) => k.id === id))
        : [];

      const finalStatus =
        parsed.status === 'grounded' && validRuleIds.length > 0 ? 'grounded' : 'out_of_scope';

      const citedRule = VERIFIED_KNOWLEDGE_BASE.find((r) => r.id === validRuleIds[0]);

      const structured: ExplainerResponse = {
        status: finalStatus,
        answer:
          parsed.answer ||
          (lang === 'ar'
            ? 'يرجى الرجوع للقنوات الرسمية لمصلحة الضرائب المصرية (16395).'
            : 'Please consult official Egyptian Tax Authority channels (eta.gov.eg / 16395).'),
        citedRuleIds: validRuleIds.length > 0 ? validRuleIds : ['MOF-TRANSP-07'],
        classification: 'official_rule',
        sourceLabel: citedRule
          ? lang === 'ar'
            ? `${citedRule.sourceOrgAr} — ${citedRule.legalRefAr}`
            : `${citedRule.sourceOrgEn} — ${citedRule.legalRefEn}`
          : lang === 'ar'
          ? 'وحدة الشفافية — التوجيه الرسمي'
          : 'Transparency Unit — Official Referral',
        transparencyNote:
          finalStatus === 'grounded'
            ? lang === 'ar'
              ? 'حالة التحقق: إجابة مقيدة بقاعدة المعرفة المعتمدة — التحقق الرسمي مطلوب.'
              : 'Grounding Status: Strictly bounded to verified KB rules — Official verification required.'
            : lang === 'ar'
            ? 'حالة التحقق: خارج النطاق الموثّق — توجيه للقنوات الرسمية دون تخمين.'
            : 'Grounding Status: Out of verified scope — Referred to official channels.',
        officialChannels:
          parsed.officialChannels ||
          (lang === 'ar' ? 'eta.gov.eg · 16395 · mof.gov.eg' : 'eta.gov.eg · 16395 · mof.gov.eg'),
        cacheHit: false,
      };

      explainerCache.set(cacheKey, { response: structured, cachedAt: Date.now() });
      res.json(structured);
    } catch (err) {
      console.error('Explainer error:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({
        error:
          lang === 'ar'
            ? 'تعذر الاتصال بخدمة التحقق اللغوي حالياً. يمكنك تصفح القواعد المعتمدة مباشرة أدناه.'
            : 'Unable to reach the grounded explainer service right now. You can browse verified rules below.',
      });
    }
  });

  // Vite middleware in development, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YUSR AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
