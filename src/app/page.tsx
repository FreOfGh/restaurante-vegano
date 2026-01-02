'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { usePlatos, Plato } from '@/hooks/usePlatos';
import { useCart } from '@/store/useCar';
import { 
  Leaf, ShoppingBasket, Plus, Trash2, MapPin, Phone, Clock, Utensils
} from 'lucide-react';

// Shadcn UI
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";

export default function IndexPage() {
  const [info, setInfo] = useState<any>(null);
  const { platos, loading } = usePlatos('todos'); // Cargamos todos para agruparlos
  const { items, addItem, removeItem, totalItems, totalPrice } = useCart();
  
  // SOLUCIÓN AL BUG DEL CERO: Estado para hidratación
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    supabase.from('configuracion').select('*').single().then(({ data }) => setInfo(data));
  }, []);

  // AGRUPACIÓN ESTILO RAPPI
  const categorias = ['entradas', 'sopas', 'platos fuertes', 'postres', 'bebidas'];
  
  const scrollToCategory = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100; // Ajuste para el header sticky
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  if (!mounted) return null; // Evita el salto de hidratación

  return (
    <div className="min-h-screen bg-white">
      {/* HEADER ESTILO APP */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-green-100 p-2 rounded-full">
              <Leaf className="text-green-600" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">{info?.nombre_restaurante || 'Cargando...'}</h1>
              <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                <MapPin size={10}/> {info?.direccion}
              </p>
            </div>
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700 rounded-full h-10 px-5 gap-2 relative">
                <ShoppingBasket size={18} />
                <span className="font-bold">Ver Canasta</span>
                {totalItems() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                    {totalItems()}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent>
              {/* ... Contenido del carrito (igual al anterior) ... */}
              <SheetHeader><SheetTitle>Tu Canasta</SheetTitle></SheetHeader>
              <div className="flex-1 overflow-y-auto py-4">
{items.map((item: any) => (
  <div key={item.id} className="flex justify-between py-4 border-b border-slate-100 last:border-0">
    <div className="flex gap-3">
      <img src={item.imagen_url} className="w-12 h-12 rounded-lg object-cover" alt="" />
      <div>
        <p className="font-bold text-sm text-slate-800">{item.quantity}x {item.nombre}</p>
        <p className="text-xs text-green-600 font-semibold">${(item.precio * item.quantity).toLocaleString()}</p>
      </div>
    </div>
    <Button 
      variant="ghost" 
      size="icon" 
      onClick={() => removeItem(item.id)} 
      className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50"
    >
      <Trash2 size={16}/>
    </Button>
  </div>
))}
              </div>
              <SheetFooter className="border-t pt-4">
                 <div className="w-full mb-4">
                    <div className="flex justify-between font-bold text-lg">
                       <span>Total</span>
                       <span>${(totalPrice() * 1.05).toLocaleString()}</span>
                    </div>
                 </div>
                 <Button className="w-full bg-green-600 h-12 rounded-xl">Pedir ahora</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>

        {/* SELECTOR DE CATEGORÍAS TIPO RAPPI */}
        <nav className="max-w-5xl mx-auto px-4 py-2 flex gap-4 overflow-x-auto no-scrollbar border-t">
          {categorias.map(cat => (
            <button
              key={cat}
              onClick={() => scrollToCategory(cat)}
              className="whitespace-nowrap text-sm font-medium text-slate-600 hover:text-green-600 capitalize py-1 transition-colors"
            >
              {cat}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* SECCIONES POR CATEGORÍA */}
        {loading ? (
          <div className="space-y-10 animate-pulse">
            <div className="h-40 bg-slate-100 rounded-3xl" />
            <div className="h-40 bg-slate-100 rounded-3xl" />
          </div>
        ) : (
          categorias.map(cat => {
            const platosPorCat = platos.filter(p => p.categoria === cat);
            if (platosPorCat.length === 0) return null;

            return (
              <section key={cat} id={cat} className="mb-12 scroll-mt-32">
                <h2 className="text-2xl font-black text-slate-800 capitalize mb-6 flex items-center gap-2">
                  <div className="w-2 h-8 bg-green-500 rounded-full" />
                  {cat}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {platosPorCat.map(plato => (
                    <Card key={plato.id} className="flex flex-row overflow-hidden border-slate-100 shadow-none hover:border-green-200 transition-colors rounded-2xl p-4 gap-4 items-center">
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-800 uppercase text-sm tracking-tight">{plato.nombre}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 font-medium">{plato.descripcion}</p>
                        <p className="mt-3 font-black text-green-700 text-lg">${plato.precio.toLocaleString()}</p>
                        <Button 
                          onClick={() => addItem(plato)}
                          className="mt-2 h-8 bg-slate-100 text-slate-900 hover:bg-green-600 hover:text-white rounded-lg gap-1 text-xs"
                        >
                          <Plus size={14} /> Agregar
                        </Button>
                      </div>
                      <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0 relative">
                        <img 
                          src={plato.imagen_url} 
                          alt={plato.nombre}
                          className="w-full h-full object-cover rounded-2xl" 
                        />
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>
    </div>
  );
}