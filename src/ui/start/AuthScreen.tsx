/**
 * Create an account / sign in / forgotten password.
 * Ways in: Apple, Google, email + password, phone + password. A new email or phone is
 * confirmed with a 6-digit code (in the demo the code is shown on screen instead of sent).
 * Creating an account (owner's request, 22 December 2026): the address first, then its code,
 * and only then the name and the password (mode `finish`, where `route` also sends an account
 * left after the code).
 * Apple, Google and phone are only offered when the server has them turned on.
 */
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { CodeSent, SignInMethods } from '../../backend/Backend';
import type { Role } from '../../backend/types';
import { errorText } from '../../i18n/account';
import { codeFrom } from '../../lib/codeInput';
import { useSession } from '../../state/Session';
import { Field, Segmented } from '../common';
import { checked } from '../a11y';
import { Icon } from '../Icon';
import { C, radius } from '../theme';
import { AppleButton, GoogleButton } from './BrandButtons';
import { PageSlide, slideWay } from './PageSlide';
import { Form, LinkBtn, START_BG, StartLayout, T, st, useRtl } from './StartLayout';

type Mode = 'signUp' | 'signIn' | 'forgot' | 'finish';
type Method = 'email' | 'phone';
type Target = { email?: string; phone?: string };
type Step =
  | { kind: 'form' }
  /** Confirming a new address (sign-up, or sign-in to a never-confirmed account). */
  | { kind: 'code'; target: Target; sent: CodeSent }
  /** Forgotten password: code + new password. */
  | { kind: 'reset'; target: Target; sent: CodeSent };

const MIN_PASSWORD = 8;
/** Seconds before "send the code again" (the server refuses an earlier request). */
const RESEND_WAIT = 60;

