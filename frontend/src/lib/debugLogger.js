/**
 * ============================================================
 *  SYSTÈME DE DIAGNOSTIC TEMPORAIRE — DEBUG LOGGER
 *  Fichier : src/lib/debugLogger.js
 *
 *  INSTRUCTIONS :
 *  - NE MODIFIE AUCUNE LOGIQUE MÉTIER.
 *  - NE CORRIGE AUCUNE ERREUR.
 *  - NE CHANGE AUCUN COMPORTEMENT.
 *  - Ajoute uniquement des logs de diagnostic dans la Console.
 *  - Pour désactiver : passer DEBUG_ENABLED = false
 * ============================================================
 */

// ─── 0. INTERRUPTEUR GLOBAL ────────────────────────────────
const DEBUG_ENABLED = true;

if (!DEBUG_ENABLED) {
  console.info('[DEBUG LOGGER] Diagnostic désactivé (DEBUG_ENABLED = false)');
}

// ─── 1. CLASSIFICATION AUTOMATIQUE DES ERREURS SUPABASE ───

/**
 * Retourne la catégorie Supabase précise à partir d'une erreur.
 * @param {object} error - Objet erreur Supabase
 * @param {string} context - Contexte de l'appel (ex: "auth", "from(orders)")
 */
function classifySupabaseError(error, context = '') {
  if (!error) return null;

  const msg = (error.message || error.details || '').toLowerCase();
  const code = String(error.code || '');
  const status = Number(error.status || error.statusCode || 0);
  const hint = (error.hint || '').toLowerCase();

  const ctx = context.toLowerCase();

  // Auth
  if (ctx.includes('auth') || ctx.includes('signin') || ctx.includes('signout') || ctx.includes('session') || ctx.includes('getsession')) {
    if (status === 401 || msg.includes('invalid login') || msg.includes('invalid credentials') || msg.includes('email not confirmed')) return 'Authentication';
    if (msg.includes('jwt') || msg.includes('token') || msg.includes('expired')) return 'JWT';
    if (msg.includes('session')) return 'Session';
    return 'Authentication';
  }

  // RLS / Permissions
  if (code === '42501' || msg.includes('row-level security') || msg.includes('permission denied') || msg.includes('policy') || status === 403) return 'RLS';

  // Auth générique
  if (status === 401 || msg.includes('unauthorized') || msg.includes('not authenticated')) return 'Authentication';

  // JWT
  if (msg.includes('jwt') || msg.includes('token expired') || msg.includes('invalid token')) return 'JWT';

  // Table inexistante
  if (code === '42P01' || msg.includes('does not exist') || msg.includes('relation') || hint.includes('table')) return 'Table inexistante';

  // Colonne inexistante
  if (code === '42703' || msg.includes('column') || hint.includes('column')) return 'Colonne inexistante';

  // Network / Timeout
  if (msg.includes('timeout') || msg.includes('etimedout') || msg.includes('econnrefused') || status === 504) return 'Timeout';
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('failed to fetch') || status === 0) return 'Network';

  // Storage
  if (ctx.includes('storage') || msg.includes('storage') || msg.includes('bucket')) return 'Storage';

  // Edge Function
  if (ctx.includes('functions') || ctx.includes('edge') || status === 500) return 'Edge Function';

  // Database générique
  if (code.startsWith('23') || code.startsWith('22') || code.startsWith('42')) return 'Database';

  // Permissions
  if (status === 403 || msg.includes('forbidden')) return 'Permissions';

  // API générique
  return 'API';
}

// ─── 2. HELPER DE FORMATAGE ────────────────────────────────

function printDivider() {
  console.log('=========================');
}

/**
 * Affiche un rapport de diagnostic complet.
 *
 * @param {object} opts
 * @param {'SUPABASE'|'CODE'} opts.source
 * @param {string} opts.file
 * @param {string} opts.fn          Nom de la fonction
 * @param {string|number|null} opts.line
 * @param {string} opts.action      Ce qui a été exécuté
 * @param {object|null} opts.result Résultat (succès)
 * @param {object|null} opts.error  Objet erreur
 * @param {object} [opts.supabase]  Métadonnées Supabase supplémentaires
 * @param {object} [opts.code]      Métadonnées Code supplémentaires
 */
