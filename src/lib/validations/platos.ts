import { z } from 'zod';

// src/lib/validations/platos.ts
export const platoSchema = z.object({
  nombre: z.string().min(3, 'Nombre muy corto'),
  descripcion: z.string().min(5, 'Añade una descripción'),
precio: z.coerce.number()
  .min(1, 'El precio debe ser mayor a 0')
  .or(z.nan().transform(() => 0)),  categoria: z.enum(['entradas', 'sopas', 'platos fuertes', 'postres', 'bebidas']),
  disponible: z.boolean().default(true),
});

export type PlatoFormValues = z.infer<typeof platoSchema>;