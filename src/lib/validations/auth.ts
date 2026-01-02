import { z } from 'zod';

// Esquema de validación para el Login
export const loginSchema = z.object({
  email: z.string()
    .email('Introduce un correo electrónico válido')
    .min(1, 'El correo es obligatorio'),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

// Tipo de TypeScript para el formulario
export type LoginFormValues = z.infer<typeof loginSchema>;