'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client';

// Definimos la forma de un Plato para que TypeScript nos ayude
export interface Plato {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  categoria: 'entradas' | 'sopas' | 'platos fuertes' | 'postres' | 'bebidas';
  disponible: boolean;
}

export function usePlatos(categoriaSeleccionada?: string) {
  const [platos, setPlatos] = useState<Plato[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlatos = async () => {
      setLoading(true);
      
      // Iniciamos la consulta a la tabla 'platos'
      let query = supabase.from('platos').select('*').eq('disponible', true);

      // Si el usuario eligió una categoría, filtramos en la base de datos
      if (categoriaSeleccionada && categoriaSeleccionada !== 'todos') {
        query = query.eq('categoria', categoriaSeleccionada);
      }

      const { data, error } = await query;

      if (error) {
        setError(error.message);
      } else {
        setPlatos(data as Plato[]);
      }
      setLoading(false);
    };

    fetchPlatos();
  }, [categoriaSeleccionada]); // Se vuelve a ejecutar si cambias de categoría

  return { platos, loading, error };
}