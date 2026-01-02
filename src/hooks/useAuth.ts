'use client';
import { useState } from 'react';
import { supabase } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

// Definimos una interfaz para el retorno del hook (opcional pero ayuda mucho)
export function useAuth() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  /**
   * Función de inicio de sesión
   * @param email - Correo del admin
   * @param password - Contraseña del admin
   * @param redirectTo - Ruta a la que se enviará tras éxito
   */
  const login = async (email: string, password: string, redirectTo: string = '/admin'): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      });
      
      if (authError) {
        // Traducimos errores comunes para una mejor experiencia de usuario
        if (authError.message === 'Invalid login credentials') {
          setError('Credenciales incorrectas. Revisa tu correo o contraseña.');
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return false;
      }

      // Si todo sale bien, refrescamos y redirigimos
      router.push(redirectTo);
      router.refresh();
      return true;

    } catch (err) {
      setError('Ocurrió un error inesperado al intentar iniciar sesión.');
      setLoading(false);
      return false;
    }
  };

  /**
   * Función de cierre de sesión
   */
  const logout = async (): Promise<void> => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return { login, logout, loading, error };
}