function _printReport(opts) {
  if (!DEBUG_ENABLED) return;

  const {
    source,
    file,
    fn,
    line,
    action,
    result,
    error,
    supabase: sbMeta = {},
    code: codeMeta = {},
  } = opts;

  const sourceLabel = source === 'SUPABASE' ? '🔵 [SOURCE] SUPABASE' : '🟢 [SOURCE] CODE';
  const hasError = !!error;

  // Groupe principal
  const groupLabel = hasError
    ? `%c[DEBUG] ❌ ${fn} — ${file}`
    : `%c[DEBUG] ✅ ${fn} — ${file}`;
  const groupStyle = hasError
    ? 'color: #ff4d4d; font-weight: bold; font-size: 12px;'
    : 'color: #4dffb4; font-weight: bold; font-size: 12px;';

  console.group(groupLabel, groupStyle);

  printDivider();
  console.log('DEBUG REPORT');
  printDivider();

  console.log(`Source :       ${sourceLabel}`);
  console.log(`Fichier :      ${file}`);
  console.log(`Fonction :     ${fn}`);
  console.log(`Ligne :        ${line ?? 'N/A'}`);
  console.log(`Action :       ${action}`);

  // ── Résultat (succès) ──
  if (!hasError && result !== undefined && result !== null) {
    console.log('');
    console.log('─── RÉSULTAT ───────────────────────────────');
    if (Array.isArray(result)) {
      console.log(`Nombre d'éléments : ${result.length}`);
      if (result.length > 0) console.table(result.slice(0, 5));
    } else if (typeof result === 'object') {
      console.log(result);
    } else {
      console.log(result);
    }
  }

  // ── Erreur ──
  if (hasError) {
    console.log('');
    console.log('─── ERREUR ─────────────────────────────────');

    const errType = error?.name || error?.code || typeof error;
    const errMsg  = error?.message || String(error);
    const errStack = error?.stack || '';

    console.error(`Type :    ${errType}`);
    console.error(`Message : ${errMsg}`);
    if (errStack) {
      console.log('Stack :');
      console.error(errStack);
    }

    // ── Analyse source ──
    console.log('');
    console.log('─── ANALYSE SOURCE ─────────────────────────');

    if (source === 'SUPABASE') {
      const category = sbMeta.category || classifySupabaseError(error, fn);
      console.log(`Catégorie Supabase : ${category}`);
      if (sbMeta.url)     console.log(`URL appelée :        ${sbMeta.url}`);
      if (sbMeta.table)   console.log(`Table :              ${sbMeta.table}`);
      if (sbMeta.method)  console.log(`Méthode :            ${sbMeta.method}`);
      const httpStatus = error?.status || error?.statusCode || sbMeta.status;
      if (httpStatus)     console.log(`Status HTTP :        ${httpStatus}`);
      const sbCode = error?.code || sbMeta.code;
      if (sbCode)         console.log(`Code Supabase :      ${sbCode}`);
      console.log('Erreur complète :');
      console.error(error);
      if (sbMeta.payload !== undefined) {
        console.log('Payload envoyé :');
        console.log(sbMeta.payload);
      }
      if (sbMeta.response !== undefined) {
        console.log('Payload reçu :');
        console.log(sbMeta.response);
      }
    } else {
      // Source CODE
      if (codeMeta.variable)  console.log(`Variable fautive :  ${codeMeta.variable}`);
      if (codeMeta.value !== undefined) console.log(`Valeur :            `, codeMeta.value);
      if (codeMeta.params !== undefined) {
        console.log('Paramètres reçus :');
        console.log(codeMeta.params);
      }
      console.log('Stack complète :');
      console.error(errStack || error);
    }

    // ── Solution probable ──
    const probable = _guessSolution(source, error, sbMeta, codeMeta, fn);
    if (probable) {
      console.log('');
      console.log('─── SOLUTION PROBABLE ──────────────────────');
      console.warn(probable);
    }
  }

  printDivider();
  console.groupEnd();
}

