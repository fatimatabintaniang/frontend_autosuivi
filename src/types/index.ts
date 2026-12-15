// Enums alignés avec le backend Spring Boot (sn.autosuivi.autosuivi.enums)

export type Role = 'PROPRIETAIRE' | 'ADMINISTRATEUR';
export type TypeVehicule = 'VOITURE' | 'MOTO';
export type TypeContrat = 'MENSUEL' | 'TRIMESTRIEL' | 'ANNUEL';
export type TypeIntervention = 'VIDANGE' | 'REVISION' | 'REPARATION' | 'CONTROLE' | 'AUTRE';

// --- Authentification & Utilisateurs ---

export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
}

export interface InscriptionRequest {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
}

export interface ConnexionRequest {
  email: string;
  motDePasse: string;
}

export interface ConnexionResponse {
  jeton: string;
  type: string;
  expireDansSecondes: number;
  utilisateur: Utilisateur;
}

export interface CompteAdmin {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  actif: boolean;
}

// --- Véhicules ---

export interface Vehicule {
  id: number;
  type: TypeVehicule;
  marque: string;
  modele: string;
  immatriculation: string;
  annee: number | null;
}

export interface VehiculeRequest {
  type: TypeVehicule;
  marque: string;
  modele: string;
  immatriculation: string;
  annee?: number | null;
}

// --- Assurances ---

export interface Assurance {
  id: number;
  vehiculeId: number;
  compagnie: string;
  typeContrat: TypeContrat;
  dateDebut: string;
  dateFin: string;
  joursRestants: number;
  expiree: boolean;
  renouvelee: boolean;
}

export interface AssuranceRequest {
  compagnie: string;
  typeContrat: TypeContrat;
  dateDebut: string;
  dateFin: string;
}

export interface RenouvellementRequest {
  dateDebut?: string;
  dateFin: string;
  compagnie?: string;
  typeContrat?: TypeContrat;
}

// --- Interventions ---

export interface Intervention {
  id: number;
  vehiculeId: number;
  date: string;
  type: TypeIntervention;
  kilometrage: number | null;
  cout: number | null;
  description: string | null;
}

export interface InterventionRequest {
  date: string;
  type: TypeIntervention;
  kilometrage?: number | null;
  cout?: number | null;
  description?: string | null;
}

// --- Tableaux de bord & Rappels ---

export interface Echeance {
  assuranceId: number;
  vehiculeId: number;
  vehicule: string;
  immatriculation: string;
  compagnie: string;
  dateFin: string;
  joursRestants: number;
}

export interface TableauDeBordProprietaire {
  date: string;
  joursAlerte: number;
  nombreVehicules: number;
  vehiculesSansAssurance: number;
  expirees: Echeance[];
  expirantBientot: Echeance[];
}

export interface TableauDeBordAdmin {
  date: string;
  joursAlerte: number;
  utilisateurs: {
    total: number;
    actifs: number;
    desactives: number;
    proprietaires: number;
    administrateurs: number;
  };
  vehicules: {
    total: number;
    voitures: number;
    motos: number;
    sansAssurance: number;
  };
  assurances: {
    enCours: number;
    expirantBientot: number;
    expirees: number;
  };
  rappels: {
    envoyes: number;
    envoyesSur7Jours: number;
    enEchec: number;
  };
  interventions: number;
}

export interface RapportRappels {
  date: string;
  envoyes: number;
  echecs: number;
  ignores: number;
}

