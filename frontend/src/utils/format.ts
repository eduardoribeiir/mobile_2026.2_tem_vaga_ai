export const formatPreco = (v: number) =>
  `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const initials = (nome?: string) =>
  (nome ?? '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';

export const firstName = (nome?: string) => (nome ?? '').trim().split(/\s+/)[0] ?? '';

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** Retorna lista de requisitos de senha não atendidos (mín. 8, 1 maiúscula, 1 número — conforme protótipo). */
export const passwordIssues = (v: string) => {
  const r: string[] = [];
  if (v.length < 8) r.push('8 caracteres');
  if (!/[A-Z]/.test(v)) r.push('1 letra maiúscula');
  if (!/\d/.test(v)) r.push('1 número');
  return r;
};
export const isTelefone = (telefone: string): boolean => /^\d{10,11}$/.test(telefone.replace(/\D/g, ''));
