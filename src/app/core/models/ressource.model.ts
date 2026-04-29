export interface RessourcePayload {
  titre: string;
  description: string;
  type: string;
  url: string;
}

export interface RessourceResponse {
  id: number;
  titre: string;
  description: string;
  type: string;
  url: string;
  mentorName?: string | null;
  createdAt?: string | null;
  title?: string;
  contenu?: string;
  lien?: string;
  dateCreation?: string | null;
  auteur?: string | null;
}