// ─── 3. SUGGESTIONS AUTOMATIQUES ──────────────────────────

function _guessSolution(source, error, sbMeta, codeMeta, fn) {
  if (!error) return null;

  const msg  = (error?.message || '').toLowerCase();
  const code = String(error?.code || '');
  const status = Number(error?.status || 0);

  if (source === 'SUPABASE') {
    const cat = sbMeta.category || classifySupabaseError(error, fn);
    switch (cat) {
      case 'Authentication':
        return '→ Vérifier les identifiants email/password. Vérifier que l\'utilisateur existe dans Supabase Auth.';
      case 'JWT':
        return '→ Le token JWT est expiré ou invalide. Tenter supabase.auth.refreshSession() ou se reconnecter.';
      case 'Session':
        return '→ La session est absente ou expirée. Vérifier persistSession:true dans createClient().';
      case 'RLS':
        return '→ Politique RLS bloquante. Vérifier les policies sur la table dans le Dashboard Supabase → Authentication → Policies.';
      case 'Permissions':
        return '→ Rôle anon/authenticated sans accès. Vérifier les GRANTs et RLS policies.';
      case 'Table inexistante':
        return `→ La table "${sbMeta.table || '?'}" n'existe pas dans le schéma public. Vérifier le nom exact dans Supabase.`;
      case 'Colonne inexistante':
        return `→ Une colonne demandée n'existe pas. Vérifier les colonnes de la table "${sbMeta.table || '?'}".`;
      case 'Network':
        return '→ Problème réseau. Vérifier la connexion internet et la VITE_SUPABASE_URL dans .env.';
      case 'Timeout':
        return '→ La requête a expiré. Vérifier les performances de la requête ou l\'état du serveur Supabase.';
      case 'Storage':
        return '→ Erreur Storage Supabase. Vérifier les buckets, policies et que le fichier existe.';
      case 'Edge Function':
        return '→ Erreur dans une Edge Function. Vérifier les logs dans Supabase → Edge Functions.';
      default:
        return `→ Erreur Supabase générique (${code || status}). Consulter error.message et error.details.`;
    }
  } else {
    // CODE
    if (msg.includes('cannot read') || msg.includes('undefined') || msg.includes('null')) {
      return `→ Accès à une propriété d'une valeur null/undefined. Vérifier ${codeMeta.variable || 'la variable'} avant utilisation.`;
    }
    if (msg.includes('is not a function')) {
      return '→ Appel d\'une fonction sur une valeur qui n\'est pas une fonction. Vérifier le type et l\'import.';
    }
    if (msg.includes('is not defined')) {
      return '→ Variable non définie. Vérifier l\'import ou la déclaration.';
    }
    return '→ Erreur JavaScript côté code. Consulter la stack trace complète.';
  }
}

// ─── 4. API PUBLIQUE — debugLog() ──────────────────────────

/**
 * Log de diagnostic manuel à appeler depuis n'importe quelle fonction.
 *
 * @example
 * import { debugLog } from '../lib/debugLogger';
 * debugLog({
 *   fn: 'fetchProducts',
 *   file: 'products.js',
 *   action: 'SELECT * FROM products',
 *   result: data,
 *   error: error,
 *   source: 'SUPABASE',
 *   supabase: { table: 'products', method: 'SELECT', payload: params }
 * });
 */
export function debugLog(opts) {
  if (!DEBUG_ENABLED) return;
  _printReport(opts);
}

// ─── 5. PROXY SUPABASE — INTERCEPTION AUTOMATIQUE ─────────
//
// Intercepte tous les appels Supabase (from, auth, storage, functions)
// et journalise automatiquement les erreurs + les résultats.

/**
 * Wrap le client Supabase avec un Proxy pour intercepter chaque appel.
 * @param {object} supabaseClient - Instance createClient()
 * @returns {object} - Client proxifié (même interface)
 */
