import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const PROCESS_STATUSES = ["pendente", "concluido", "atrasado"] as const;

export interface Process {
  protocol: string;
  name: string;
  responsible: string;
  entrydate: string;
  deadline: string;
  status: string;
  observations: string;
}

const COLUMNS = "protocol, name, responsible, entrydate, deadline, status, observations";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida")
  .refine((v) => !Number.isNaN(Date.parse(v)), "Data inválida");

// Validação no cliente (UX + defesa em profundidade). A barreira real está
// no banco: RLS + CHECK constraints na migration do Supabase.
const processInputSchema = z.object({
  name: z.string().trim().min(1, "Nome obrigatório").max(200),
  responsible: z.string().trim().max(120).default(""),
  entrydate: isoDate,
  deadline: isoDate,
  status: z.enum(PROCESS_STATUSES),
  observations: z.string().max(5000).default(""),
});

const protocolSchema = z.string().regex(/^[A-Za-z0-9-]{1,64}$/, "Protocolo inválido");

export type ProcessInput = z.infer<typeof processInputSchema>;

function normalize(row: Record<string, unknown>): Process {
  return {
    protocol: String(row.protocol ?? ""),
    name: String(row.name ?? ""),
    responsible: String(row.responsible ?? ""),
    entrydate: String(row.entrydate ?? ""),
    deadline: String(row.deadline ?? ""),
    status: String(row.status ?? ""),
    observations: String(row.observations ?? ""),
  };
}

function generateProtocol(): string {
  // Timestamp mantém a ordem legível; o sufixo aleatório evita colisões e
  // protocolos previsíveis.
  const random = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  return `${Date.now()}-${random}`;
}

export const processService = {
  async getAll(): Promise<Process[]> {
    const { data, error } = await supabase
      .from("processes")
      .select(COLUMNS)
      .order("entrydate", { ascending: false });

    if (error) throw error;
    return (data ?? []).map(normalize);
  },

  async getByProtocol(protocol: string): Promise<Process> {
    const safeProtocol = protocolSchema.parse(protocol);
    const { data, error } = await supabase
      .from("processes")
      .select(COLUMNS)
      .eq("protocol", safeProtocol)
      .single();

    if (error) throw error;
    return normalize(data);
  },

  async create(input: Omit<Process, "protocol">): Promise<Process> {
    const process = processInputSchema.parse(input);
    const { data, error } = await supabase
      .from("processes")
      .insert([{ ...process, protocol: generateProtocol() }])
      .select(COLUMNS)
      .single();

    if (error) throw error;
    return normalize(data);
  },

  async update(protocol: string, input: Omit<Process, "protocol">): Promise<Process> {
    const safeProtocol = protocolSchema.parse(protocol);
    const process = processInputSchema.parse(input);
    const { data, error } = await supabase
      .from("processes")
      .update(process)
      .eq("protocol", safeProtocol)
      .select(COLUMNS)
      .single();

    if (error) throw error;
    return normalize(data);
  },

  async delete(protocol: string): Promise<void> {
    const safeProtocol = protocolSchema.parse(protocol);
    const { error } = await supabase.from("processes").delete().eq("protocol", safeProtocol);

    if (error) throw error;
  },
};
