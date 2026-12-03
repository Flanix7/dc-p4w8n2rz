// DRACOLIA v0.5 — configuration des services en ligne.
// AUCUN secret ici. Les valeurs Firebase « web » ne sont pas secrètes, mais tant qu'elles sont vides,
// la connexion Google / Facebook et la sauvegarde cloud restent désactivées (« Bientôt »).
// Pour activer : voir docs/ONLINE.md (créer le projet Firebase gratuit « Spark » et l'app Meta).
export const FIREBASE = {
  apiKey: '',            // ex. depuis la console Firebase > Paramètres du projet > Vos applications (web)
  authDomain: '',        // <projet>.firebaseapp.com
  projectId: '',
  appId: '',
};
export const PROVIDERS = { google: false, facebook: false }; // passer à true une fois configurés dans Firebase Auth
export const ONLINE = !!(FIREBASE.apiKey && FIREBASE.projectId);
