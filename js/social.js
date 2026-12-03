// DRACOLIA — multijoueur / amis : modèle de données + adaptateur local (pas de serveur pour l'instant).
// Pour brancher un vrai backend gratuit plus tard (Firebase / Supabase, connexion Facebook),
// il suffit d'écrire un adaptateur qui respecte la même interface que LocalAdapter.
export const FRIENDS_ENABLED = false;

/**
 * Profil public d'un joueur (ce qui est partagé avec les amis)
 * @typedef {{ id:string, name:string, level:number, avatar:string, islandSnapshot: IslandSnapshot, updatedAt:number }} PublicProfile
 * Instantané d'île en lecture seule pour les visites
 * @typedef {{ habs: Object<string,{lvl:number}>, dragons: {sp:string,lvl:number,hab:string|null}[], showcase:string }} IslandSnapshot
 * Prêt d'un dragon pour un croisement (le dragon ne quitte pas l'île du prêteur)
 * @typedef {{ id:string, from:string, to:string, dragon:{sp:string,lvl:number}, expiresAt:number, used:boolean }} DragonLoan
 * Défi JcJ asynchrone : on combat l'équipe enregistrée de l'ami, pilotée par l'IA
 * @typedef {{ id:string, challenger:string, defender:string, defenderTeam:{sp:string,lvl:number,runes:string[]}[], seed:number, result:'win'|'lose'|null, at:number }} PvPChallenge
 * Liste d'amis
 * @typedef {{ id:string, status:'pending'|'accepted', since:number }} FriendLink
 */
export class LocalAdapter {
  async me() { return null; }
  async listFriends() { return []; }
  async addFriendByCode(_code) { throw new Error('bientôt'); }
  async getIsland(_friendId) { return null; }
  async lendDragon(_friendId, _dragonUid) { throw new Error('bientôt'); }
  async borrowedDragons() { return []; }
  async sendChallenge(_friendId) { throw new Error('bientôt'); }
  async publishProfile(_state) { return true; }
}
export const adapter = new LocalAdapter();
export function socialInfo() { return 'Visite les îles de tes potes, emprunte leurs dragons pour tes croisements et défie-les en combat JcJ. Il faudra un compte (connexion Facebook prévue).'; }
export function demoFriends() { return [{ name: 'Nova', level: 12, dragons: 9, showcase: 'tempetin' }, { name: 'Kenzo', level: 7, dragons: 5, showcase: 'pyrocorne' }]; }