export function AuthScreen({ mode: initialMode, role: initialRole }: { mode: Mode; role: Role }) {
  const { s, go, api, enter, keep, setKeep, signOut } = useSession();
  const rtl = useRtl();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [role, setRole] = useState<Role>(initialRole);
  const [method, setMethod] = useState<Method>('email');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<Step>({ kind: 'form' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  // How long before another code can be asked for (the server's own pause is one minute).
  const [resendWait, setResendWait] = useState(RESEND_WAIT);
  // Nothing extra is offered until the server said what it accepts (the demo server plays them all).
  const [ways, setWays] = useState<SignInMethods | null>(api.signInMethods ? null : { google: true, apple: true, phone: true });
  useEffect(() => {
    let alive = true;
    api.signInMethods?.().then((w) => alive && setWays(w), () => {});
    return () => {
      alive = false;
    };
  }, [api]);
  // Apple: on iPhone / iPad only. In a browser it needs a separate set-up at Apple (a secret to
  // renew every six months); until that exists the button would lead to an error page.
  const showApple = !!ways?.apple && Platform.OS === 'ios';
  const showGoogle = !!ways?.google;

  const target: Target = method === 'email' ? { email } : { phone };
  const run = async (fn: () => Promise<void>) => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== 'cancelled' && code !== 'redirecting') setError(errorText(s, e));
    } finally {
      setBusy(false);
    }
  };

  const submit = () =>
    run(async () => {
      if (mode === 'finish') {
        if (!name.trim()) throw { code: 'missing_name' };
        if (password.length < MIN_PASSWORD) throw { code: 'weak_password' };
        await api.finishSignUp({ displayName: name, password });
        return enter();
      }
      if (!(method === 'email' ? email.trim() : phone.trim())) throw { code: 'missing_contact' };
      if (mode === 'forgot') {
        const sent = await api.requestPasswordReset(target);
        setStep({ kind: 'reset', target, sent });
        return;
      }
      if (mode === 'signUp') {
        // The name and the password come after the code (`enter` then leads to them).
        const sent = await api.startSignUp({ role, ...target });
        if (sent.signedIn) return enter();
        setStep({ kind: 'code', target, sent });
        return;
      }
      try {
        await api.signIn({ ...target, password });
        await enter();
      } catch (e) {
        // Account created but never confirmed: send a code again and confirm now.
        if ((e as { code?: string }).code === 'not_verified') {
          const sent = await api.resendCode(target);
          setStep({ kind: 'code', target, sent });
          return;
        }
        throw e;
      }
    });

  const provider = (p: 'google' | 'apple') =>
    run(async () => {
      await api.signInWithProvider(p, role);
      await enter();
    });

  const page = () => {
    // ── Code steps ──
    if (step.kind === 'code' || step.kind === 'reset') {
      return (
        <CodeStep
          step={step}
          busy={busy}
          error={error}
          info={info}
          onBack={() => {
            setStep({ kind: 'form' });
            setError(null);
          }}
          waitSeconds={resendWait}
          onResend={async () => {
            setError(null);
            setInfo(null);
            setBusy(true);
            try {
              const sent = step.kind === 'code' ? await api.resendCode(step.target) : await api.requestPasswordReset(step.target);
              setResendWait(RESEND_WAIT);
              setStep({ ...step, sent });
              setInfo(s.codeResent);
            } catch (e) {
              const code = (e as { code?: string }).code;
              if (code === 'wait' || code === 'too_many') {
                // The server sends a new code only after a pause: no error, the countdown starts again
                // (with the time the server gives, when it says it).
                const asked = Number(/(\d+)\s*sec/i.exec((e as Error).message ?? '')?.[1]);
                setResendWait(asked > 0 && asked <= 600 ? asked + 1 : RESEND_WAIT);
                setStep({ ...step, sent: { ...step.sent } });
                setInfo(s.codeWait);
              } else setError(errorText(s, e));
            } finally {
              setBusy(false);
            }
          }}
          onSubmit={(code, newPassword) =>
            run(async () => {
              if (step.kind === 'code') {
                await api.verifyCode(step.target, code);
                await enter();
              } else {
                if ((newPassword ?? '').length < MIN_PASSWORD) throw { code: 'weak_password' };
                await api.resetPassword(step.target, code, newPassword!);
                setStep({ kind: 'form' });
                setMode('signIn');
                setPassword('');
                setInfo(s.resetDone);
              }
            })
          }
        />
      );
    }

    // ── Last page of a new account: the address is confirmed, the person is signed in ──
    if (mode === 'finish') {
      return (
        <StartLayout error={error} title={s.finishTitle} progress={0.28} next={{ label: s.createAccount, onPress: submit, disabled: busy }}>
          <T style={st.muted}>{s.finishIntro}</T>
          <Form>
            <View style={{ gap: 4 }}>
              <Field label={s.yourName} value={name} onChangeText={setName} autoComplete="name" textContentType="name" style={st.field} />
              <T style={styles.hint}>{s.yourNameHint}</T>
            </View>
            <View style={{ gap: 4 }}>
              <PasswordField label={s.password} value={password} onChange={setPassword} isNew onSubmit={submit} />
              <T style={styles.hint}>{s.passwordRule}</T>
            </View>
          </Form>
          <T style={[styles.hint, { textAlign: 'center' }]}>{s.privacyNote}</T>
          <LinkBtn label={s.signOut} onPress={() => void signOut()} />
        </StartLayout>
      );
    }

    const title = mode === 'signUp' ? s.signUpTitle : mode === 'signIn' ? s.signInTitle : s.resetTitle;
    return (
      <StartLayout
        error={error}
        title={title}
        onBack={() => (mode === 'forgot' ? setMode('signIn') : go(initialMode === 'signUp' ? { name: 'role', role } : { name: 'welcome' }))}
        progress={mode === 'signUp' ? 0.12 : undefined}
        next={{ label: mode === 'signUp' ? s.continue : mode === 'signIn' ? s.signIn : s.sendCode, onPress: submit, disabled: busy }}
      >
        <Form>
          {mode === 'signUp' && (
            <View style={[styles.roleChip, rtl && st.rev]}>
              <Icon name={role === 'pro' ? 'briefcase' : 'heart'} size={18} color={C.accent} />
              <T style={{ flex: 1, fontWeight: '700' }}>{role === 'pro' ? s.accountPro : s.accountParent}</T>
              <LinkBtn
                label={s.change}
                onPress={() => {
                  slideWay(-1);
                  go({ name: 'role', role });
                }}
              />
            </View>
          )}

          {mode === 'forgot' ? (
            <T style={st.muted}>{s.resetIntro}</T>
          ) : showApple || showGoogle ? (
            <View style={{ gap: 10 }}>
              {showApple && <AppleButton label={s.continueApple} onPress={() => provider('apple')} disabled={busy} />}
              {showGoogle && <GoogleButton label={s.continueGoogle} onPress={() => provider('google')} disabled={busy} />}
              <View style={[styles.orRow, rtl && st.rev]}>
                <View style={styles.orLine} />
                <T style={{ color: C.textMuted }}>{s.or}</T>
                <View style={styles.orLine} />
              </View>
            </View>
          ) : null}

          {ways?.phone && (
            <Segmented<Method>
              value={method}
              onChange={(m) => {
                setMethod(m);
                setError(null);
              }}
              options={[
                { value: 'email', label: s.byEmail },
                { value: 'phone', label: s.byPhone },
              ]}
            />
          )}

          {method === 'email' ? (
            <Field
              label={s.email}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType={mode === 'signUp' ? 'emailAddress' : 'username'}
              onSubmitEditing={mode === 'signUp' ? submit : undefined}
              style={[st.field, { textAlign: 'left', writingDirection: 'ltr' }]}
            />
          ) : (
            <View style={{ gap: 4 }}>
              <Field
                label={s.phone}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                placeholder="+961 …"
                style={[st.field, { textAlign: 'left', writingDirection: 'ltr' }]}
              />
              <T style={styles.hint}>{s.phoneHint}</T>
            </View>
          )}
          {mode === 'signUp' && <T style={styles.hint}>{s.signUpCodeHint}</T>}

          {mode === 'signIn' && (
            <View style={{ gap: 4 }}>
              <PasswordField label={s.password} value={password} onChange={setPassword} onSubmit={submit} />
              <LinkBtn label={s.forgot} onPress={() => setMode('forgot')} />
            </View>
          )}

          {/* Saved at once, so it also holds for Apple / Google (which leave this page and come back). */}
          {mode !== 'forgot' && (
            <Pressable onPress={() => void setKeep(!keep)} style={[styles.keep, rtl && st.rev]} accessibilityRole="checkbox" {...checked(keep)} accessibilityLabel={s.keepSignedIn}>
              <View style={[styles.box, keep && styles.boxOn]}>{keep && <Icon name="check" size={18} color="#fff" />}</View>
              <View style={{ flex: 1, gap: 2 }}>
                <T style={{ fontWeight: '700' }}>{s.keepSignedIn}</T>
                <T style={styles.hint}>{s.keepSignedInNote}</T>
              </View>
            </Pressable>
          )}

          {info ? <T style={{ color: C.success, fontWeight: '600' }}>{info}</T> : null}

          {mode === 'signUp' && <T style={[styles.hint, { textAlign: 'center' }]}>{s.privacyNote}</T>}

          {mode !== 'forgot' && (
            <View style={[styles.switchRow, rtl && st.rev]}>
              <T style={{ color: C.textMuted }}>{mode === 'signUp' ? s.alreadyAccount : s.noAccount}</T>
              <LinkBtn
                label={mode === 'signUp' ? s.signIn : s.createOne}
                onPress={() => {
                  setError(null);
                  if (mode === 'signUp') setMode('signIn');
                  else go({ name: 'role' });
                }}
              />
            </View>
          )}
        </Form>
      </StartLayout>
    );
  };

  return (
    <PageSlide pageKey={step.kind === 'form' ? mode : step.kind} rtl={rtl} background={START_BG}>
      {page()}
    </PageSlide>
  );
}

