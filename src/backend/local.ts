/**
 * A server simulated on the device: the demo and offline fallback for the Backend contract.
 *
 * Everything is kept in the device's storage (AsyncStorage, i.e. the browser's storage on
 * the web), as one small database. Several accounts can live on one device, so the whole
 * collaboration flow can be tried by signing out and in as another person.
 * Verification codes are returned to the screen instead of being emailed / texted.
 * Passwords are stored as salted SHA-256 hashes (the real server uses its own login system).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Profile, UiLang } from '../model/types';
import type { Op } from '../lib/profileDiff';
import { type AccessLevel, type CollaboratorRole, type PermissionSet, preset } from '../lib/permissions';
import { deleteMedia, mediaUri, saveMedia } from '../lib/media';
import { isSyncable, MEDIA_LIMITS, mediaKind, mediaNamesIn } from '../lib/mediaPlan';
import { KEEP_MEDIA } from '../lib/mediaKeep';
import { exampleBugs, exampleDocument, exampleOverview, exampleProduct, exampleRequests, exampleRoadmap } from '../lib/demoBackOffice';
import { billingStatus, changesBlocked, type BillingProduct, type BillingState, type MyBilling } from '../lib/billing';
import { cleanVersion, COUNTERS, PROBLEM_KINDS, SCREENS, sharesProduct, type ProblemItem } from '../lib/product';
import { demoObservations, demoUsage } from '../lib/demoUsage';
import { limitToConsent } from '../lib/usageConsent';
import { BackendError, type AdminRetention, type Backend, type BinEntry, type BoardBilling, type DemoBillingChange, type CodeSent, type SecurityState, type SignUpInput, type Snapshot, type TwoStepSetup } from './Backend';
import { newTotpSecret, totp, totpMatches, totpUri } from '../lib/totp';
import {
  DEFAULT_PREFS,
  type Observation,
  type UsageDay,
  type Account,
  type AccountPrefs,
  type AdminBugs,
  type AdminLogEntry,
  type AdminOverview,
  type AdminProduct,
  type AdminRoadmapItem,
  type AdminVerification,
  type FeatureDay,
  type PushDevice,
  type RoadmapAudience,
  type RoadmapItem,
  type RoadmapStatus,
  type ChildRecord,
  type Feedback,
  type FeedbackKind,
  type Device,
  type HistoryEntry,
  type Intake,
  type Invitation,
  type Membership,
  type Notice,
  type OwnedProfile,
  type NoticeKind,
  type ProfileSummary,
  type Proposal,
  type ProposalStatus,
  type Resource,
  type ResourceShare,
  type Role,
  type SaveResult,
  type Verification,
  type VerificationStatus,
} from './types';

const DB_KEY = 'caa.server.v1';
const SESSION_KEY = 'caa.session.v1';
/** This session's two-step level and when the person last proved who they are (sign-in, password, code). */
const SESSION_META_KEY = 'caa.session.meta.v1';
const PROOF_TTL = 10 * 60 * 1000;
const DAY_MS = 24 * 3600 * 1000;
interface SessionMeta {
  aal: 'aal1' | 'aal2';
  proofAt: number;
}
const CODE_TTL = 10 * 60 * 1000;

interface StoredAccount extends Account {
  salt: string;
  hash?: string;
  /** Two-step sign-in: the authenticator key; `on` once its first code was typed. */
  twoStep?: { secret: string; on: boolean };
}
interface PendingCode {
  target: string;
  code: string;
  purpose: 'verify' | 'reset';
  expiresAt: number;
}
interface StoredProfile extends ChildRecord {
  connectionCode?: string;
  /** In the family's bin since then (erased 30 days later). */
  deletedAt?: number;
}
const BIN_DAYS = 30;
/** Words on a board, all boards together (as word_count in the database). */
const wordCount = (d: Profile) => Object.values(d.boards ?? {}).reduce((n, b) => n + (b?.cells ?? []).filter(Boolean).length, 0);
interface DB {
  accounts: Record<string, StoredAccount>;
  codes: PendingCode[];
  profiles: Record<string, StoredProfile>;
  members: Membership[];
  invitations: Invitation[];
  proposals: Proposal[];
  history: HistoryEntry[];
  devices: Device[];
  pairings: { code: string; profileId: string; access: 'full' | 'use'; expiresAt: number; createdBy?: string }[];
  verifications: Record<string, Verification>;
  notices: Notice[];
  resources: Resource[];
  usage?: { profileId: string; data: UsageDay }[];
  observations?: Observation[];
  /** Accounts of the app's own team (back office). */
  admins?: string[];
  adminLog?: AdminLogEntry[];
  feedback?: (Feedback & { userId: string })[];
  /** Feature counters of the families who agreed, and technical problems (which belong to nobody). */
  featureDays?: { profileId: string; data: FeatureDay }[];
  problems?: Record<string, AdminBugs['top'][number]>;
  /** Ideas put to the vote (`base`: invented votes of the demonstration). */
  roadmap?: { id: string; title: Record<UiLang, string>; status: RoadmapStatus; createdAt: number; audience?: RoadmapAudience; base?: { parents: number; pros: number } }[];
  roadmapVotes?: { itemId: string; userId: string; role: string }[];
  /** The example requests of the back-office demonstration were added. */
  backOfficeSeeded?: boolean;
  /** The parents' consents (who, when, which text version, for which child). */
  consents?: { userId: string; version: number; profileId?: string; at: number }[];
  /** Copies of the boards (weekly, before a big change, by hand, before putting one back): 10 per child. */
  snapshots?: (Snapshot & { profileId: string; data: Profile })[];
  /** Names a save stopped using, and when (as `media_dropped`). */
  mediaDropped?: Record<string, Record<string, number>>;
  /**
   * A child's photos and recordings "in the account": only their names and sizes (the files
   * already live on this device; the demonstration follows the real server's rules).
   */
  media?: Record<string, { name: string; size: number; createdAt: number }[]>;
  /**
   * Payment, as billing_config / billing_entitlements (written as if RevenueCat had said it).
   * `family[userId].until`: end of the subscription; `pro`: licences bought.
   */
  billing?: { live: boolean; liveSince?: number; family: Record<string, { until: number; renews: boolean }>; pro: string[] };
}
const emptyDb = (): DB => ({
  accounts: {},
  codes: [],
  profiles: {},
  members: [],
  invitations: [],
  proposals: [],
  history: [],
  devices: [],
  pairings: [],
  verifications: {},
  notices: [],
  resources: [],
});

let seq = 0;
/** Set for each call: the signed-in account turned two-step on and has not typed its code yet. */
let codeOwed = false;
/**
 * Device storage, with a memory fallback: if the browser refuses storage (private window,
 * sandboxed page), the demo keeps working for the session instead of failing.
 */
const memory = new Map<string, string>();
const store = {
  async get(k: string): Promise<string | null> {
    try {
      return (await AsyncStorage.getItem(k)) ?? memory.get(k) ?? null;
    } catch {
      return memory.get(k) ?? null;
    }
  },
  async set(k: string, v: string): Promise<void> {
    memory.set(k, v);
    try {
      await AsyncStorage.setItem(k, v);
    } catch {
      /* memory only */
    }
  },
  async remove(k: string): Promise<void> {
    memory.delete(k);
    try {
      await AsyncStorage.removeItem(k);
    } catch {
      /* memory only */
    }
  },
};

