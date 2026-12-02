export type Status = 'published' | 'reserved' | 'completed' | 'cancelled';

export const STATUS_LABEL: Record<Status, string> = {
  published: 'Disponível',
  reserved: 'Reservado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

export interface Categoria {
  id: number;
  nome: string;
}

export interface Anuncio {
  id: number;
  titulo: string;
  descricao: string;
  preco: number;
  localizacao: string;
  quartos: number;
  banheiros: number;
  status: Status;
  categoriaId: number;
  fotos?: string[];
  telefone?: string;
  regras?: string[];
  outrasRegras?: string;
  comodidades?: string[];
  moradores?: number | null;
}

export type AnuncioInput = Omit<Anuncio, 'id' | 'status' | 'telefone'> & { status?: Status };

export interface Perfil {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
}
