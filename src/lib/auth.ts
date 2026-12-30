/**
 * Cuentas con Firebase Authentication: Google y teléfono por SMS.
 * Firebase guarda las cuentas y manda los códigos; aquí nunca pasan contraseñas.
 */
import { initializeApp } from 'firebase/app';
import {
  type Auth, browserLocalPersistence, browserPopupRedirectResolver, type ConfirmationResult, connectAuthEmulator,
  getAdditionalUserInfo, GoogleAuthProvider, initializeAuth, onAuthStateChanged, RecaptchaVerifier,
  signInWithPhoneNumber, signInWithPopup, signOut, type User, type UserCredential,
} from 'firebase/auth';

export interface Account { id: string; name: string; contact: string }
export interface SignedIn { account: Account; isNew: boolean }

const env = import.meta.env;
const emulator: string | undefined = env.VITE_AUTH_EMULATOR || undefined;

/** Sin datos de Firebase la app sigue sirviendo, pero solo en modo de prueba. */
export const authReady = Boolean(emulator || (env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_AUTH_DOMAIN));

let instance: Auth | undefined;
function auth(): Auth {
  if (instance) return instance;
  const app = initializeApp(emulator
    ? { apiKey: 'prueba', authDomain: 'localhost', projectId: 'demo-ethereum' }
    : {
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        appId: env.VITE_FIREBASE_APP_ID,
      });
  instance = initializeAuth(app, { persistence: browserLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver });
  instance.languageCode = 'es';
  if (emulator) {
    connectAuthEmulator(instance, emulator, { disableWarnings: true });
    instance.settings.appVerificationDisabledForTesting = true;
  }
  return instance;
}

const toAccount = (u: User): Account => ({ id: u.uid, name: u.displayName ?? '', contact: u.email ?? u.phoneNumber ?? '' });
const toSignedIn = (c: UserCredential): SignedIn => ({
  account: toAccount(c.user),
  isNew: getAdditionalUserInfo(c)?.isNewUser ?? false,
});

/** Avisa quién tiene la sesión abierta, ahora y cada vez que cambie. */
export function watchAccount(onChange: (account: Account | null) => void): () => void {
  return onAuthStateChanged(auth(), (user) => onChange(user ? toAccount(user) : null));
}

export async function withGoogle(): Promise<SignedIn> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return toSignedIn(await signInWithPopup(auth(), provider));
}

let captcha: RecaptchaVerifier | undefined;

/** Manda el SMS. `container` es donde Google puede mostrar su verificación contra robots. */
export async function sendCode(phone: string, container: HTMLElement): Promise<(code: string) => Promise<SignedIn>> {
  captcha?.clear();
  // Un reCAPTCHA no se puede dibujar dos veces en el mismo elemento.
  const box = document.createElement('div');
  container.replaceChildren(box);
  captcha = new RecaptchaVerifier(auth(), box, { size: 'invisible' });
  const confirmation: ConfirmationResult = await signInWithPhoneNumber(auth(), phone, captcha);
  return async (code) => toSignedIn(await confirmation.confirm(code));
}

export const logOut = () => signOut(auth());

const MESSAGES: Record<string, string> = {
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes de este sitio y vuelve a intentar.',
  'auth/network-request-failed': 'No hay conexión. Revisa tu internet y vuelve a intentar.',
  'auth/invalid-phone-number': 'Ese número no es válido. Revisa los dígitos y el país.',
  'auth/invalid-verification-code': 'El código no coincide. Revisa el SMS y escríbelo otra vez.',
  'auth/missing-code': 'Escribe el código que llegó por SMS.',
  'auth/code-expired': 'El código ya venció. Pide uno nuevo.',
  'auth/too-many-requests': 'Hubo demasiados intentos. Espera unos minutos y vuelve a intentar.',
  'auth/quota-exceeded': 'Por hoy ya no se pueden enviar más SMS. Entra con Google o intenta mañana.',
  'auth/billing-not-enabled': 'El envío de SMS todavía no está activado. Entra con Google.',
  'auth/operation-not-allowed': 'Esta forma de entrar todavía no está activada. Prueba con la otra.',
  'auth/unauthorized-domain': 'Esta dirección no está autorizada en Firebase. Agrégala en Authentication, Configuración, Dominios autorizados.',
  'auth/captcha-check-failed': 'No se pudo comprobar que no eres un robot. Recarga la página e intenta de nuevo.',
  'auth/user-disabled': 'Esta cuenta está desactivada.',
};

/** Mensaje para mostrar, o null si la persona solo cerró la ventana de Google. */
export function authMessage(error: unknown): string | null {
  const code = (error as { code?: string })?.code ?? '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null;
  return MESSAGES[code] ?? `No se pudo entrar. Intenta de nuevo.${code ? ` (${code})` : ''}`;
}