export const uid = (prefix = '') => `${prefix}${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
/** Codes people type: no 0/O or 1/I. */
const friendlyCode = () => Array.from({ length: 8 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export const normEmail = (e?: string) => (e ?? '').trim().toLowerCase() || undefined;
export const normPhone = (p?: string) => {
  const d = (p ?? '').replace(/[^\d+]/g, '');
  return d.length >= 6 ? d : undefined;
};

async function sha256(text: string): Promise<string> {
  const subtle = (globalThis as { crypto?: Crypto }).crypto?.subtle;
  if (subtle) {
    const buf = await subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  const Crypto = await import('expo-crypto');
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);
}

/** A person's name for the others (never their e-mail address or phone number: as my_name in the database). */
const memberName = (a?: Account) => a?.displayName?.trim() || '—';
/** The roles a person can have on a team ("parent" is written by the owner only, "device" never: a tablet joins with its code). */
const TEAM_ROLES: CollaboratorRole[] = ['therapist', 'teacher', 'caregiver', 'family', 'other'];
/** The family's own rights: nobody keeps them when the parents take a profile over. */
const NO_FAMILY_RIGHTS = { manager: false, changeAccess: false, invite: false, manageDevices: false, viewData: false };

export class LocalBackend implements Backend {
  readonly kind = 'local' as const;
  private queue: Promise<unknown> = Promise.resolve();

  /** Read-modify-write of the whole database, one call at a time. */
  private tx<T>(fn: (db: DB, me: StoredAccount | null) => T | Promise<T>): Promise<T> {
    const run = async () => {
      const raw = await store.get(DB_KEY);
      const db: DB = raw ? { ...emptyDb(), ...JSON.parse(raw) } : emptyDb();
      const sid = (await store.get(SESSION_KEY)) ?? '';
      const me = db.accounts[sid] ?? null;
      const level = (await this.meta()).aal;
      codeOwed = !!me?.twoStep?.on && level !== 'aal2';
      LocalBackend.adminLevel = level === 'aal2';
      const out = await fn(db, me);
      await store.set(DB_KEY, JSON.stringify(db));
      return out;
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => undefined);
    return p;
  }

  private static need(me: StoredAccount | null): StoredAccount {
    if (!me) throw new BackendError('not_signed_in');
    // Same rule as the real database: nothing about the children before the two-step code.
    if (codeOwed) throw new BackendError('two_step_needed');
    return me;
  }

  private async meta(): Promise<SessionMeta> {
    try {
      const raw = await store.get(SESSION_META_KEY);
      if (raw) return JSON.parse(raw) as SessionMeta;
    } catch {
      /* none */
    }
    return { aal: 'aal1', proofAt: 0 };
  }
  private async setMeta(patch: Partial<SessionMeta>): Promise<void> {
    await store.set(SESSION_META_KEY, JSON.stringify({ ...(await this.meta()), ...patch }));
  }
  /** A new sign-in: a fresh proof, and the two-step code still to type (if it is on). */
  private async startSession(accountId: string, aal: SessionMeta['aal'] = 'aal1'): Promise<void> {
    await store.set(SESSION_KEY, accountId);
    await store.set(SESSION_META_KEY, JSON.stringify({ aal, proofAt: Date.now() }));
  }
  async checkFreshProof(): Promise<void> {
    await this.requireProof();
  }
  /** Signed in or proved again in the last 10 minutes (as the real database's fresh_proof). */
  private async requireProof(): Promise<void> {
    if (Date.now() - (await this.meta()).proofAt > PROOF_TTL) throw new BackendError('proof_needed');
  }

  private static notify(db: DB, userId: string | undefined, kind: NoticeKind, text: string, extra: { profileId?: string; refId?: string } = {}) {
    if (!userId) return;
    db.notices.push({ id: uid('n'), userId, kind, text, createdAt: Date.now(), read: false, ...extra });
  }

  /** Owner, or an active, non-expired member. */
  private static access(db: DB, profileId: string, userId: string) {
    const p = db.profiles[profileId];
    if (!p || p.deletedAt) return null;
    if (p.ownerId === userId) {
      // A professional who created the profile and is no longer accepted: suspended too.
      if (!LocalBackend.cleared(db, userId)) return null;
      return { owner: true, role: 'owner' as const, level: 3 as AccessLevel, perms: preset('parent').perms };
    }
    const m = db.members.find((x) => x.profileId === profileId && x.userId === userId && x.status === 'active');
    if (!m || (m.expiresAt && m.expiresAt < Date.now())) return null;
    // A professional whose acceptance was withdrawn, or a therapist or teacher without a
    // professional account: access suspended (it comes back once accepted, or with another role).
    if (!LocalBackend.memberCleared(db, userId, m.role)) return null;
    return { owner: false, role: m.role, level: m.level, perms: m.perms };
  }
  /**
   * May this member open the board: a therapist or a teacher is a professional account accepted
   * by the app's team (and, later, paid: `pro_paid` in the database); other roles as `cleared`.
   */
  private static memberCleared(db: DB, userId: string, role: CollaboratorRole): boolean {
    if (!LocalBackend.cleared(db, userId)) return false;
    return (role !== 'therapist' && role !== 'teacher') || (db.accounts[userId]?.role === 'pro' && LocalBackend.proPaid(db, userId));
  }
  /** The professional's licence (pro_paid): every professional "has paid" while payment is off. */
  private static proPaid(db: DB, userId: string): boolean {
    return !db.billing?.live || db.billing.pro.includes(userId);
  }
  /** Where the board of a child owned by `ownerId` stands (billing_for). */
  private static billingFor(db: DB, ownerId: string): BillingState {
    const b = db.billing;
    const owner = db.accounts[ownerId];
    const f = b?.family[ownerId];
    return billingStatus({
      live: !!b?.live,
      liveSince: b?.liveSince,
      accountCreated: owner?.createdAt ?? Date.now(),
      paidUntil: f?.until,
      renews: f?.renews,
      proOwned: owner?.role === 'pro',
      now: Date.now(),
    });
  }
  /** Changes refused while the family's board is paused or frozen (billing_guard); never for the app's team. */
  private static requirePaid(db: DB, profileId: string, me: StoredAccount) {
    if ((db.admins ?? []).includes(me.id)) return;
    const p = db.profiles[profileId];
    if (p && changesBlocked(LocalBackend.billingFor(db, p.ownerId).status)) throw new BackendError('payment_needed');
  }
  /** A therapist or a teacher joining or given that role: refused without a professional account (cleared_to_join). */
  private static checkJoin(db: DB, userId: string, role: CollaboratorRole) {
    if ((role === 'therapist' || role === 'teacher') && db.accounts[userId]?.role !== 'pro') throw new BackendError('pro_account_needed');
    if ((role === 'therapist' || role === 'teacher') && LocalBackend.cleared(db, userId) && !LocalBackend.proPaid(db, userId)) throw new BackendError('pro_licence_needed');
    if (!LocalBackend.memberCleared(db, userId, role)) throw new BackendError('pro_not_verified');
  }
  /** The account that owns the profile, signed in as itself (not a tablet). */
  private static ownsSignedIn(db: DB, profileId: string, me: StoredAccount): boolean {
    const p = db.profiles[profileId];
    return !!p && !p.deletedAt && p.ownerId === me.id && me.provider !== 'device' && LocalBackend.cleared(db, me.id);
  }
  /** A family's account, a real person (not a tablet). */
  private static familyPerson(db: DB, userId: string): boolean {
    const a = db.accounts[userId];
    return !!a && a.role === 'parent' && a.provider !== 'device';
  }
  /** Acts as a parent on the team (a person, not a tablet). */
  private static actsAsParent(x: { role: CollaboratorRole; perms: PermissionSet; status: string } | undefined): boolean {
    return !!x && x.status === 'active' && x.role !== 'device' && !!x.perms.manager;
  }
  /** The family (and a full-access tablet), or a member the family let manage the devices (manages_devices): sees the devices, removes the child's tablets; links none. */
  private static managesDevices(db: DB, profileId: string, me: StoredAccount): boolean {
    const a = LocalBackend.access(db, profileId, me.id);
    if (!a) return false;
    if (a.owner || a.perms.manager) return true;
    return !!a.perms.manageDevices && a.role !== 'device' && me.provider !== 'device';
  }
  /** A family account, or a professional whose certificate was accepted (same rule as the real server). */
  private static cleared(db: DB, userId: string): boolean {
    return db.accounts[userId]?.role !== 'pro' || db.verifications[userId]?.status === 'verified';
  }
  private static requireAdmin(db: DB, me: StoredAccount | null): StoredAccount {
    const a = LocalBackend.need(me);
    if (!(db.admins ?? []).includes(a.id) || !LocalBackend.adminLevel) throw new BackendError('forbidden');
    return a;
  }
  /** Set for each call: this session typed its two-step code (the back office needs it, as on the real server). */
  private static adminLevel = false;
  private static adminNote(db: DB, me: StoredAccount, action: string, targetName?: string, detail?: string) {
    (db.adminLog ??= []).unshift({ id: uid('l'), adminName: memberName(me), action, targetName, detail, createdAt: Date.now() });
  }
  private static managers(db: DB, profileId: string): string[] {
    const p = db.profiles[profileId];
    const ids = db.members.filter((m) => m.profileId === profileId && m.status === 'active' && m.perms.manager).map((m) => m.userId);
    return p ? [p.ownerId, ...ids] : ids;
  }
  private static requireManager(db: DB, profileId: string, me: StoredAccount) {
    const a = LocalBackend.access(db, profileId, me.id);
    if (!a || !(a.owner || a.perms.manager)) throw new BackendError('forbidden');
    return a;
  }
  private static requireAccess(db: DB, profileId: string, me: StoredAccount) {
    const a = LocalBackend.access(db, profileId, me.id);
    if (!a) throw new BackendError('forbidden');
    return a;
  }
  /**
   * Who runs the child's team: the family (owner, a co-parent who manages), signed in as itself.
   * Never a tablet linked with a code, even with full access (as manages_team in the database).
   */
  private static runsTeam(db: DB, profileId: string, me: StoredAccount): boolean {
    const a = LocalBackend.access(db, profileId, me.id);
    return !!a && me.provider !== 'device' && (a.owner || (!!a.perms.manager && a.role !== 'device'));
  }
  private static requireTeam(db: DB, profileId: string, me: StoredAccount) {
    if (!LocalBackend.runsTeam(db, profileId, me)) throw new BackendError('forbidden');
  }
  /**
   * Who receives the family's caregiver code with the profile: the parents, the family's members
   * and the child's tablets. Not a professional (a "pro" account, a therapist or a teacher on
   * the team): she has her own code (as sees_code in the database).
   */
  private static seesCode(db: DB, profileId: string, me: StoredAccount): boolean {
    if (me.role === 'pro') return false;
    if (db.profiles[profileId]?.ownerId === me.id) return true;
    const a = LocalBackend.access(db, profileId, me.id);
    return !!a && a.role !== 'therapist' && a.role !== 'teacher';
  }
  private static withoutCode(data: Profile): Profile {
    const out = clone(data);
    if (out.settings) delete (out.settings as { pin?: string }).pin;
    return out;
  }
  /**
   * One way out of a team: the access ends, and so does what the person could use to come back
   * (invitations written by or for them that still wait, codes they made for a tablet).
   */
  private static removeFromTeam(db: DB, profileId: string, userId: string) {
    const x = db.members.find((y) => y.profileId === profileId && y.userId === userId);
    if (x) x.status = 'revoked';
    const mail = db.accounts[userId]?.email;
    for (const inv of db.invitations) {
      if (inv.profileId !== profileId || inv.status !== 'pending') continue;
      if (inv.fromUserId === userId || inv.toUserId === userId || (inv.direction === 'invite' && !!mail && inv.email === mail)) inv.status = 'cancelled';
    }
    db.pairings = db.pairings.filter((c) => !(c.profileId === profileId && c.createdBy === userId));
  }
  /** A day of follow-up or of counters comes from the device it belongs to (or from the family, taking a device over). */
  private static requireOwnDevice(db: DB, profileId: string, deviceId: string, me: StoredAccount) {
    const d = db.devices.find((x) => x.profileId === profileId && x.id === deviceId && !x.revoked);
    if (!d || !(d.userId === me.id || LocalBackend.runsTeam(db, profileId, me))) throw new BackendError('forbidden');
  }
  private static findAccount(db: DB, t: { email?: string; phone?: string }) {
    const email = normEmail(t.email);
    const phone = normPhone(t.phone);
    return Object.values(db.accounts).find((a) => (email && a.email === email) || (phone && a.phone === phone));
  }
  private static newCode(db: DB, target: string, purpose: PendingCode['purpose']): string {
    const code = digits(6);
    db.codes = db.codes.filter((c) => !(c.target === target && c.purpose === purpose));
    db.codes.push({ target, code, purpose, expiresAt: Date.now() + CODE_TTL });
    return code;
  }
  private static takeCode(db: DB, target: string, code: string, purpose: PendingCode['purpose']) {
    const c = db.codes.find((x) => x.target === target && x.purpose === purpose);
    if (!c || c.expiresAt < Date.now()) throw new BackendError('code_expired');
    if (c.code !== code.trim()) throw new BackendError('code_invalid');
    db.codes = db.codes.filter((x) => x !== c);
  }
  /** Invitations sent to an email before the person had an account. */
  private static attachInvitations(db: DB, acc: StoredAccount) {
    for (const inv of db.invitations)
      if (inv.direction === 'invite' && inv.status === 'pending' && !inv.toUserId && inv.email && inv.email === acc.email) {
        inv.toUserId = acc.id;
        LocalBackend.notify(db, acc.id, 'invitation', `${inv.fromName} vous invite à rejoindre l’équipe de ${inv.childName}.`, { refId: inv.id });
      }
  }
  private static public(a: StoredAccount): Account {
    const { salt: _s, hash: _h, ...rest } = a;
    return clone(rest);
  }

  // ── Accounts ──

  async currentAccount(): Promise<Account | null> {
    return this.tx((_db, me) => (me ? LocalBackend.public(me) : null));
  }

  async signUp(input: SignUpInput): Promise<CodeSent> {
    const email = normEmail(input.email);
    const phone = normPhone(input.phone);
    if (!email && !phone) throw new BackendError('missing_contact');
    if (input.password.length < 8) throw new BackendError('weak_password');
    const salt = uid();
    const hash = await sha256(salt + input.password);
    return this.tx((db) => {
      const existing = LocalBackend.findAccount(db, { email, phone });
      if (existing?.verified) throw new BackendError('account_exists');
      if (existing) delete db.accounts[existing.id];
      const acc: StoredAccount = {
        id: uid('u'),
        role: input.role,
        displayName: input.displayName.trim(),
        email,
        phone,
        provider: email ? 'email' : 'phone',
        verified: false,
        createdAt: Date.now(),
        prefs: clone(DEFAULT_PREFS),
        salt,
        hash,
      };
      db.accounts[acc.id] = acc;
      const target = (email ?? phone)!;
      return { sentTo: target, demoCode: LocalBackend.newCode(db, target, 'verify') };
    });
  }

  async startSignUp(input: { role: Role; email?: string; phone?: string }): Promise<CodeSent> {
    const email = normEmail(input.email);
    const phone = normPhone(input.phone);
    if (!email && !phone) throw new BackendError('missing_contact');
    return this.tx((db) => {
      const existing = LocalBackend.findAccount(db, { email, phone });
      if (existing?.verified) throw new BackendError('account_exists');
      if (existing) delete db.accounts[existing.id];
      // No password yet: nobody signs in to it before the last page (`signIn` needs one).
      const acc: StoredAccount = {
        id: uid('u'),
        role: input.role,
        displayName: '',
        email,
        phone,
        provider: email ? 'email' : 'phone',
        verified: false,
        createdAt: Date.now(),
        prefs: clone(DEFAULT_PREFS),
        salt: uid(),
        unfinished: true,
      };
      db.accounts[acc.id] = acc;
      const target = (email ?? phone)!;
      return { sentTo: target, demoCode: LocalBackend.newCode(db, target, 'verify') };
    });
  }

  async finishSignUp(input: { displayName: string; password: string }): Promise<Account> {
    if (input.password.length < 8) throw new BackendError('weak_password');
    const me = await this.tx((_db, m) => LocalBackend.need(m));
    const hash = await sha256(me.salt + input.password);
    return this.tx((db, m) => {
      const a = db.accounts[LocalBackend.need(m).id];
      a.displayName = input.displayName.trim();
      a.hash = hash;
      delete a.unfinished;
      return LocalBackend.public(a);
    });
  }

  async verifyCode(target: { email?: string; phone?: string }, code: string): Promise<Account> {
    const t = normEmail(target.email) ?? normPhone(target.phone);
    if (!t) throw new BackendError('missing_contact');
    const acc = await this.tx((db) => {
      LocalBackend.takeCode(db, t, code, 'verify');
      const a = LocalBackend.findAccount(db, target);
      if (!a) throw new BackendError('no_account');
      a.verified = true;
      LocalBackend.attachInvitations(db, a);
      return a;
    });
    await this.startSession(acc.id);
    return LocalBackend.public(acc);
  }

  async resendCode(target: { email?: string; phone?: string }): Promise<CodeSent> {
    const t = normEmail(target.email) ?? normPhone(target.phone);
    if (!t) throw new BackendError('missing_contact');
    return this.tx((db) => ({ sentTo: t, demoCode: LocalBackend.newCode(db, t, 'verify') }));
  }

  async signIn(input: { email?: string; phone?: string; password: string }): Promise<Account> {
    const acc = await this.tx((db) => LocalBackend.findAccount(db, input) ?? null);
    if (!acc?.hash || (await sha256(acc.salt + input.password)) !== acc.hash) throw new BackendError('wrong_credentials');
    if (!acc.verified) throw new BackendError('not_verified');
    await this.startSession(acc.id);
    return LocalBackend.public(acc);
  }

  async signInWithProvider(provider: 'google' | 'apple', role: Role): Promise<Account> {
    // Demo: a stand-in account per provider and role. The real server opens Google / Apple.
    const email = `${provider}.${role}@demo.local`;
    const acc = await this.tx((db) => {
      let a = LocalBackend.findAccount(db, { email });
      if (!a) {
        a = {
          id: uid('u'),
          role,
          displayName: provider === 'google' ? 'Compte Google (démo)' : 'Compte Apple (démo)',
          email,
          provider,
          verified: true,
          createdAt: Date.now(),
          prefs: clone(DEFAULT_PREFS),
          salt: uid(),
        };
        db.accounts[a.id] = a;
      }
      return a;
    });
    await this.startSession(acc.id);
    return LocalBackend.public(acc);
  }

  async signOut(): Promise<void> {
    await store.remove(SESSION_KEY);
    await store.remove(SESSION_META_KEY);
  }

  async requestPasswordReset(target: { email?: string; phone?: string }): Promise<CodeSent> {
    const t = normEmail(target.email) ?? normPhone(target.phone);
    if (!t) throw new BackendError('missing_contact');
    return this.tx((db) => {
      // Same answer whether or not the account exists (never reveal who has an account).
      const code = LocalBackend.findAccount(db, target) ? LocalBackend.newCode(db, t, 'reset') : digits(6);
      return { sentTo: t, demoCode: code };
    });
  }

  async resetPassword(target: { email?: string; phone?: string }, code: string, password: string): Promise<void> {
    if (password.length < 8) throw new BackendError('weak_password');
    const t = normEmail(target.email) ?? normPhone(target.phone);
    if (!t) throw new BackendError('missing_contact');
    const salt = uid();
    const hash = await sha256(salt + password);
    await this.tx((db) => {
      LocalBackend.takeCode(db, t, code, 'reset');
      const a = LocalBackend.findAccount(db, target);
      if (!a) throw new BackendError('no_account');
      Object.assign(a, { salt, hash, verified: true });
    });
  }

  async checkResetCode(target: { email?: string; phone?: string }, code: string): Promise<void> {
    const t = normEmail(target.email) ?? normPhone(target.phone);
    if (!t) throw new BackendError('missing_contact');
    await this.tx((db) => LocalBackend.takeCode(db, t, code, 'reset'));
    await this.setMeta({ proofAt: Date.now() });
  }

  async checkPassword(password: string): Promise<void> {
    const me = LocalBackend.need(await this.tx((_db, m) => m));
    if (me.provider === 'device') throw new BackendError('forbidden');
    // Google / Apple accounts have no password here: only the e-mailed code proves them.
    if (!me.hash || (await sha256(me.salt + password)) !== me.hash) throw new BackendError('wrong_credentials');
    await this.setMeta({ proofAt: Date.now() });
  }

  async changePassword(current: string, next: string, proof: 'password' | 'twoStep' = 'password'): Promise<void> {
    if (next.length < 8) throw new BackendError('weak_password');
    const me = LocalBackend.need(await this.tx((_db, m) => m));
    // With two-step sign-in, the authenticator code proves it (the session keeps its second step).
    if (proof === 'twoStep') await this.twoStepCode(current);
    else if (me.hash && (await sha256(me.salt + current)) !== me.hash) throw new BackendError('wrong_credentials');
    const salt = uid();
    const hash = await sha256(salt + next);
    await this.tx((db) => Object.assign(db.accounts[me.id], { salt, hash }));
  }

  async updateAccount(patch: { displayName?: string; email?: string; phone?: string; prefs?: Partial<AccountPrefs> }): Promise<Account> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const a = db.accounts[me.id];
      if (patch.displayName !== undefined) a.displayName = patch.displayName.trim();
      if (patch.email !== undefined) a.email = normEmail(patch.email);
      if (patch.phone !== undefined) a.phone = normPhone(patch.phone);
      if (patch.prefs) a.prefs = { ...a.prefs, ...patch.prefs };
      return LocalBackend.public(a);
    });
  }

  async deleteAccount(erase: string[] = []): Promise<void> {
    await this.requireProof();
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      // Only the children the person saw named and agreed to erase (as delete_account).
      if (Object.values(db.profiles).some((p) => p.ownerId === me.id && !p.deletedAt && !erase.includes(p.id))) throw new BackendError('profiles_left');
      const owned = new Set(Object.values(db.profiles).filter((p) => p.ownerId === me.id).map((p) => p.id));
      // The team of each child is told the board is gone (kept without a link to the profile).
      const who = memberName(me);
      for (const id of owned) {
        const p = db.profiles[id];
        if (p.deletedAt) continue;
        for (const x of db.members) {
          if (x.profileId !== id || x.status !== 'active' || x.role === 'device' || x.userId === me.id) continue;
          const lang = db.accounts[x.userId]?.prefs?.uiLang ?? 'fr';
          LocalBackend.notify(
            db,
            x.userId,
            'access',
            lang === 'en' ? `${p.name}'s profile was erased: ${who} deleted their account.` : lang === 'ar' ? `تم مسح ملف ${p.name}: حذف ${who} حسابه.` : `Le profil de ${p.name} a été effacé : ${who} a supprimé son compte.`,
          );
        }
      }
      for (const id of owned) delete db.profiles[id];
      const keep = <T extends { profileId?: string }>(x: T) => !x.profileId || !owned.has(x.profileId);
      db.members = db.members.filter((x) => keep(x) && x.userId !== me.id);
      db.invitations = db.invitations.filter((x) => keep(x) && x.fromUserId !== me.id);
      db.proposals = db.proposals.filter(keep);
      db.history = db.history.filter(keep);
      db.devices = db.devices.filter((x) => keep(x) && x.userId !== me.id);
      db.notices = db.notices.filter((x) => x.userId !== me.id);
      db.resources = db.resources.filter((x) => x.ownerId !== me.id);
      db.usage = (db.usage ?? []).filter((u) => !owned.has(u.profileId));
      db.observations = (db.observations ?? []).filter((o) => !owned.has(o.profileId));
      db.snapshots = (db.snapshots ?? []).filter((x) => !owned.has(x.profileId));
      for (const id of owned) if (db.media) delete db.media[id];
      delete db.verifications[me.id];
      db.admins = (db.admins ?? []).filter((id) => id !== me.id);
      db.feedback = (db.feedback ?? []).filter((f) => f.userId !== me.id);
      delete db.accounts[me.id];
    });
    await store.remove(SESSION_KEY);
  }

  async ownedProfiles(): Promise<OwnedProfile[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') return [];
      const team = (id: string) => db.members.filter((x) => x.profileId === id && x.status === 'active').sort((a, b) => a.createdAt - b.createdAt);
      return Object.values(db.profiles)
        .filter((p) => p.ownerId === me.id)
        .sort((a, b) => Number(!!a.deletedAt) - Number(!!b.deletedAt) || a.name.localeCompare(b.name))
        .map((p) => ({
          id: p.id,
          name: p.name,
          inBin: !!p.deletedAt,
          people: team(p.id).filter((x) => x.role !== 'device').map((x) => x.displayName),
          tablets: team(p.id).filter((x) => x.role === 'device').length,
          parents: team(p.id)
            .filter((x) => LocalBackend.actsAsParent(x) && LocalBackend.familyPerson(db, x.userId))
            .map((x) => ({ userId: x.userId, name: x.displayName })),
          offeredTo: db.invitations.find((i) => i.profileId === p.id && i.status === 'pending' && i.direction === 'invite' && i.role === 'parent' && i.fromUserId === me.id)?.toUserId,
        }));
    });
  }

  // ── Two-step sign-in and fresh proofs ──

  async security(): Promise<SecurityState> {
    const meta = await this.meta();
    return this.tx((db, me) => ({
      team: !!me && me.provider !== 'device' && (db.admins ?? []).includes(me.id),
      twoStep: !!me?.twoStep?.on,
      level: meta.aal,
    }));
  }

  async twoStepStart(): Promise<TwoStepSetup> {
    return this.tx((db, m) => {
      if (!m) throw new BackendError('not_signed_in');
      if (m.provider === 'device') throw new BackendError('forbidden');
      if (m.twoStep?.on) throw new BackendError('two_step_on');
      const secret = newTotpSecret();
      db.accounts[m.id].twoStep = { secret, on: false };
      return { factorId: `totp-${m.id}`, secret, uri: totpUri(secret, m.email || m.phone || m.displayName) };
    });
  }

  async twoStepConfirm(_factorId: string, code: string): Promise<void> {
    await this.tx((db, m) => {
      const t = m && db.accounts[m.id].twoStep;
      if (!t) throw new BackendError('not_signed_in');
      if (!totpMatches(t.secret, code)) throw new BackendError('code_invalid');
      t.on = true;
    });
    await this.setMeta({ aal: 'aal2', proofAt: Date.now() });
  }

  async twoStepCode(code: string): Promise<void> {
    await this.tx((_db, m) => {
      if (!m?.twoStep?.on) throw new BackendError('two_step_off');
      if (!totpMatches(m.twoStep.secret, code)) throw new BackendError('code_invalid');
    });
    await this.setMeta({ aal: 'aal2', proofAt: Date.now() });
  }

  async twoStepOff(code: string): Promise<void> {
    await this.twoStepCode(code);
    await this.tx((db, m) => {
      if (m) delete db.accounts[m.id].twoStep;
    });
  }

  async demoTwoStepCode(): Promise<string | undefined> {
    return this.tx((_db, m) => (m?.twoStep ? totp(m.twoStep.secret) : undefined));
  }

  // ── Profiles ──

  async listProfiles(): Promise<ProfileSummary[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const out: ProfileSummary[] = [];
      for (const p of Object.values(db.profiles)) {
        const a = LocalBackend.access(db, p.id, me.id);
        if (!a) continue;
        out.push({ id: p.id, name: p.name, age: p.age, ownerId: p.ownerId, access: a.owner ? 'owner' : (a.role as CollaboratorRole), level: a.level, updatedAt: p.updatedAt });
      }
      return out.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  async createProfile(input: { name: string; age?: number; intake?: Intake; data: Profile; consent?: number }): Promise<ChildRecord> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const data = clone(input.data);
      // The demonstration keeps the consent as the real server does (which also refuses a family's profile without it).
      const consent = input.consent && me.role !== 'pro' ? { userId: me.id, version: input.consent, at: Date.now() } : null;
      if (!(db.admins ?? []).includes(me.id) && changesBlocked(LocalBackend.billingFor(db, me.id).status)) throw new BackendError('payment_needed');
      if (me.role === 'pro') {
        // A professional prepares a child's profile before the family has an account: only once
        // accepted, and nothing is recorded or shared until the family decides (same as the real server).
        if (!LocalBackend.cleared(db, me.id)) throw new BackendError('pro_not_verified');
        data.settings.dataCollection = 'off';
        data.settings.shareStats = 'none';
      }
      // An agreement only counts with the family's own choice to share.
      if (data.settings.shareStats !== 'anonymous') delete data.settings.shareTerms;
      const rec: StoredProfile = {
        id: uid('p'),
        ownerId: me.id,
        name: input.name.trim(),
        age: input.age,
        intake: input.intake,
        data,
        version: 1,
        updatedAt: Date.now(),
        updatedBy: me.id,
      };
      db.profiles[rec.id] = rec;
      if (consent) (db.consents ??= []).push({ ...consent, profileId: rec.id });
      return clone(rec);
    });
  }

  async giveConsent(version: number): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      (db.consents ??= []).push({ userId: me.id, version, at: Date.now() });
    });
  }

  async exportMyData(): Promise<unknown> {
    await this.requireProof();
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      // A professional's profiles are hers to download only while her acceptance stands.
      const mine = new Set(Object.values(db.profiles).filter((p) => p.ownerId === me.id && LocalBackend.cleared(db, me.id)).map((p) => p.id));
      // The family's code is never in a professional's file.
      const board = (d: Profile) => (me.role === 'pro' ? LocalBackend.withoutCode(d) : d);
      const of = <T extends { profileId?: string }>(list: T[] | undefined) => (list ?? []).filter((x) => x.profileId && mine.has(x.profileId));
      return clone({
        exportedAt: new Date().toISOString(),
        format: 'daleth-aac/export-1',
        account: LocalBackend.public(me),
        consents: (db.consents ?? []).filter((c) => c.userId === me.id),
        children: Object.values(db.profiles).filter((p) => mine.has(p.id)).map((p) => ({ ...p, data: board(p.data) })),
        teams: db.members.filter((x) => mine.has(x.profileId) || x.userId === me.id),
        invitations: db.invitations.filter((i) => mine.has(i.profileId) || i.fromUserId === me.id || i.toUserId === me.id),
        proposals: db.proposals.filter((x) => mine.has(x.profileId) || x.authorId === me.id),
        history: of(db.history),
        devices: db.devices.filter((d) => mine.has(d.profileId) || d.userId === me.id),
        followUpDays: (db.usage ?? []).filter((u) => mine.has(u.profileId)).map((u) => u.data),
        // What she wrote about a child, with the child's words: only while she may still read that child's follow-up.
        observations: (db.observations ?? []).filter((o) => mine.has(o.profileId) || (o.createdBy === me.id && LocalBackend.canViewData(db, o.profileId, me))),
        boardCopies: of(db.snapshots).map((x) => ({ ...x, data: board(x.data) })),
        notices: db.notices.filter((n) => n.userId === me.id),
        verification: db.verifications[me.id] ?? null,
        materials: db.resources.filter((r) => r.ownerId === me.id),
        messagesToTheTeam: (db.feedback ?? []).filter((f) => f.userId === me.id),
        notIncluded: 'Photos and recordings: they are files, kept in the app.',
      });
    });
  }

  async getProfile(id: string): Promise<ChildRecord> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, id, me);
      const { connectionCode: _c, ...rec } = db.profiles[id];
      // The family's caregiver code is not sent to a professional.
      return LocalBackend.seesCode(db, id, me) ? clone(rec) : { ...clone(rec), data: LocalBackend.withoutCode(rec.data) };
    });
  }

  async profileVersion(id: string): Promise<number> {
    return this.tx((db, m) => {
      LocalBackend.requireAccess(db, id, LocalBackend.need(m));
      return db.profiles[id].version;
    });
  }

  async saveProfile(id: string, sent: Profile, baseVersion: number): Promise<SaveResult> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const a = LocalBackend.requireAccess(db, id, me);
      const p = db.profiles[id];
      const manager = a.owner || a.perms.manager;
      if (!manager && a.level < 3) throw new BackendError('forbidden');
      LocalBackend.requirePaid(db, id, me);
      const blind = !LocalBackend.seesCode(db, id, me);
      // Core-vocabulary positions change only through an approved proposal.
      if (!manager && JSON.stringify(sent.boards.core) !== JSON.stringify(p.data.boards.core)) throw new BackendError('core_protected');
      if (p.version !== baseVersion) {
        const { connectionCode: _c, ...rec } = p;
        return { ok: false, conflict: blind ? { ...clone(rec), data: LocalBackend.withoutCode(rec.data) } : clone(rec) };
      }
      // A professional does not hold the family's code: whatever she sends, the family's stays.
      if (!sent || typeof sent.settings !== 'object' || sent.settings === null || Array.isArray(sent.settings)) throw new BackendError('invalid');
      const data = clone(sent);
      if (blind && data.settings) {
        if (p.data.settings.pin !== undefined) data.settings.pin = p.data.settings.pin;
        else delete (data.settings as { pin?: string }).pin;
      }
      // What is recorded, what is shared and the caregiver code are the family's own decisions.
      const was = p.data.settings;
      const now = data.settings;
      const consentChanged =
        (now.dataCollection ?? 'off') !== (was.dataCollection ?? 'off') ||
        (now.shareStats ?? 'none') !== (was.shareStats ?? 'none') ||
        (now.shareTerms ?? 0) !== (was.shareTerms ?? 0);
      if (!manager && (consentChanged || (now.pin ?? '1234') !== (was.pin ?? '1234'))) throw new BackendError('consent_protected');
      // Recording and sharing: the family, signed in as itself. Not while a professional owns the
      // profile (whoever asks: the parents have not agreed yet), not from a linked tablet.
      if (consentChanged && (db.accounts[p.ownerId]?.role === 'pro' || me.provider === 'device' || a.role === 'device')) throw new BackendError('consent_protected');
      // The family stops sharing: what was counted for the team is erased at once.
      if (was.shareStats === 'anonymous' && now.shareStats !== 'anonymous') db.featureDays = (db.featureDays ?? []).filter((f) => f.profileId !== p.id);
      LocalBackend.snapshotBefore(db, p, data, me.id);
      // The names this save stopped using (the database's `media_dropped`): kept 30 days.
      const still = new Set(mediaNamesIn(data));
      for (const n of mediaNamesIn(p.data)) if (!still.has(n)) ((db.mediaDropped ??= {})[p.id] ??= {})[n] = Date.now();
      Object.assign(p, { data: clone(data), version: p.version + 1, updatedAt: Date.now(), updatedBy: me.id });
      return { ok: true, version: p.version };
    });
  }

  async deleteProfile(id: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      // The owner only, and for a professional only while the certificate is accepted (same as the real server).
      const p = db.profiles[id];
      if (!p || p.deletedAt || p.ownerId !== me.id || !LocalBackend.cleared(db, me.id)) throw new BackendError('forbidden');
    });
    await this.requireProof();
    await this.tx((db) => {
      // Into the bin: hidden from everybody, put back by the family within 30 days.
      const p = db.profiles[id];
      p.deletedAt = Date.now();
      delete p.connectionCode;
      db.pairings = db.pairings.filter((x) => x.profileId !== id);
      for (const inv of db.invitations) if (inv.profileId === id && inv.status === 'pending') inv.status = 'cancelled';
    });
  }

  /** Profiles in the bin for more than 30 days are erased for good (done at each look at the bin). */
  private static eraseOldBin(db: DB) {
    for (const p of Object.values(db.profiles)) {
      if (p.deletedAt && p.deletedAt < Date.now() - BIN_DAYS * 86_400_000) LocalBackend.erase(db, p.id);
    }
  }

  private static erase(db: DB, id: string) {
    delete db.profiles[id];
    const other = <T extends { profileId?: string }>(x: T) => x.profileId !== id;
    db.members = db.members.filter(other);
    db.invitations = db.invitations.filter(other);
    db.proposals = db.proposals.filter(other);
    db.history = db.history.filter(other);
    db.devices = db.devices.filter(other);
    db.usage = (db.usage ?? []).filter((u) => u.profileId !== id);
    db.observations = (db.observations ?? []).filter(other);
    db.snapshots = (db.snapshots ?? []).filter(other);
    if (db.media) delete db.media[id];
  }

  async listBin(): Promise<BinEntry[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.eraseOldBin(db);
      return Object.values(db.profiles)
        .filter((p) => p.deletedAt && p.ownerId === me.id && LocalBackend.cleared(db, me.id))
        .sort((a, b) => b.deletedAt! - a.deletedAt!)
        .map((p) => ({ id: p.id, name: p.name, deletedAt: p.deletedAt!, eraseAt: p.deletedAt! + BIN_DAYS * 86_400_000 }));
    });
  }

  async restoreProfile(id: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const p = db.profiles[id];
      if (!p?.deletedAt || p.ownerId !== me.id || !LocalBackend.cleared(db, me.id)) throw new BackendError('forbidden');
      delete p.deletedAt;
    });
  }

  // ── Copies of the board ──

  private static keepSnapshot(db: DB, p: StoredProfile, reason: Snapshot['reason']) {
    const list = (db.snapshots ??= []);
    list.push({ id: uid('s'), profileId: p.id, data: clone(p.data), version: p.version, reason, createdAt: Date.now(), words: wordCount(p.data) });
    const mine = list.filter((x) => x.profileId === p.id).sort((a, b) => b.createdAt - a.createdAt);
    const drop = new Set(mine.slice(10).map((x) => x.id));
    db.snapshots = list.filter((x) => !drop.has(x.id));
  }

  /** Before a save: once a week, and before a big change (as snapshot_before_change in the database). */
  private static snapshotBefore(db: DB, p: StoredProfile, next: Profile, _by: string) {
    const mine = (db.snapshots ?? []).filter((x) => x.profileId === p.id);
    const last = Math.max(0, ...mine.map((x) => x.createdAt));
    if (Date.now() - last > 7 * 86_400_000) return LocalBackend.keepSnapshot(db, p, 'weekly');
    const before = wordCount(p.data);
    const big = (before > 0 && wordCount(next) < before * 0.9) || Object.keys(next.boards ?? {}).length < Object.keys(p.data.boards ?? {}).length;
    const recent = mine.some((x) => x.reason === 'big_change' && Date.now() - x.createdAt < 3_600_000);
    if (big && !recent) LocalBackend.keepSnapshot(db, p, 'big_change');
  }

  async listSnapshots(profileId: string): Promise<Snapshot[]> {
    return this.tx((db, m) => {
      LocalBackend.requireManager(db, profileId, LocalBackend.need(m));
      return (db.snapshots ?? [])
        .filter((x) => x.profileId === profileId)
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(({ id, createdAt, reason, version, words }) => ({ id, createdAt, reason, version, words }));
    });
  }

  async takeSnapshot(profileId: string): Promise<void> {
    await this.tx((db, m) => {
      LocalBackend.requireManager(db, profileId, LocalBackend.need(m));
      LocalBackend.requirePaid(db, profileId, LocalBackend.need(m));
      LocalBackend.keepSnapshot(db, db.profiles[profileId], 'manual');
    });
  }

  async restoreSnapshot(snapshotId: string): Promise<number> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const snap = (db.snapshots ?? []).find((x) => x.id === snapshotId);
      if (!snap) throw new BackendError('forbidden');
      LocalBackend.requireManager(db, snap.profileId, me);
      LocalBackend.requirePaid(db, snap.profileId, me);
      const p = db.profiles[snap.profileId];
      LocalBackend.keepSnapshot(db, p, 'before_restore');
      const d = clone(snap.data);
      // The family's own choices stay as they are now.
      const now = p.data.settings;
      d.settings = { ...d.settings, dataCollection: now.dataCollection, shareStats: now.shareStats, shareTerms: now.shareTerms, pin: now.pin };
      Object.assign(p, { data: d, version: p.version + 1, updatedAt: Date.now(), updatedBy: me.id });
      db.history.push({ id: uid('h'), profileId: p.id, actorId: me.id, actorName: memberName(me), summary: `restore:${new Date(snap.createdAt).toISOString()}`, ops: [], inverse: [], createdAt: Date.now() });
      return p.version;
    });
  }

  async updateChild(id: string, input: { name: string; age?: number | null }): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (!LocalBackend.ownsSignedIn(db, id, me)) throw new BackendError('forbidden');
      const name = input.name.trim().replace(/\s+/g, ' ');
      if (!name || name.length > 60) throw new BackendError('invalid');
      const age = input.age ?? undefined;
      if (age !== undefined && (age < 0 || age > 30 || !Number.isInteger(age))) throw new BackendError('invalid');
      // A new version: the family's other devices take the new name at their next look.
      const rec = db.profiles[id];
      Object.assign(rec, { name, age, version: rec.version + 1, updatedAt: Date.now() });
      for (const inv of db.invitations) if (inv.profileId === id && inv.status === 'pending') inv.childName = name;
    });
  }

  async myAccess(profileId: string) {
    return this.tx((db, m) => {
      const a = LocalBackend.access(db, profileId, LocalBackend.need(m).id);
      return a ? clone(a) : null;
    });
  }

  // ── Team ──

  async listMembers(profileId: string): Promise<Membership[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      // The addresses only for the family, the team's managers and each person their own (as list_members).
      const manager = LocalBackend.runsTeam(db, profileId, me);
      return clone(db.members.filter((x) => x.profileId === profileId)).map((x) => ({
        ...(manager || x.userId === me.id ? x : { ...x, email: undefined }),
        // On the team, but cannot open the board yet (a therapist or teacher without a professional account).
        waiting: (x.status === 'active' && !LocalBackend.memberCleared(db, x.userId, x.role)) || undefined,
      }));
    });
  }

  async updateMember(profileId: string, userId: string, patch: { level?: AccessLevel; perms?: PermissionSet; role?: CollaboratorRole; expiresAt?: number | null }): Promise<void> {
    const fresh = Date.now() - (await this.meta()).proofAt <= PROOF_TTL;
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireTeam(db, profileId, me);
      // Nobody changes their own access; a tablet gets no rights here (it is removed from Devices).
      if (userId === me.id) throw new BackendError('forbidden');
      const x = db.members.find((y) => y.profileId === profileId && y.userId === userId);
      if (!x) throw new BackendError('not_found');
      if (x.role === 'device') throw new BackendError('forbidden');
      // "Acts as a parent", and anyone who does: the parent who owns the profile only (update_member).
      const boss = LocalBackend.ownsSignedIn(db, profileId, me) && me.role !== 'pro';
      const was = !!x.perms.manager;
      const now = patch.perms ? !!patch.perms.manager : was;
      if ((was || now) && !boss) throw new BackendError('forbidden');
      if (now !== was) {
        if (!fresh) throw new BackendError('proof_needed');
        if (now && !LocalBackend.familyPerson(db, userId)) throw new BackendError('invalid');
      }
      let role: CollaboratorRole;
      let level: AccessLevel;
      let perms: PermissionSet;
      if (now) {
        role = 'parent';
        level = 3;
        perms = { ...preset('parent').perms, viewData: true };
      } else {
        role = patch.role ?? (x.role === 'parent' ? 'family' : x.role);
        if (!TEAM_ROLES.includes(role)) throw new BackendError('invalid');
        level = patch.level ?? x.level;
        perms = { ...(patch.perms ?? x.perms), manager: false, ...(was ? { changeAccess: false, invite: false, manageDevices: false } : {}) };
      }
      if (role !== x.role) LocalBackend.checkJoin(db, userId, role);
      Object.assign(x, { role, level, perms });
      // No longer a parent: an offer of the profile made to them ends.
      if (was && !now)
        for (const i of db.invitations) if (i.profileId === profileId && i.status === 'pending' && i.direction === 'invite' && i.role === 'parent' && i.toUserId === userId) i.status = 'cancelled';
      if (now) x.expiresAt = undefined;
      else if (patch.expiresAt !== undefined) x.expiresAt = patch.expiresAt ?? undefined;
      LocalBackend.notify(db, userId, 'access', `Vos droits sur le profil de ${db.profiles[profileId].name} ont changé.`, { profileId });
    });
  }

  async revokeMember(profileId: string, userId: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireTeam(db, profileId, me);
      const x = db.members.find((y) => y.profileId === profileId && y.userId === userId);
      if (!x) throw new BackendError('not_found');
      // A co-parent does not remove another parent: the owner does.
      if (LocalBackend.actsAsParent(x) && !LocalBackend.ownsSignedIn(db, profileId, me)) throw new BackendError('forbidden');
      LocalBackend.removeFromTeam(db, profileId, userId);
      LocalBackend.notify(db, userId, 'access', `Votre accès au profil de ${db.profiles[profileId].name} a été retiré.`, { profileId });
    });
  }

  async invite(profileId: string, input: { email?: string; name?: string; role: CollaboratorRole; level: AccessLevel; perms: PermissionSet }): Promise<Invitation> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const a = LocalBackend.requireAccess(db, profileId, me);
      if (me.provider === 'device' || a.role === 'device') throw new BackendError('forbidden');
      if (!(a.owner || a.perms.invite || a.perms.manager)) throw new BackendError('forbidden');
      // Someone who does not receive the family's code invites colleagues only.
      if (!a.owner && !LocalBackend.seesCode(db, profileId, me) && input.role !== 'therapist' && input.role !== 'teacher') throw new BackendError('forbidden');
      // "parent" is written by the owner only (how a professional hands a profile to the parents).
      if (!(input.role === 'parent' || TEAM_ROLES.includes(input.role))) throw new BackendError('invalid');
      if (input.role !== 'parent') LocalBackend.requirePaid(db, profileId, me);
      // A family's second parent is made from the Team page ("Acts as a parent"), not invited as one.
      if (input.role === 'parent' && !(a.owner && db.accounts[db.profiles[profileId].ownerId]?.role === 'pro')) throw new BackendError('forbidden');
      // Someone who may only invite gives at most what they hold, and never the family's own rights.
      const boss = a.owner || a.perms.manager;
      const level = boss ? input.level : (Math.min(input.level, a.level) as AccessLevel);
      const perms: PermissionSet = boss
        ? { ...input.perms, manager: false }
        : {
            createMaterials: input.perms.createMaterials && a.perms.createMaterials,
            proposeVocabulary: input.perms.proposeVocabulary && a.perms.proposeVocabulary,
            viewData: !!input.perms.viewData && !!a.perms.viewData,
            changeAccess: false,
            invite: false,
            manageDevices: false,
            manager: false,
          };
      const email = normEmail(input.email);
      const to = email ? LocalBackend.findAccount(db, { email }) : undefined;
      // A therapist or a teacher is a professional account: a family's address could never accept.
      if ((input.role === 'therapist' || input.role === 'teacher') && to?.verified && to.role !== 'pro') throw new BackendError('pro_account_needed');
      const inv: Invitation = {
        id: uid('i'),
        direction: 'invite',
        profileId,
        childName: db.profiles[profileId].name,
        fromUserId: me.id,
        fromName: memberName(me),
        email,
        toUserId: to?.verified ? to.id : undefined,
        name: input.name?.trim() || undefined,
        code: friendlyCode(),
        role: input.role,
        level,
        perms,
        status: 'pending',
        createdAt: Date.now(),
      };
      db.invitations.push(inv);
      LocalBackend.notify(db, inv.toUserId, 'invitation', `${inv.fromName} vous invite à rejoindre l’équipe de ${inv.childName}.`, { refId: inv.id });
      return clone(inv);
    });
  }

  async profileInvitations(profileId: string): Promise<Invitation[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAccess(db, profileId, LocalBackend.need(m));
      return clone(db.invitations.filter((i) => i.profileId === profileId));
    });
  }

  async myInvitations(): Promise<{ received: Invitation[]; sent: Invitation[] }> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const mine = (i: Invitation) => i.direction === 'invite' && (i.toUserId === me.id || (!!me.email && i.email === me.email));
      return {
        received: clone(db.invitations.filter(mine)),
        sent: clone(db.invitations.filter((i) => i.direction === 'request' && i.fromUserId === me.id)),
      };
    });
  }

  private static join(db: DB, inv: Invitation, userId: string, grant?: { level: AccessLevel; perms: PermissionSet }) {
    // A professional joins a child's team only once the app's team accepted the certificate.
    if (!LocalBackend.cleared(db, userId)) throw new BackendError('pro_not_verified');
    const acc = db.accounts[userId];
    // A tablet joins with a code made for it, never with an invitation.
    if (inv.role === 'device') throw new BackendError('forbidden');
    if (LocalBackend.takeFromParent(db, inv, userId)) return;
    // "parent" otherwise: only a professional's hand-over to a family's account.
    const owner = db.profiles[inv.profileId] ? db.accounts[db.profiles[inv.profileId].ownerId] : undefined;
    if (inv.role === 'parent' && !(owner?.role === 'pro' && owner.id === inv.fromUserId && LocalBackend.familyPerson(db, userId) && userId !== owner.id)) throw new BackendError('forbidden');
    if (inv.role !== 'parent') LocalBackend.checkJoin(db, userId, inv.role);
    if (inv.role !== 'parent') LocalBackend.requirePaid(db, inv.profileId, db.accounts[userId]);
    // Someone who acts as a parent is changed by the owner only: no invitation or request left waiting rewrites their place.
    if (LocalBackend.actsAsParent(db.members.find((x) => x.profileId === inv.profileId && x.userId === userId))) throw new BackendError('already_member');
    // In: their other requests for this child end (one could be approved later with other rights).
    for (const o of db.invitations)
      if (o !== inv && o.profileId === inv.profileId && o.status === 'pending' && o.direction === 'request' && o.fromUserId === userId) o.status = 'cancelled';
    // A parent accepts the "parent" invitation written by the professional who created the
    // profile: the parent becomes the owner, the professional stays on the team (same as the real server).
    const p = db.profiles[inv.profileId];
    const was = p ? db.accounts[p.ownerId] : undefined;
    if (p && was && inv.direction === 'invite' && inv.role === 'parent' && inv.fromUserId === was.id && was.role === 'pro' && acc?.role === 'parent' && acc.provider !== 'device' && acc.id !== was.id) {
      p.ownerId = userId;
      // The caregiver code becomes "not chosen yet": the family chooses its own.
      if (p.data?.settings) p.data.settings.pin = '1234';
      p.version += 1;
      p.updatedAt = Date.now();
      db.members = db.members.filter((x) => !(x.profileId === p.id && (x.userId === userId || x.userId === was.id)));
      if (LocalBackend.cleared(db, was.id)) {
        db.members.push({
          profileId: p.id,
          userId: was.id,
          displayName: memberName(was),
          email: was.email,
          role: 'therapist',
          level: 3,
          perms: { createMaterials: true, proposeVocabulary: true, changeAccess: false, invite: false, manageDevices: false, manager: false, viewData: false },
          status: 'active',
          createdAt: Date.now(),
        });
      }
      // The family starts with a team it knows: what the professional had set up as owner stops
      // here (codes to link a tablet, invitations and requests still waiting, the tablets she
      // linked), and nobody keeps a right that is the family's.
      db.pairings = db.pairings.filter((c) => c.profileId !== p.id);
      for (const other of db.invitations) if (other.profileId === p.id && other.status === 'pending' && other.id !== inv.id) other.status = 'cancelled';
      for (const x of db.members) {
        if (x.profileId !== p.id) continue;
        if (x.role === 'device') {
          x.status = 'revoked';
          for (const d of db.devices) if (d.profileId === p.id && d.userId === x.userId) d.revoked = true;
        }
        x.perms = { ...x.perms, ...NO_FAMILY_RIGHTS };
      }
      inv.status = 'accepted';
      inv.toUserId = userId;
      // The parents are told who is on the team they now run.
      const team = db.members
        .filter((x) => x.profileId === p.id && x.status === 'active')
        .sort((x, y) => x.createdAt - y.createdAt)
        .map((x) => x.displayName)
        .join(', ');
      const mine = acc?.prefs?.uiLang ?? 'fr';
      const child = inv.childName;
      LocalBackend.notify(
        db,
        userId,
        'access',
        team
          ? mine === 'en'
            ? `You are now the parent in charge of ${child}'s profile. On the team: ${team}. You decide their rights in Settings → Team.`
            : mine === 'ar'
              ? `أنت الآن ولي الأمر المسؤول عن ملف ${child}. في الفريق: ${team}. تحدّد صلاحياتهم من الإعدادات ← الفريق.`
              : `Vous êtes maintenant le parent responsable du profil de ${child}. Dans son équipe : ${team}. Vous décidez de leurs droits dans Réglages → Équipe.`
          : mine === 'en'
            ? `You are now the parent in charge of ${child}'s profile. Nobody else is on the team.`
            : mine === 'ar'
              ? `أنت الآن ولي الأمر المسؤول عن ملف ${child}. لا أحد غيرك في الفريق.`
              : `Vous êtes maintenant le parent responsable du profil de ${child}. Personne d’autre n’est dans son équipe.`,
        { profileId: p.id },
      );
      const lang = was.prefs?.uiLang ?? 'fr';
      const who = memberName(acc);
      LocalBackend.notify(
        db,
        was.id,
        'access',
        lang === 'en'
          ? `${who} is now the parent in charge of ${inv.childName}'s profile. You stay on the team.`
          : lang === 'ar'
            ? `${who} هو الآن ولي الأمر المسؤول عن ملف ${inv.childName}. تبقى ضمن الفريق.`
            : `${who} est maintenant le parent responsable du profil de ${inv.childName}. Vous restez dans son équipe.`,
        { profileId: p.id },
      );
      return;
    }
    // An access with an end date keeps it: answering an invitation that was already waiting is
    // not a way to stay longer. An invitation written after the access ended is a new one.
    const had = db.members.find((x) => x.profileId === inv.profileId && x.userId === userId);
    const expiresAt = had?.status === 'active' && had.expiresAt && had.expiresAt > inv.createdAt ? had.expiresAt : undefined;
    db.members = db.members.filter((x) => x !== had);
    db.members.push({
      profileId: inv.profileId,
      userId,
      displayName: inv.direction === 'invite' ? inv.name || memberName(acc) : memberName(acc),
      email: acc?.email,
      role: inv.role,
      level: grant?.level ?? inv.level,
      // Joining never makes someone act as a parent (that is the owner's switch, afterwards).
      perms: { ...(grant?.perms ?? inv.perms), manager: false },
      status: 'active',
      expiresAt,
      createdAt: had?.createdAt ?? Date.now(),
    });
    inv.status = 'accepted';
  }

  /**
   * The parent in charge handed the child to the other parent (offerProfile): the same family, so
   * the team, the code and the family's choices stay; the two swap places (take_profile_from_parent).
   */
  private static takeFromParent(db: DB, inv: Invitation, userId: string): boolean {
    const p = db.profiles[inv.profileId];
    if (!p || p.deletedAt || inv.direction !== 'invite' || inv.role !== 'parent' || inv.fromUserId !== p.ownerId || db.accounts[p.ownerId]?.role === 'pro') return false;
    const me = db.members.find((x) => x.profileId === p.id && x.userId === userId);
    // Only the parent it was offered to (another co-parent can read its code).
    if (userId === p.ownerId || inv.toUserId !== userId || !LocalBackend.familyPerson(db, userId) || !LocalBackend.actsAsParent(me)) throw new BackendError('forbidden');
    // The parent's consent first (as consent_on_takeover).
    const c = (db.consents ?? []).find((x) => x.userId === userId && !x.profileId && Date.now() - x.at < 24 * 3600 * 1000);
    if (!c) throw new BackendError('consent_needed');
    c.profileId = p.id;
    const was = db.accounts[p.ownerId];
    p.ownerId = userId;
    p.version += 1;
    p.updatedAt = Date.now();
    db.members = db.members.filter((x) => !(x.profileId === p.id && (x.userId === userId || x.userId === was?.id)));
    if (was)
      db.members.push({
        profileId: p.id,
        userId: was.id,
        displayName: memberName(was),
        email: was.email,
        role: 'parent',
        level: 3,
        perms: { ...preset('parent').perms, viewData: true },
        status: 'active',
        createdAt: Date.now(),
      });
    inv.status = 'accepted';
    inv.toUserId = userId;
    const who = memberName(db.accounts[userId]);
    const lang = was?.prefs?.uiLang ?? 'fr';
    LocalBackend.notify(
      db,
      was?.id,
      'access',
      lang === 'en'
        ? `${who} is now the parent in charge of ${inv.childName}'s profile. You stay on the team.`
        : lang === 'ar'
          ? `${who} هو الآن ولي الأمر المسؤول عن ملف ${inv.childName}. تبقى ضمن الفريق.`
          : `${who} est maintenant le parent responsable du profil de ${inv.childName}. Vous restez dans son équipe.`,
      { profileId: p.id },
    );
    return true;
  }

  async respondInvitation(id: string, accept: boolean): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      // A person joins a team; a child's tablet is linked with its own kind of code.
      if (me.provider === 'device') throw new BackendError('forbidden');
      const inv = db.invitations.find((i) => i.id === id && i.status === 'pending');
      if (!inv) throw new BackendError('not_found');
      if (inv.direction === 'request') {
        LocalBackend.requireTeam(db, inv.profileId, me);
        // The family accepts a request through approveRequest (where it chooses the rights).
        if (accept) throw new BackendError('forbidden');
        inv.status = 'declined';
        LocalBackend.notify(db, inv.fromUserId, 'access', accept ? `Votre demande pour ${inv.childName} a été acceptée.` : `Votre demande pour ${inv.childName} a été refusée.`, { profileId: inv.profileId });
        return;
      }
      // Nobody answers an invitation they wrote themselves.
      if (inv.fromUserId === me.id) throw new BackendError('forbidden');
      if (!(inv.toUserId === me.id || (me.email && inv.email === me.email))) throw new BackendError('forbidden');
      if (accept) LocalBackend.join(db, inv, me.id);
      else inv.status = 'declined';
      LocalBackend.notify(db, inv.fromUserId, 'access', `${memberName(me)} a ${accept ? 'accepté' : 'refusé'} l’invitation pour ${inv.childName}.`, { profileId: inv.profileId });
    });
  }

  async acceptInvitationCode(code: string): Promise<Invitation> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      const inv = db.invitations.find((i) => i.direction === 'invite' && i.status === 'pending' && i.code === code.toUpperCase().replace(/[^A-Z0-9]/g, ''));
      if (!inv) throw new BackendError('code_invalid');
      // Nobody accepts an invitation they wrote themselves.
      if (inv.fromUserId === me.id) throw new BackendError('forbidden');
      LocalBackend.join(db, inv, me.id);
      LocalBackend.notify(db, inv.fromUserId, 'access', `${memberName(me)} a rejoint l’équipe de ${inv.childName}.`, { profileId: inv.profileId });
      return clone(inv);
    });
  }

  async cancelInvitation(id: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const inv = db.invitations.find((i) => i.id === id);
      if (!inv) throw new BackendError('not_found');
      if (me.provider === 'device') throw new BackendError('forbidden');
      if (!(inv.fromUserId === me.id && inv.status === 'pending')) LocalBackend.requireTeam(db, inv.profileId, me);
      if (inv.status === 'accepted') {
        const joined = inv.direction === 'request' ? inv.fromUserId : inv.toUserId;
        // The invitation by which the parents took the profile over is not a way to remove them.
        if (joined && db.profiles[inv.profileId]?.ownerId === joined) throw new BackendError('forbidden');
        // …nor a way for a co-parent to remove another parent.
        const x = db.members.find((y) => y.profileId === inv.profileId && y.userId === joined);
        if (LocalBackend.actsAsParent(x) && !LocalBackend.ownsSignedIn(db, inv.profileId, me)) throw new BackendError('forbidden');
        if (joined && db.members.some((y) => y.profileId === inv.profileId && y.userId === joined && y.status === 'active')) {
          LocalBackend.removeFromTeam(db, inv.profileId, joined);
          LocalBackend.notify(db, joined, 'access', `Votre accès au profil de ${inv.childName} a été retiré.`, { profileId: inv.profileId });
        }
      }
      inv.status = 'cancelled';
    });
  }

  async resendInvitation(id: string): Promise<Invitation> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const inv = db.invitations.find((i) => i.id === id && i.status === 'pending');
      if (!inv) throw new BackendError('not_found');
      LocalBackend.requireTeam(db, inv.profileId, me);
      inv.createdAt = Date.now();
      LocalBackend.notify(db, inv.toUserId, 'invitation', `Rappel : ${inv.fromName} vous invite à rejoindre l’équipe de ${inv.childName}.`, { refId: inv.id });
      return clone(inv);
    });
  }

  async connectionCode(profileId: string, renew = false): Promise<string> {
    return this.tx((db, m) => {
      LocalBackend.requireTeam(db, profileId, LocalBackend.need(m));
      const p = db.profiles[profileId];
      if (!p.connectionCode || renew) p.connectionCode = friendlyCode();
      return p.connectionCode;
    });
  }

  async requestConnection(code: string, input: { role: CollaboratorRole; level: AccessLevel; perms: PermissionSet; message?: string }): Promise<Invitation> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      // A request asks to join as a member of the team: never as a parent or a tablet.
      if (!TEAM_ROLES.includes(input.role)) throw new BackendError('invalid');
      const p = Object.values(db.profiles).find((x) => x.connectionCode && x.connectionCode === code.trim().toUpperCase());
      if (!p) throw new BackendError('code_invalid');
      if ((input.role === 'therapist' || input.role === 'teacher') && me.role !== 'pro') throw new BackendError('pro_account_needed');
      if (LocalBackend.access(db, p.id, me.id)) throw new BackendError('already_member');
      LocalBackend.requirePaid(db, p.id, me);
      if (!LocalBackend.cleared(db, me.id)) throw new BackendError('pro_not_verified');
      const inv: Invitation = {
        id: uid('i'),
        direction: 'request',
        profileId: p.id,
        childName: p.name,
        fromUserId: me.id,
        fromName: memberName(me),
        email: me.email,
        code: friendlyCode(),
        role: input.role,
        level: input.level,
        // A request never carries the family's own rights.
        perms: { ...input.perms, manager: false, invite: false, manageDevices: false, changeAccess: false },
        message: input.message?.trim() || undefined,
        status: 'pending',
        createdAt: Date.now(),
      };
      db.invitations.push(inv);
      for (const id of LocalBackend.managers(db, p.id))
        LocalBackend.notify(db, id, 'request', `${inv.fromName} demande à rejoindre l’équipe de ${p.name}.`, { profileId: p.id, refId: inv.id });
      return clone(inv);
    });
  }

  async approveRequest(id: string, grant: { level: AccessLevel; perms: PermissionSet }): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const inv = db.invitations.find((i) => i.id === id && i.direction === 'request' && i.status === 'pending');
      if (!inv) throw new BackendError('not_found');
      LocalBackend.requireTeam(db, inv.profileId, me);
      // Approving a request never makes the person a parent or a tablet, whatever was sent.
      if (!TEAM_ROLES.includes(inv.role)) inv.role = 'other';
      LocalBackend.join(db, inv, inv.fromUserId, { level: grant.level, perms: { ...grant.perms, manager: false } });
      LocalBackend.notify(db, inv.fromUserId, 'access', `Votre demande pour ${inv.childName} a été acceptée.`, { profileId: inv.profileId });
    });
  }

  async askAgain(id: string): Promise<Invitation> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      const old = db.invitations.find((i) => i.id === id && i.direction === 'request' && i.fromUserId === me.id && i.status === 'declined');
      const p = old && db.profiles[old.profileId];
      if (!old || !p || p.deletedAt) throw new BackendError('not_found');
      if (LocalBackend.access(db, p.id, me.id)) throw new BackendError('already_member');
      const mine = db.invitations.filter((i) => i.direction === 'request' && i.profileId === p.id && i.fromUserId === me.id);
      // A week after the last one at the earliest; after three requests in six months, no more.
      if (mine.some((i) => i.status === 'pending' || Date.now() - i.createdAt < 7 * DAY_MS)) throw new BackendError('ask_later');
      if (mine.filter((i) => Date.now() - i.createdAt < 180 * DAY_MS).length >= 3) throw new BackendError('refused_often');
      if ((old.role === 'therapist' || old.role === 'teacher') && me.role !== 'pro') throw new BackendError('pro_account_needed');
      if (!LocalBackend.cleared(db, me.id)) throw new BackendError('pro_not_verified');
      const inv: Invitation = {
        ...clone(old),
        id: uid('i'),
        childName: p.name,
        fromName: memberName(me),
        code: friendlyCode(),
        role: TEAM_ROLES.includes(old.role) ? old.role : 'other',
        perms: { ...old.perms, manager: false, invite: false, manageDevices: false, changeAccess: false },
        status: 'pending',
        createdAt: Date.now(),
      };
      db.invitations.push(inv);
      for (const uid_ of LocalBackend.managers(db, p.id))
        LocalBackend.notify(db, uid_, 'request', `${inv.fromName} demande à rejoindre l’équipe de ${p.name}.`, { profileId: p.id, refId: inv.id });
      return clone(inv);
    });
  }

  async leaveTeam(profileId: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device' || db.profiles[profileId]?.ownerId === me.id) throw new BackendError('forbidden');
      const x = db.members.find((y) => y.profileId === profileId && y.userId === me.id && y.status === 'active' && y.role !== 'device');
      if (!x) throw new BackendError('not_found');
      const child = db.profiles[profileId]?.name ?? '';
      LocalBackend.removeFromTeam(db, profileId, me.id);
      const who = memberName(me);
      for (const id of LocalBackend.managers(db, profileId)) {
        if (id === me.id) continue;
        const lang = db.accounts[id]?.prefs?.uiLang ?? 'fr';
        LocalBackend.notify(db, id, 'access', lang === 'en' ? `${who} left ${child}'s team.` : lang === 'ar' ? `${who} غادر فريق ${child}.` : `${who} a quitté l’équipe de ${child}.`, { profileId });
      }
    });
  }

  async offerProfile(profileId: string, userId: string): Promise<Invitation> {
    await this.requireProof();
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (!LocalBackend.ownsSignedIn(db, profileId, me) || me.role === 'pro') throw new BackendError('forbidden');
      const x = db.members.find((y) => y.profileId === profileId && y.userId === userId);
      if (userId === me.id || !LocalBackend.familyPerson(db, userId) || !LocalBackend.actsAsParent(x)) throw new BackendError('invalid');
      for (const i of db.invitations) if (i.profileId === profileId && i.status === 'pending' && i.direction === 'invite' && i.role === 'parent') i.status = 'cancelled';
      const child = db.profiles[profileId].name;
      const inv: Invitation = {
        id: uid('i'),
        direction: 'invite',
        profileId,
        childName: child,
        fromUserId: me.id,
        fromName: memberName(me),
        email: db.accounts[userId]?.email,
        toUserId: userId,
        code: friendlyCode(),
        role: 'parent',
        level: 3,
        perms: { ...preset('parent').perms, viewData: true },
        status: 'pending',
        createdAt: Date.now(),
      };
      db.invitations.push(inv);
      const lang = db.accounts[userId]?.prefs?.uiLang ?? 'fr';
      LocalBackend.notify(
        db,
        userId,
        'invitation',
        lang === 'en'
          ? `${inv.fromName} asks you to become the parent in charge of ${child}'s profile.`
          : lang === 'ar'
            ? `${inv.fromName} يقترح عليك أن تصبح ولي الأمر المسؤول عن ملف ${child}.`
            : `${inv.fromName} vous propose de devenir le parent responsable du profil de ${child}.`,
        { profileId, refId: inv.id },
      );
      return clone(inv);
    });
  }

  // ── Proposals ──

  async listProposals(filter: { profileId: string } | { mine: true }): Promise<Proposal[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const list =
        'mine' in filter
          ? db.proposals.filter((p) => p.authorId === me.id)
          : (LocalBackend.requireAccess(db, filter.profileId, me), db.proposals.filter((p) => p.profileId === filter.profileId));
      return clone(list.sort((a, b) => b.createdAt - a.createdAt));
    });
  }

  async createProposal(profileId: string, input: { title: string; reason?: string; ops: Op[]; baseVersion: number }): Promise<Proposal> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const a = LocalBackend.requireAccess(db, profileId, me);
      if (!a.owner && a.level < 2 && !a.perms.manager) throw new BackendError('forbidden');
      const prop: Proposal = {
        id: uid('r'),
        profileId,
        childName: db.profiles[profileId].name,
        authorId: me.id,
        authorName: memberName(me),
        authorRole: a.owner ? 'parent' : (a.role as CollaboratorRole),
        title: input.title.trim(),
        reason: input.reason?.trim() || undefined,
        ops: clone(input.ops),
        baseVersion: input.baseVersion,
        status: 'pending',
        createdAt: Date.now(),
      };
      db.proposals.push(prop);
      for (const id of LocalBackend.managers(db, profileId))
        if (id !== me.id) LocalBackend.notify(db, id, 'proposal', `${prop.authorName} propose : ${prop.title}`, { profileId, refId: prop.id });
      return clone(prop);
    });
  }

  async updateProposal(id: string, input: { title?: string; reason?: string; ops: Op[]; baseVersion: number }): Promise<Proposal> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const prop = db.proposals.find((p) => p.id === id);
      if (!prop || prop.authorId !== me.id) throw new BackendError('forbidden');
      Object.assign(prop, {
        title: input.title?.trim() || prop.title,
        reason: input.reason?.trim() || prop.reason,
        ops: clone(input.ops),
        baseVersion: input.baseVersion,
        status: 'pending',
        decisionNote: undefined,
      });
      for (const uidm of LocalBackend.managers(db, prop.profileId))
        LocalBackend.notify(db, uidm, 'proposal', `${prop.authorName} a révisé : ${prop.title}`, { profileId: prop.profileId, refId: prop.id });
      return clone(prop);
    });
  }

  async setProposalStatus(id: string, status: ProposalStatus, note?: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const prop = db.proposals.find((p) => p.id === id);
      if (!prop) throw new BackendError('not_found');
      if (status === 'withdrawn') {
        if (prop.authorId !== me.id) throw new BackendError('forbidden');
      } else LocalBackend.requireManager(db, prop.profileId, me);
      Object.assign(prop, { status, decisionNote: note?.trim() || undefined, decidedAt: Date.now(), decidedBy: me.id });
      const text =
        status === 'approved'
          ? `Proposition acceptée : ${prop.title}`
          : status === 'declined'
            ? `Proposition refusée : ${prop.title}`
            : status === 'revision'
              ? `Révision demandée : ${prop.title}`
              : '';
      if (text) LocalBackend.notify(db, prop.authorId, status === 'revision' ? 'revision' : 'decision', text, { profileId: prop.profileId, refId: prop.id });
    });
  }

  // ── History ──

  async listHistory(profileId: string): Promise<HistoryEntry[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAccess(db, profileId, LocalBackend.need(m));
      return clone(db.history.filter((h) => h.profileId === profileId).sort((a, b) => b.createdAt - a.createdAt));
    });
  }

  async addHistory(entry: Omit<HistoryEntry, 'id' | 'createdAt' | 'actorId' | 'actorName'>): Promise<HistoryEntry> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, entry.profileId, me);
      const h: HistoryEntry = { ...clone(entry), id: uid('h'), actorId: me.id, actorName: memberName(me), createdAt: Date.now() };
      db.history.push(h);
      return clone(h);
    });
  }

  async markUndone(id: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const h = db.history.find((x) => x.id === id);
      if (!h) throw new BackendError('not_found');
      LocalBackend.requireManager(db, h.profileId, me);
      h.undoneAt = Date.now();
    });
  }

  // ── Devices ──

  async listDevices(profileId: string): Promise<Device[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      const all = LocalBackend.managesDevices(db, profileId, me);
      const list = db.devices.filter((d) => d.profileId === profileId && (all || d.userId === me.id));
      return clone(list);
    });
  }

  async registerDevice(profileId: string, input: { id: string; name: string; kind: Device['kind']; platform: string; appVersion?: string }): Promise<Device> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      let d = db.devices.find((x) => x.id === input.id && x.profileId === profileId);
      if (d?.revoked) throw new BackendError('device_revoked');
      if (!d) {
        d = { ...input, profileId, userId: me.id, pendingChanges: 0, revoked: false, createdAt: Date.now() };
        db.devices.push(d);
      } else {
        // Its name and kind stay as they were given. A device another account used passes to the
        // person signing in on it; a child's tablet is never taken over, and a tablet takes none.
        const tablet = (id: string) => db.members.some((x) => x.profileId === profileId && x.userId === id && x.role === 'device');
        const takes = d.userId === me.id || LocalBackend.runsTeam(db, profileId, me) || (me.provider !== 'device' && !tablet(d.userId) && !tablet(me.id));
        Object.assign(d, { platform: input.platform, appVersion: input.appVersion, ...(takes ? { userId: me.id } : {}) });
      }
      return clone(d);
    });
  }

  async reportSync(profileId: string, deviceId: string, info: { synced?: boolean; backedUp?: boolean; pendingChanges?: number }): Promise<void> {
    await this.tx((db) => {
      const d = db.devices.find((x) => x.id === deviceId && x.profileId === profileId);
      if (!d) return;
      if (d.revoked) throw new BackendError('device_revoked');
      if (info.synced) d.lastSyncedAt = Date.now();
      if (info.backedUp) d.lastBackupAt = Date.now();
      if (info.pendingChanges !== undefined) d.pendingChanges = info.pendingChanges;
    });
  }

  async revokeDevice(profileId: string, deviceId: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (!LocalBackend.managesDevices(db, profileId, me)) throw new BackendError('forbidden');
      const d = db.devices.find((x) => x.id === deviceId && x.profileId === profileId);
      if (!d) throw new BackendError('not_found');
      const tablet = db.members.some((x) => x.profileId === profileId && x.userId === d.userId && x.role === 'device');
      // A linked tablet only removes other tablets, never a person's own phone or computer.
      // A person's own phone or computer: that person, or the parent who owns the profile.
      if (!tablet && !(LocalBackend.runsTeam(db, profileId, me) && (d.userId === me.id || LocalBackend.ownsSignedIn(db, profileId, me)))) throw new BackendError('forbidden');
      d.revoked = true;
      // A device linked with a pairing code has its own access: it ends too, with the codes it made.
      if (tablet) LocalBackend.removeFromTeam(db, profileId, d.userId);
    });
  }

  async createPairingCode(profileId: string, access: 'full' | 'use'): Promise<{ code: string; expiresAt: number }> {
    if (access === 'full') await this.requireProof();
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      // Linking stays the family's (a tablet linked by a member could outlive the member's access).
      LocalBackend.requireManager(db, profileId, me);
      // A full-access code is made by the family, signed in as itself; a tablet makes "use only" codes.
      if (access === 'full') LocalBackend.requireTeam(db, profileId, me);
      // A tablet receives the family's code: a professional on the family's team links none.
      if (!LocalBackend.seesCode(db, profileId, me) && db.profiles[profileId].ownerId !== me.id) throw new BackendError('forbidden');
      LocalBackend.requirePaid(db, profileId, me);
      const code = friendlyCode();
      const expiresAt = Date.now() + CODE_TTL;
      db.pairings = db.pairings.filter((p) => p.expiresAt > Date.now() && !(p.profileId === profileId && (p.createdBy ?? me.id) === me.id));
      db.pairings.push({ code, profileId, access, expiresAt, createdBy: me.id });
      return { code, expiresAt };
    });
  }

  async redeemPairingCode(code: string, device: { id: string; name: string; platform: string }): Promise<string> {
    const deviceAccount = await this.tx((db, m) => {
      const typed = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const pairing = db.pairings.find((p) => p.code === typed && p.expiresAt > Date.now());
      if (!pairing) throw new BackendError('code_invalid');
      // A tablet's code is typed on the tablet, not from a person's account.
      if (m && m.provider !== 'device') throw new BackendError('forbidden');
      db.pairings = db.pairings.filter((p) => p !== pairing);
      // The new device gets its own account, limited to this child's profile.
      const acc: StoredAccount = m ?? {
        id: uid('u'),
        role: 'parent',
        displayName: device.name,
        provider: 'device',
        verified: true,
        createdAt: Date.now(),
        prefs: { ...clone(DEFAULT_PREFS), activeProfileId: pairing.profileId },
        salt: uid(),
      };
      db.accounts[acc.id] = acc;
      const full = pairing.access === 'full';
      db.members.push({
        profileId: pairing.profileId,
        userId: acc.id,
        displayName: device.name,
        role: 'device',
        level: full ? 3 : 1,
        perms: full ? preset('parent').perms : preset('device').perms,
        status: 'active',
        createdAt: Date.now(),
      });
      db.devices.push({ ...device, profileId: pairing.profileId, userId: acc.id, kind: full ? 'primary' : 'secondary', pendingChanges: 0, revoked: false, createdAt: Date.now() });
      return { id: acc.id, profileId: pairing.profileId };
    });
    // A tablet signs in without a password: it can never give a fresh proof (as on the real server).
    await store.set(SESSION_KEY, deviceAccount.id);
    await store.set(SESSION_META_KEY, JSON.stringify({ aal: 'aal1', proofAt: 0 }));
    return deviceAccount.profileId;
  }

  // ── A child's photos and recordings (the files stay on this device; the rules are the server's) ──

  async uploadMedia(profileId: string, name: string, body: ArrayBuffer | Blob, contentType: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const a = LocalBackend.access(db, profileId, me.id);
      // Those who may change the board, or propose words or materials (a picture of a proposal
      // must be there when the family accepts it): not a use-only tablet, not someone removed.
      if (!a || !(a.owner || a.perms.manager || a.level >= 3 || (a.level >= 2 && (a.perms.proposeVocabulary || a.perms.createMaterials)))) throw new BackendError('forbidden');
      if (!isSyncable(name)) throw new BackendError('invalid');
      LocalBackend.requirePaid(db, profileId, me);
      const kind = mediaKind(name)!;
      if (!contentType.startsWith(`${kind}/`)) throw new BackendError('media_type');
      const size = typeof Blob !== 'undefined' && body instanceof Blob ? body.size : (body as ArrayBuffer).byteLength;
      if (size > MEDIA_LIMITS[kind]) throw new BackendError('too_large');
      const list = ((db.media ??= {})[profileId] ??= []);
      if (list.some((f) => f.name === name)) throw new BackendError('exists');
      if (list.length >= MEDIA_LIMITS.files || list.reduce((n, f) => n + f.size, size) > MEDIA_LIMITS.bytes) throw new BackendError('media_quota');
      list.push({ name, size, createdAt: Date.now() });
    });
  }

  async mediaUrl(profileId: string, name: string): Promise<string> {
    await this.tx((db, m) => {
      LocalBackend.requireAccess(db, profileId, LocalBackend.need(m));
      if (!db.media?.[profileId]?.some((f) => f.name === name)) throw new BackendError('not_found');
    });
    // The demonstration's "account" is this device: the file is wherever it was made.
    const uri = isSyncable(name) ? await mediaUri(name) : undefined;
    if (!uri) throw new BackendError('not_found');
    return uri;
  }

  async listMedia(profileId: string): Promise<{ name: string; size: number; createdAt: number }[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAccess(db, profileId, LocalBackend.need(m));
      return clone(db.media?.[profileId] ?? []);
    });
  }

  /** What the database still points to (the same rule as `media_in_use`, migration 20261122000200). */
  private static mediaInUse(db: DB, profileId: string): Set<string> {
    const since = Date.now() - KEEP_MEDIA;
    const texts: unknown[] = [db.profiles[profileId]?.data];
    for (const x of db.snapshots ?? []) if (x.profileId === profileId) texts.push(x.data);
    for (const h of db.history) if (h.profileId === profileId && h.createdAt > since) texts.push(h.ops, h.inverse);
    for (const p of db.proposals) if (p.profileId === profileId && (p.status === 'pending' || p.status === 'revision')) texts.push(p.ops);
    const dropped = Object.entries(db.mediaDropped?.[profileId] ?? {}).filter(([, at]) => at > since).map(([n]) => n);
    return new Set([...texts.flatMap((t) => mediaNamesIn(t)), ...dropped]);
  }

  async mediaInUse(profileId: string): Promise<string[] | null> {
    return this.tx((db, m) => {
      LocalBackend.requireAccess(db, profileId, LocalBackend.need(m));
      return [...LocalBackend.mediaInUse(db, profileId)];
    });
  }

  async removeMedia(profileId: string, names: string[]): Promise<void> {
    await this.tx((db, m) => {
      const a = LocalBackend.access(db, profileId, LocalBackend.need(m).id);
      // Like the storage server: someone who may not remove gets no error, and nothing is removed.
      if (!a || !(a.owner || a.perms.manager) || !db.media?.[profileId]) return;
      // Never a file sent less than 30 days ago, nor one something still points to.
      const used = LocalBackend.mediaInUse(db, profileId);
      const old = Date.now() - KEEP_MEDIA;
      db.media[profileId] = db.media[profileId].filter((f) => !names.includes(f.name) || used.has(f.name) || f.createdAt > old);
    });
  }

  // ── Verification ──

  async getVerification(): Promise<Verification | null> {
    return this.tx((db, m) => clone(db.verifications[LocalBackend.need(m).id] ?? null));
  }

  async saveVerification(v: Omit<Verification, 'userId' | 'status' | 'submittedAt' | 'decidedAt'>): Promise<Verification> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const cur = db.verifications[me.id];
      if (cur && (cur.status === 'pending' || cur.status === 'verified')) throw new BackendError('verification_locked');
      const next: Verification = { ...clone(v), userId: me.id, status: cur?.status === 'more_info' ? 'more_info' : 'draft' };
      db.verifications[me.id] = next;
      return clone(next);
    });
  }

  async uploadVerificationDocument(file: { uri: string; name: string; mimeType?: string }): Promise<string> {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    return saveMedia(file.uri, ext);
  }

  async submitVerification(): Promise<Verification> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const v = db.verifications[me.id];
      if (!v || !v.fullName || !v.country || !v.profession || !v.documents.length) throw new BackendError('incomplete');
      Object.assign(v, { status: 'pending', submittedAt: Date.now(), note: undefined });
      return clone(v);
    });
  }

  async demoSetVerificationStatus(status: VerificationStatus, note?: string): Promise<void> {
    await this.tx((db, m) => {
      const v = db.verifications[LocalBackend.need(m).id];
      if (v) Object.assign(v, { status, note, decidedAt: Date.now() });
    });
  }

  // ── Messages to the app's team ──

  async sendFeedback(input: { kind: FeedbackKind; text: string; platform: string; appVersion: string }): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      const text = input.text.trim();
      if (text.length < 3) throw new BackendError('incomplete');
      const mine = (db.feedback ?? []).filter((f) => f.userId === me.id && f.createdAt > Date.now() - 86400000);
      if (mine.length >= 10) throw new BackendError('too_many');
      (db.feedback ??= []).push({
        id: uid('f'),
        userId: me.id,
        kind: input.kind,
        text: text.slice(0, 4000),
        platform: input.platform,
        appVersion: input.appVersion,
        status: 'new',
        createdAt: Date.now(),
        fromName: memberName(me),
        fromRole: me.role,
        fromEmail: me.email,
      });
    });
  }

  async roadmapList(): Promise<RoadmapItem[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const votes = db.roadmapVotes ?? [];
      return LocalBackend.ideas(db)
        .filter((r) => (r.status === 'open' || r.status === 'planned') && LocalBackend.askedTo(r, me.role))
        .map((r) => ({
          id: r.id,
          title: clone(r.title),
          status: r.status as RoadmapItem['status'],
          votes: (r.base?.parents ?? 0) + (r.base?.pros ?? 0) + votes.filter((v) => v.itemId === r.id).length,
          mine: votes.some((v) => v.itemId === r.id && v.userId === me.id),
        }));
    });
  }

  async roadmapVote(id: string, on: boolean): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device') throw new BackendError('forbidden');
      const item = LocalBackend.ideas(db).find((r) => r.id === id && (r.status === 'open' || r.status === 'planned') && LocalBackend.askedTo(r, me.role));
      if (!item) throw new BackendError('not_found');
      db.roadmapVotes = (db.roadmapVotes ?? []).filter((v) => !(v.itemId === id && v.userId === me.id));
      if (on) db.roadmapVotes.push({ itemId: id, userId: me.id, role: me.role });
    });
  }

  /** The ideas to vote for; the demonstration starts with a few examples. */
  private static ideas(db: DB) {
    return (db.roadmap ??= exampleRoadmap(Date.now()));
  }

  /** An idea is asked to everyone, or to the parents or the professionals only. */
  private static askedTo(idea: { audience?: RoadmapAudience }, role: string): boolean {
    return !idea.audience || idea.audience === 'all' || idea.audience === role;
  }

  // ── Figures for the app's team: only what the family agreed to, known names and numbers ──

  async saveFeatureDay(profileId: string, day: FeatureDay): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      if (!sharesProduct(db.profiles[profileId].data.settings) || db.accounts[db.profiles[profileId].ownerId]?.role === 'pro') throw new BackendError('forbidden');
      if (me.role === 'pro' || (db.admins ?? []).includes(me.id)) throw new BackendError('forbidden');
      LocalBackend.requireOwnDevice(db, profileId, day.deviceId, me);
      const counts: FeatureDay['counts'] = {};
      for (const k of COUNTERS) {
        const v = (day.counts as Record<string, unknown>)[k];
        const cap = k.startsWith('seen:') ? 1 : k.endsWith('Ms') ? 86400000 : 100000;
        if (typeof v === 'number' && Number.isFinite(v)) counts[k] = Math.floor(Math.max(0, Math.min(v, cap)));
      }
      db.featureDays = (db.featureDays ?? []).filter((f) => !(f.profileId === profileId && f.data.deviceId === day.deviceId && f.data.day === day.day));
      db.featureDays.push({
        profileId,
        data: { day: day.day, deviceId: day.deviceId, counts, platform: day.platform, form: day.form, appVersion: cleanVersion(day.appVersion) },
      });
    });
  }

  async reportProblems(profileId: string, items: (ProblemItem & { platform: string; form: string; version: string })[]): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      if (!sharesProduct(db.profiles[profileId].data.settings) || db.accounts[db.profiles[profileId].ownerId]?.role === 'pro') throw new BackendError('forbidden');
      // A professional's or the team's own use is not counted.
      if (me.role === 'pro' || (db.admins ?? []).includes(me.id)) throw new BackendError('forbidden');
      const today = new Date().toISOString().slice(0, 10);
      for (const it of items.slice(0, 40)) {
        if (!PROBLEM_KINDS.includes(it.kind)) continue;
        // Known values only, and nothing that says who (same rules as the real server).
        const row = {
          kind: it.kind,
          name: /^[A-Za-z]{1,30}$/.test(it.name) ? it.name : 'Error',
          at: /^\d{1,7}:\d{1,7}$/.test(it.at) ? it.at : '',
          screen: SCREENS.includes(it.screen) ? it.screen : 'other',
          version: cleanVersion(it.version),
          platform: ['ios', 'android', 'web'].includes(it.platform) ? it.platform : '?',
        };
        const key = Object.values(row).join('|');
        const had = (db.problems ??= {})[key];
        db.problems[key] = { ...row, n: (had?.n ?? 0) + Math.max(1, Math.min(50, Math.floor(it.n || 1))), last: today };
      }
    });
  }

  // ── Back office (the app's own team) ──

  async isAdmin(): Promise<boolean> {
    return this.tx((db, me) => !!me && (db.admins ?? []).includes(me.id));
  }

  async adminVerifications(): Promise<AdminVerification[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const list = Object.values(db.verifications)
        .filter((v) => v.status !== 'draft')
        .map((v): AdminVerification => {
          const a = db.accounts[v.userId];
          return {
            ...clone(v),
            email: a?.email,
            phone: a?.phone,
            accountName: a?.displayName ?? '',
            accountCreatedAt: a?.createdAt ?? 0,
            children: db.members.filter((x) => x.userId === v.userId && x.status === 'active').length,
          };
        });
      const waiting = (v: AdminVerification) => (v.status === 'pending' ? 0 : 1);
      return list.sort((a, b) => waiting(a) - waiting(b) || (b.submittedAt ?? 0) - (a.submittedAt ?? 0));
    });
  }

  async adminDecideVerification(userId: string, status: 'verified' | 'more_info' | 'rejected', note?: string): Promise<void> {
    const gone = await this.tx((db, m) => {
      const me = LocalBackend.requireAdmin(db, m);
      const n = note?.trim() || undefined;
      if (status !== 'verified' && !n) throw new BackendError('note_required');
      const v = db.verifications[userId];
      if (!v || v.status === 'draft') throw new BackendError('not_found');
      // The identity document only served to check the certificate: forgotten once decided.
      const ids = status === 'more_info' ? [] : v.documents.filter((d) => d.kind === 'id');
      if (ids.length) v.documents = v.documents.filter((d) => d.kind !== 'id');
      Object.assign(v, { status, note: n, decidedAt: Date.now() });
      const lang = db.accounts[userId]?.prefs.uiLang ?? 'fr';
      const text = {
        verified: {
          fr: 'Votre certificat a été accepté : vous pouvez maintenant rejoindre l’équipe d’un enfant.',
          en: 'Your certificate was accepted: you can now join a child’s team.',
          ar: 'تم قبول شهادتك: يمكنك الآن الانضمام إلى فريق طفل.',
        },
        more_info: {
          fr: `Vérification : il nous manque une information. ${n}`,
          en: `Verification: we need one more thing. ${n}`,
          ar: `التحقق: نحتاج إلى معلومة إضافية. ${n}`,
        },
        rejected: {
          fr: `Votre demande de vérification n’a pas été acceptée. ${n}`,
          en: `Your verification request was not accepted. ${n}`,
          ar: `لم يتم قبول طلب التحقق. ${n}`,
        },
      }[status][lang];
      LocalBackend.notify(db, userId, 'verification', text);
      LocalBackend.adminNote(db, me, status, v.fullName, n);
      return ids.map((d) => d.ref);
    });
    for (const ref of gone) if (!ref.startsWith('example:')) await deleteMedia(ref).catch(() => {});
  }

  async adminDocumentUrl(userId: string, ref: string): Promise<string> {
    const doc = await this.tx((db, m) => {
      const me = LocalBackend.requireAdmin(db, m);
      const v = db.verifications[userId];
      const d = v?.documents.find((x) => x.ref === ref);
      if (!v || !d) throw new BackendError('not_found');
      LocalBackend.adminNote(db, me, 'open_document', v.fullName, `${d.kind} · ${d.name}`);
      return { ...d, owner: v.fullName };
    });
    if (ref.startsWith('example:')) return exampleDocument(doc.kind, doc.owner);
    const uri = await mediaUri(ref);
    if (!uri) throw new BackendError('not_found');
    return uri;
  }

  /** The demo has no real users: example figures, with this device's own requests and messages. */
  async adminOverview(): Promise<AdminOverview> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const o = exampleOverview(Date.now());
      const status: Record<string, number> = {};
      for (const v of Object.values(db.verifications)) status[v.status] = (status[v.status] ?? 0) + 1;
      o.pros.status = { ...o.pros.status, pending: status.pending ?? 0, more_info: status.more_info ?? 0 };
      const fb = db.feedback ?? [];
      o.feedback = { ...o.feedback, new: fb.filter((f) => f.status === 'new').length };
      return o;
    });
  }

  async adminLog(): Promise<AdminLogEntry[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      return clone((db.adminLog ?? []).slice(0, 200));
    });
  }

  async adminFeedback(): Promise<Feedback[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const list = clone(db.feedback ?? []).map(({ userId: _u, ...f }) => f);
      return list.sort((a, b) => (a.status === 'new' ? 0 : 1) - (b.status === 'new' ? 0 : 1) || b.createdAt - a.createdAt);
    });
  }

  async adminSetFeedback(id: string, status: 'new' | 'done'): Promise<void> {
    await this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const f = (db.feedback ?? []).find((x) => x.id === id);
      if (!f) throw new BackendError('not_found');
      f.status = status;
    });
  }

  /** The demo has no real families: example figures (the page says so). */
  async adminProduct(): Promise<AdminProduct> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      return exampleProduct(Date.now());
    });
  }

  /** Example figures, plus the problems really met on this device by a board whose family agreed. */
  async adminBugs(): Promise<AdminBugs> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const o = exampleBugs(Date.now());
      for (const p of Object.values(db.problems ?? {})) {
        o.total += p.n;
        o.kinds[p.kind] = (o.kinds[p.kind] ?? 0) + p.n;
        o.screens[p.screen] = (o.screens[p.screen] ?? 0) + p.n;
        o.platforms[p.platform] = (o.platforms[p.platform] ?? 0) + p.n;
        o.versions[p.version || '?'] = (o.versions[p.version || '?'] ?? 0) + p.n;
        o.daily[o.daily.length - 1].n += p.n;
        o.top.unshift(clone(p));
      }
      return o;
    });
  }

  async adminRetention(): Promise<AdminRetention> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const team = db.admins ?? [];
      return {
        inactiveAccounts: 0,
        inBin: Object.values(db.profiles).filter((p) => p.deletedAt).length,
        filesWaiting: 0,
        twoStepTeam: team.filter((id) => db.accounts[id]?.twoStep?.on).length,
        team: team.length,
        consents: (db.consents ?? []).filter((c) => Date.now() - c.at < 30 * 86_400_000).length,
      };
    });
  }

  async adminRoadmap(): Promise<AdminRoadmapItem[]> {
    return this.tx((db, m) => {
      LocalBackend.requireAdmin(db, m);
      const votes = db.roadmapVotes ?? [];
      const count = (id: string, role: string) => votes.filter((v) => v.itemId === id && v.role === role).length;
      return LocalBackend.ideas(db)
        .map((r) => {
          const parents = (r.base?.parents ?? 0) + count(r.id, 'parent');
          const pros = (r.base?.pros ?? 0) + count(r.id, 'pro');
          return { id: r.id, title: clone(r.title), status: r.status, votes: parents + pros, parents, pros, createdAt: r.createdAt, audience: r.audience ?? ('all' as const) };
        })
        .sort((a, b) => Number(a.status === 'hidden') - Number(b.status === 'hidden') || b.votes - a.votes || a.createdAt - b.createdAt);
    });
  }

  async adminRoadmapSave(input: { id?: string; title: Record<UiLang, string>; status: RoadmapStatus; audience?: RoadmapAudience }): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.requireAdmin(db, m);
      const title = { fr: (input.title.fr ?? '').trim().slice(0, 120), en: (input.title.en ?? '').trim().slice(0, 120), ar: (input.title.ar ?? '').trim().slice(0, 120) };
      if (!title.fr && !title.en && !title.ar) throw new BackendError('incomplete');
      const list = LocalBackend.ideas(db);
      const had = input.id ? list.find((r) => r.id === input.id) : undefined;
      if (input.id && !had) throw new BackendError('not_found');
      if (had) Object.assign(had, { title, status: input.status, audience: input.audience ?? had.audience });
      else {
        const idea = { id: uid('r'), title, status: input.status, audience: input.audience ?? ('all' as const), createdAt: Date.now() };
        list.push(idea);
        // A new, open idea: a line in the app for everyone it is asked to (as the server does).
        if (idea.status === 'open') {
          for (const a of Object.values(db.accounts)) {
            if (a.provider === 'device' || !LocalBackend.askedTo(idea, a.role)) continue;
            const lang = a.prefs.uiLang;
            LocalBackend.notify(db, a.id, 'idea', `Nouvelle idée soumise au vote : ${(lang && title[lang]) || title.fr || title.en || title.ar}`, { refId: idea.id });
          }
        }
      }
      LocalBackend.adminNote(db, me, 'roadmap', title.en || title.fr || title.ar, input.status);
    });
  }

  /**
   * Demonstration: signs in as a member of the app's team. The first time, a few example
   * professionals (invented people, example documents) are waiting, so the page is not empty.
   * A request really sent on this device by a professional account appears there too.
   */
  async demoOpenBackOffice(): Promise<Account> {
    const acc = await this.tx((db) => {
      const email = 'equipe@demo.local';
      let a = LocalBackend.findAccount(db, { email });
      if (!a) {
        a = { id: uid('u'), role: 'parent', displayName: 'Équipe (démo)', email, provider: 'email', verified: true, createdAt: Date.now(), prefs: clone(DEFAULT_PREFS), salt: uid() };
        db.accounts[a.id] = a;
      }
      db.admins = [...new Set([...(db.admins ?? []), a.id])];
      if (!db.backOfficeSeeded) {
        db.backOfficeSeeded = true;
        const ex = exampleRequests(Date.now());
        for (const r of ex.people) {
          const id = uid('u');
          db.accounts[id] = { id, role: 'pro', displayName: r.fullName, email: r.email, provider: 'email', verified: true, createdAt: r.createdAt, prefs: clone(DEFAULT_PREFS), salt: uid() };
          db.verifications[id] = { ...r.request, userId: id };
        }
        for (const f of ex.messages) (db.feedback ??= []).push({ ...f, id: uid('f'), userId: a.id });
      }
      return a;
    });
    // The demonstration's shortcut stands for a team member who signed in with the two-step code.
    await this.startSession(acc.id, 'aal2');
    return LocalBackend.public(acc);
  }

  // ── Notifications ──

  // ── Communication data (Suivi) ──

  /** People who may see a child's data: the family, and those given "see the progress data". */
  private static canViewData(db: DB, profileId: string, me: StoredAccount): boolean {
    const a = LocalBackend.access(db, profileId, me.id);
    // (the follow-up is read on the adults' own devices: a linked tablet has no such page)
    return !!a && me.provider !== 'device' && a.role !== 'device' && (a.owner || !!a.perms.manager || !!a.perms.viewData);
  }

  async saveUsageDay(profileId: string, data: UsageDay): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      // Nothing is recorded while a professional owns the profile: the parents have not agreed yet.
      if (db.accounts[db.profiles[profileId].ownerId]?.role === 'pro') throw new BackendError('forbidden');
      LocalBackend.requireOwnDevice(db, profileId, data.deviceId, me);
      LocalBackend.requirePaid(db, profileId, me);
      const level = (db.profiles[profileId]?.data.settings as { dataCollection?: UsageDay['level'] | 'off' }).dataCollection ?? 'off';
      const kept = limitToConsent(data, level);
      if (!kept) throw new BackendError('forbidden');
      db.usage = (db.usage ?? []).filter((u) => !(u.profileId === profileId && u.data.deviceId === data.deviceId && u.data.day === data.day));
      db.usage.push({ profileId, data: kept });
    });
  }

  async listUsage(profileId: string, fromDay: string): Promise<UsageDay[]> {
    return this.tx((db, m) => {
      if (!LocalBackend.canViewData(db, profileId, LocalBackend.need(m))) throw new BackendError('forbidden');
      return clone((db.usage ?? []).filter((u) => u.profileId === profileId && u.data.day >= fromDay).map((u) => u.data));
    });
  }

  async deleteUsage(profileId: string): Promise<void> {
    await this.tx((db, m) => {
      LocalBackend.requireTeam(db, profileId, LocalBackend.need(m));
      db.usage = (db.usage ?? []).filter((u) => u.profileId !== profileId);
    });
  }

  async listObservations(profileId: string): Promise<Observation[]> {
    return this.tx((db, m) => {
      if (!LocalBackend.canViewData(db, profileId, LocalBackend.need(m))) throw new BackendError('forbidden');
      return clone((db.observations ?? []).filter((o) => o.profileId === profileId).sort((a, b) => b.at - a.at));
    });
  }

  async saveObservation(o: Omit<Observation, 'id' | 'createdBy' | 'authorName' | 'createdAt'> & { id?: string }): Promise<Observation> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      if (me.provider === 'device' || !LocalBackend.canViewData(db, o.profileId, me)) throw new BackendError('forbidden');
      LocalBackend.requirePaid(db, o.profileId, me);
      db.observations ??= [];
      const old = o.id ? db.observations.find((x) => x.id === o.id && x.profileId === o.profileId) : undefined;
      // An observation is changed by who wrote it, or by the family.
      if (old && old.createdBy !== me.id && !LocalBackend.runsTeam(db, o.profileId, me)) throw new BackendError('forbidden');
      const next: Observation = {
        ...(old ?? { createdBy: me.id, authorName: memberName(me), createdAt: Date.now() }),
        ...clone(o),
        id: old?.id ?? uid('o'),
      } as Observation;
      db.observations = db.observations.filter((x) => x.id !== next.id);
      db.observations.push(next);
      return clone(next);
    });
  }

  async deleteObservation(id: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const o = (db.observations ?? []).find((x) => x.id === id);
      if (!o) return;
      if (!LocalBackend.canViewData(db, o.profileId, me)) throw new BackendError('forbidden');
      if (o.createdBy !== me.id && !LocalBackend.runsTeam(db, o.profileId, me)) throw new BackendError('forbidden');
      db.observations = (db.observations ?? []).filter((x) => x.id !== id);
    });
  }

  async demoSeedUsage(profileId: string, label: (id: string) => string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireManager(db, profileId, me);
      const days = demoUsage('demo-tablet', 'ios · iPad');
      db.usage = [...(db.usage ?? []).filter((u) => !(u.profileId === profileId && u.data.deviceId === 'demo-tablet')), ...days.map((data) => ({ profileId, data }))];
      db.observations ??= [];
      for (const o of demoObservations(days, label)) {
        db.observations.push({ ...o, id: uid('o'), profileId, createdBy: me.id, authorName: memberName(me), createdAt: Date.now() } as Observation);
      }
    });
  }

  async listNotices(): Promise<Notice[]> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      return clone(db.notices.filter((n) => n.userId === me.id).sort((a, b) => b.createdAt - a.createdAt).slice(0, 100));
    });
  }

  async markNoticesRead(ids?: string[]): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      for (const n of db.notices) if (n.userId === me.id && (!ids || ids.includes(n.id))) n.read = true;
    });
  }

  /** The demonstration server sends nothing outside the app: no key, so the app offers nothing. */
  async pushKey(): Promise<string | null> {
    return null;
  }

  async pushSubscribe(_device: PushDevice): Promise<void> {
    throw new BackendError('forbidden');
  }

  async pushUnsubscribe(_endpoint: string): Promise<void> {}

  // ── Payment ──

  async billingState(profileId: string): Promise<BoardBilling> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      LocalBackend.requireAccess(db, profileId, me);
      const owner = db.profiles[profileId].ownerId;
      return { ...LocalBackend.billingFor(db, owner), payer: owner === me.id && me.provider !== 'device' };
    });
  }

  async billingMine(): Promise<MyBilling> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const f = db.billing?.family[me.id];
      return { live: !!db.billing?.live, family: f ? { ...f, store: 'other' as const } : undefined, pro: !!db.billing?.pro.includes(me.id) };
    });
  }

  async billingRefresh(): Promise<void> {}

  /** The demonstration's shop and clock: what RevenueCat and the days would do on the real server. */
  async demoBilling(change: DemoBillingChange): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const b = (db.billing ??= { live: false, family: {}, pro: [] });
      if ('live' in change) {
        b.live = change.live;
        if (change.live) b.liveSince ??= Date.now();
      } else if ('buy' in change) {
        const id: BillingProduct = change.buy;
        if (id === 'proLicence') {
          if (!b.pro.includes(me.id)) b.pro.push(me.id);
        } else {
          const from = Math.max(Date.now(), b.family[me.id]?.until ?? 0);
          b.family[me.id] = { until: from + (id === 'familyYearly' ? 365 : 30) * DAY_MS, renews: true };
        }
      } else if ('daysAgo' in change) {
        // As if the free week had started that many days ago.
        delete b.family[me.id];
        b.liveSince = Date.now() - change.daysAgo * DAY_MS;
        db.accounts[me.id].createdAt = b.liveSince;
      } else {
        b.family[me.id] = { until: Date.now() - change.lapsedDaysAgo * DAY_MS, renews: false };
      }
    });
  }

  async boardSeen(profileId: string): Promise<void> {
    await this.tx((db, m) => {
      LocalBackend.requireAccess(db, profileId, LocalBackend.need(m));
    });
  }

  // ── Library ──

  async listResources(): Promise<{ mine: Resource[]; sharedWithMe: Resource[] }> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const mine = db.resources.filter((r) => r.ownerId === me.id);
      const shared = db.resources.filter(
        (r) => r.ownerId !== me.id && r.shares.some((s) => s.userId === me.id || (s.profileId && LocalBackend.access(db, s.profileId, me.id))),
      );
      return { mine: clone(mine), sharedWithMe: clone(shared) };
    });
  }

  async saveResource(r: Omit<Resource, 'ownerId' | 'ownerName' | 'createdAt' | 'updatedAt' | 'shares'> & { shares?: ResourceShare[] }): Promise<Resource> {
    return this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const existing = db.resources.find((x) => x.id === r.id);
      if (existing && existing.ownerId !== me.id && !existing.shares.some((s) => s.userId === me.id && s.mode === 'edit'))
        throw new BackendError('forbidden');
      if (r.profileId) LocalBackend.requireAccess(db, r.profileId, me);
      if (!existing && db.resources.filter((x) => x.ownerId === me.id).length >= 500) throw new BackendError('too_many');
      const next: Resource = {
        ...clone(r),
        ownerId: existing?.ownerId ?? me.id,
        ownerName: existing?.ownerName ?? memberName(me),
        shares: existing?.shares ?? r.shares ?? [],
        createdAt: existing?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      };
      db.resources = db.resources.filter((x) => x.id !== r.id);
      db.resources.push(next);
      return clone(next);
    });
  }

  async deleteResource(id: string): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      db.resources = db.resources.filter((x) => !(x.id === id && x.ownerId === me.id));
    });
  }

  async shareResource(id: string, target: { email?: string; profileId?: string; mode: 'view' | 'edit' }): Promise<void> {
    await this.tx((db, m) => {
      const me = LocalBackend.need(m);
      const r = db.resources.find((x) => x.id === id && x.ownerId === me.id);
      if (!r) throw new BackendError('not_found');
      const share: ResourceShare = { mode: target.mode, sharedBy: me.id, sharedAt: Date.now() };
      if (target.profileId) {
        LocalBackend.requireAccess(db, target.profileId, me);
        share.profileId = target.profileId;
        for (const uidm of LocalBackend.managers(db, target.profileId))
          LocalBackend.notify(db, uidm, 'share', `${memberName(me)} a partagé « ${r.title} ».`, { profileId: target.profileId, refId: r.id });
      } else {
        const to = LocalBackend.findAccount(db, { email: target.email });
        if (!to) throw new BackendError('no_account');
        share.userId = to.id;
        LocalBackend.notify(db, to.id, 'share', `${memberName(me)} a partagé « ${r.title} » avec vous.`, { refId: r.id });
      }
      r.shares.push(share);
    });
  }
}
