export interface EtapePayload {
  titre: string;
  description: string;
}

export interface GuidePayload {
  titre: string;
  contenu: string;
  etapes: EtapePayload[];
}

export interface EtapeResponse {
  id?: number;
  titre: string;
  description: string;
}

export interface GuideResponse {
  id: number;
  titre: string;
  contenu: string;
  mentorName?: string | null;
  createdAt?: string | null;
  etapes: EtapeResponse[];
}

export interface GuideApiResponse extends GuideResponse {}