/** Also used by the caregiver keypad's "Forgot the code?" (src/ui/panels/ForgotCode.tsx). */
export function PasswordField({
  label,
  value,
  onChange,
  isNew,
  onSubmit,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  isNew?: boolean;
  onSubmit?: () => void;
}) {
  const { s } = useSession();
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: 4 }}>
      <T style={styles.label}>{label}</T>
      <View style={styles.pwRow}>
        <TextInput
          value={value}
          onChangeText={onChange}
          secureTextEntry={!shown}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          textContentType={isNew ? 'newPassword' : 'password'}
          onSubmitEditing={onSubmit}
          style={styles.pwInput}
          accessibilityLabel={label}
        />
        <Pressable
          onPress={() => setShown((v) => !v)}
          style={styles.eye}
          accessibilityRole="button"
          accessibilityLabel={shown ? s.hidePassword : s.showPassword}
        >
          <Icon name={shown ? 'eyeOff' : 'eye'} size={22} color={C.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

function CodeStep({
  step,
  busy,
  error,
  info,
  waitSeconds,
  onBack,
  onResend,
  onSubmit,
}: {
  step: Extract<Step, { kind: 'code' | 'reset' }>;
  busy: boolean;
  error: string | null;
  info: string | null;
  waitSeconds: number;
  onBack: () => void;
  onResend: () => void;
  onSubmit: (code: string, newPassword?: string) => void;
}) {
  const { s } = useSession();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  // A new code can be asked for when the countdown ends; it starts again each time one is asked.
  const [wait, setWait] = useState(waitSeconds);
  useEffect(() => {
    setWait(waitSeconds);
    const id = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => clearInterval(id);
  }, [step.sent, waitSeconds]);
  const ready = code.length >= 6 && (step.kind === 'code' || password.length > 0);
  return (
    <StartLayout
      error={error}
      title={step.kind === 'code' ? s.codeTitle : s.resetTitle}
      onBack={onBack}
      progress={step.kind === 'code' ? 0.2 : undefined}
      next={{ label: step.kind === 'code' ? s.verify : s.savePassword, onPress: () => onSubmit(code, password), disabled: busy || !ready }}
    >
      <Form>
        <T style={{ textAlign: 'center' }}>
          {s.codeSentTo} <T style={{ fontWeight: '700', writingDirection: 'ltr' }}>{step.sent.sentTo}</T>
        </T>
        {/* A real e-mail can land in the junk folder. */}
        {!step.sent.demoCode && step.target.email ? <T style={[styles.hint, { textAlign: 'center' }]}>{s.codeJunk}</T> : null}
        {step.sent.demoCode ? (
          <Pressable onPress={() => setCode(step.sent.demoCode!)} style={styles.demo} accessibilityRole="button">
            <Icon name="sparkles" size={18} color={C.edit} />
            <T style={{ flex: 1, color: C.edit }}>
              {s.codeDemo} <T style={{ fontWeight: '800', letterSpacing: 2, color: C.edit }}>{step.sent.demoCode}</T>
            </T>
          </Pressable>
        ) : null}
        <Field
          label={s.code}
          value={code}
          onChangeText={(v) => setCode(codeFrom(v))}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          style={[st.field, { fontSize: 28, letterSpacing: 8, textAlign: 'center' }]}
          accessibilityLabel={s.code}
          onSubmitEditing={() => ready && onSubmit(code, password)}
        />
        {/* What was copied from the e-mail, even when the mail app made a link of the code. */}
        <LinkBtn
          label={s.pasteCode}
          onPress={() => {
            Clipboard.getStringAsync()
              .then((v) => v && setCode(codeFrom(v)))
              .catch(() => {});
          }}
        />
        {step.kind === 'reset' && <PasswordField label={s.newPassword} value={password} onChange={setPassword} isNew />}
        {info ? <T style={{ color: C.success, fontWeight: '600' }}>{info}</T> : null}
        <LinkBtn label={wait > 0 ? `${s.resendIn} ${wait} ${s.seconds}` : s.resend} onPress={() => wait === 0 && !busy && onResend()} />
        <LinkBtn
          label={s.changeAddress}
          onPress={() => {
            slideWay(-1);
            onBack();
          }}
        />
      </Form>
    </StartLayout>
  );
}

const styles = StyleSheet.create({
  keep: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, minHeight: 44, paddingVertical: 4 },
  box: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: C.inputBorder,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxOn: { backgroundColor: C.accent, borderColor: C.accent },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.accentSoft,
    borderRadius: radius.md,
    paddingLeft: 12,
    paddingRight: 4,
    minHeight: 44,
  },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: 1, backgroundColor: C.border },
  hint: { fontSize: 13, color: C.textMuted, lineHeight: 18 },
  label: { fontSize: 13, color: C.textMuted, fontWeight: '600' },
  pwRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.inputBorder, borderRadius: 24, backgroundColor: C.surface },
  // minWidth 0: a browser's field would not shrink below its default width (the eye left the box on a phone).
  pwInput: { flex: 1, minWidth: 0, minHeight: 46, paddingHorizontal: 18, borderRadius: 24, fontSize: 17, color: C.text, writingDirection: 'ltr', textAlign: 'left' },
  eye: { width: 48, height: 46, alignItems: 'center', justifyContent: 'center' },
  demo: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.editSoft, borderRadius: radius.md, padding: 12 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 4 },
});