export function wrapSupabaseWithDebug(supabaseClient) {
  if (!DEBUG_ENABLED) return supabaseClient;

  // ── 5a. Proxy pour les opérations de table (from()) ──────
  function wrapQueryBuilder(builder, table, startMethod) {
    if (!builder || typeof builder !== 'object') return builder;

    // ⚠️ IMPORTANT: Only truly terminal methods go here.
    // insert/update/upsert/delete are CHAINING methods — they can be followed
    // by .eq(), .match(), .select(), .single() etc.
    // Putting them here causes the proxy to resolve them as Promises immediately,
    // which strips away any WHERE clause added afterwards (→ error 21000).
    const TERMINAL_METHODS = [
      'then', 'catch', 'finally',
      'single', 'maybeSingle',
      'csv', 'geojson', 'explain',
    ];

    return new Proxy(builder, {
      get(target, prop, receiver) {
        const original = Reflect.get(target, prop, receiver);

        if (typeof original !== 'function') return original;

        return function (...args) {
          const result = original.apply(target, args);

          // On n'intercepte que les méthodes terminales qui retournent une promesse
          if (TERMINAL_METHODS.includes(prop) && result && typeof result.then === 'function') {
            const method = _resolveHttpMethod(prop, startMethod);
            return result.then(
              (res) => {
                if (res && res.error) {
                  _printReport({
                    source: 'SUPABASE',
                    file: 'supabaseClient (proxy)',
                    fn: `supabase.from("${table}").${prop}()`,
                    line: null,
                    action: `${method} → table: ${table}`,
                    result: null,
                    error: res.error,
                    supabase: {
                      table,
                      method,
                      url: `${import.meta.env?.VITE_SUPABASE_URL || ''}/rest/v1/${table}`,
                      payload: args[0] ?? null,
                      response: res,
                      category: classifySupabaseError(res.error, table),
                    },
                  });
                } else if (DEBUG_ENABLED) {
                  // Log succès uniquement pour insert/update/upsert/delete
                  if (['insert', 'update', 'upsert', 'delete'].includes(prop)) {
                    _printReport({
                      source: 'SUPABASE',
                      file: 'supabaseClient (proxy)',
                      fn: `supabase.from("${table}").${prop}()`,
                      line: null,
                      action: `${method} → table: ${table} ✅`,
                      result: res?.data,
                      error: null,
                      supabase: {
                        table,
                        method,
                        payload: args[0] ?? null,
                        response: res?.data,
                      },
                    });
                  }
                }
                return res;
              },
              (err) => {
                _printReport({
                  source: 'SUPABASE',
                  file: 'supabaseClient (proxy)',
                  fn: `supabase.from("${table}").${prop}()`,
                  line: null,
                  action: `${method} → table: ${table}`,
                  result: null,
                  error: err,
                  supabase: {
                    table,
                    method,
                    url: `${import.meta.env?.VITE_SUPABASE_URL || ''}/rest/v1/${table}`,
                    payload: args[0] ?? null,
                    category: classifySupabaseError(err, table),
                  },
                });
                throw err;
              }
            );
          }

          // Pour les méthodes de chaînage (filter, eq, order…) → re-wrapper le résultat
          if (result && typeof result === 'object' && typeof result.then === 'function') {
            return wrapQueryBuilder(result, table, startMethod || prop);
          }
          if (result && typeof result === 'object') {
            return wrapQueryBuilder(result, table, startMethod || prop);
          }
          return result;
        };
      },
    });
  }

  function _resolveHttpMethod(prop, startMethod) {
    const methodMap = {
      insert: 'INSERT',
      update: 'UPDATE',
      upsert: 'UPSERT',
      delete: 'DELETE',
      select: 'SELECT',
    };
    return methodMap[prop] || methodMap[startMethod] || 'SELECT';
  }

  // ── 5b. Proxy pour supabase.auth ─────────────────────────
  function wrapAuthModule(auth) {
    if (!auth || typeof auth !== 'object') return auth;

    const AUTH_METHODS = [
      'signInWithPassword', 'signUp', 'signOut', 'signInWithOAuth',
      'getSession', 'getUser', 'refreshSession', 'resetPasswordForEmail',
      'updateUser', 'setSession',
    ];

    return new Proxy(auth, {
      get(target, prop, receiver) {
        const original = Reflect.get(target, prop, receiver);

        if (AUTH_METHODS.includes(prop) && typeof original === 'function') {
          return async function (...args) {
            const payload = args[0] || null;

            // Masquer le mot de passe dans les logs
            const safePaylod = payload ? {
              ...payload,
              ...(payload.password ? { password: '***' } : {}),
            } : null;

            try {
              const res = await original.apply(target, args);

              if (res?.error) {
                _printReport({
                  source: 'SUPABASE',
                  file: 'supabaseClient (proxy auth)',
                  fn: `supabase.auth.${prop}()`,
                  line: null,
                  action: `Auth → ${prop}`,
                  result: null,
                  error: res.error,
                  supabase: {
                    table: 'auth',
                    method: prop.toUpperCase(),
                    url: `${import.meta.env?.VITE_SUPABASE_URL || ''}/auth/v1/${_authEndpoint(prop)}`,
                    payload: safePaylod,
                    response: res,
                    category: classifySupabaseError(res.error, prop),
                  },
                });
              } else if (['signInWithPassword', 'signUp', 'signOut'].includes(prop)) {
                // Log succès auth uniquement pour les opérations importantes
                _printReport({
                  source: 'SUPABASE',
                  file: 'supabaseClient (proxy auth)',
                  fn: `supabase.auth.${prop}()`,
                  line: null,
                  action: `Auth → ${prop} ✅`,
                  result: res?.data?.user
                    ? { id: res.data.user.id, email: res.data.user.email }
                    : res?.data,
                  error: null,
                  supabase: {
                    table: 'auth',
                    method: prop.toUpperCase(),
                    payload: safePaylod,
                  },
                });
              }

              return res;
            } catch (err) {
              _printReport({
                source: 'SUPABASE',
                file: 'supabaseClient (proxy auth)',
                fn: `supabase.auth.${prop}()`,
                line: null,
                action: `Auth → ${prop}`,
                result: null,
                error: err,
                supabase: {
                  table: 'auth',
                  method: prop.toUpperCase(),
                  url: `${import.meta.env?.VITE_SUPABASE_URL || ''}/auth/v1/${_authEndpoint(prop)}`,
                  payload: safePaylod,
                  category: classifySupabaseError(err, prop),
                },
              });
              throw err;
            }
          };
        }

        return original;
      },
    });
  }

  function _authEndpoint(method) {
    const map = {
      signInWithPassword: 'token?grant_type=password',
      signUp: 'signup',
      signOut: 'logout',
      getSession: 'session',
      getUser: 'user',
      refreshSession: 'token?grant_type=refresh_token',
      resetPasswordForEmail: 'recover',
    };
    return map[method] || method;
  }

  // ── 5c. Proxy principal du client Supabase ────────────────
  return new Proxy(supabaseClient, {
    get(target, prop, receiver) {
      if (prop === 'from') {
        return (tableName) => {
          const builder = target.from(tableName);
          return wrapQueryBuilder(builder, tableName, null);
        };
      }

      if (prop === 'auth') {
        return wrapAuthModule(target.auth);
      }

      return Reflect.get(target, prop, receiver);
    },
  });
}

// ─── 6. INITIALISATION ─────────────────────────────────────

if (DEBUG_ENABLED) {
  console.group('%c[DEBUG LOGGER] Système de diagnostic activé', 'color: #ffd700; font-weight: bold; font-size: 13px;');
  console.log('📋 Interception : supabase.from() + supabase.auth.*');
  console.log('📋 Aucune logique métier modifiée.');
  console.log('📋 Pour désactiver : mettre DEBUG_ENABLED = false dans debugLogger.js');
  console.log('📋 API manuelle : import { debugLog } from "./lib/debugLogger"');
  console.groupEnd();
}
