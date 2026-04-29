export interface SujetPayload {
  titre: string;
  contenu: string;
}

export interface CommentairePayload {
  contenu: string;
}

export interface CommentaireResponse {
  id: number;
  contenu: string;
  auteurName?: string | null;
  createdAt?: string | null;
  message?: string;
}

export interface SujetResponse {
  id: number;
  titre: string;
  contenu: string;
  auteurName?: string | null;
  createdAt?: string | null;
  commentaires: CommentaireResponse[];
  mentorName?: string | null;
}
