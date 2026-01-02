'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { usePlatos, Plato } from '@/hooks/usePlatos';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { platoSchema, PlatoFormValues } from '@/lib/validations/platos';
import { 
  Plus, Pencil, Trash2, Loader2, Upload, 
  Utensils, Leaf, Coffee, Pizza, IceCream 
} from 'lucide-react';

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

// Mapeo de iconos para evitar el error de "variant"
const CATEGORIA_ICONOS: Record<string, any> = {
  entradas: Leaf,
  sopas: Coffee,
  'platos fuertes': Pizza,
  postres: IceCream,
  bebidas: Coffee,
};

export default function AdminCRUD() {
  const { platos, loading } = usePlatos('todos');
  const [isOpening, setIsOpening] = useState(false);
  const [editingPlato, setEditingPlato] = useState<Plato | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<PlatoFormValues>({
    resolver: zodResolver(platoSchema) as any, // Casting para evitar conflicto de tipos Zod/HookForm
    defaultValues: {
      nombre: '',
      descripcion: '',
      precio: 0,
      categoria: 'platos fuertes',
      disponible: true
    }
  });

  // Función para subir imagen a Supabase Storage
  const uploadImage = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('Fotos-comida-restaurante')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage.from('platos').getPublicUrl(fileName);
    return publicUrl;
  };

  const onSubmit = async (values: PlatoFormValues) => {
    setIsSaving(true);
    try {
      let finalImageUrl = editingPlato?.imagen_url || '';

      if (imageFile) {
        finalImageUrl = await uploadImage(imageFile);
      }

      if (editingPlato) {
        await supabase.from('platos').update({ ...values, imagen_url: finalImageUrl }).eq('id', editingPlato.id);
      } else {
        await supabase.from('platos').insert([{ ...values, imagen_url: finalImageUrl }]);
      }

      reset();
      setImageFile(null);
      setEditingPlato(null);
      setIsOpening(false);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Error al procesar el plato");
    } finally {
      setIsSaving(false);
    }
  };

  const deletePlato = async (plato: Plato) => {
    if (confirm(`¿Estás seguro de eliminar "${plato.nombre}"?`)) {
      // 1. Opcional: Borrar imagen del storage si quieres ahorrar espacio
      if (plato.imagen_url) {
        const fileName = plato.imagen_url.split('/').pop();
        if (fileName) await supabase.storage.from('platos').remove([fileName]);
      }
      
      // 2. Borrar registro de la DB
      await supabase.from('platos').delete().eq('id', plato.id);
      window.location.reload();
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-white">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
            MENU <span className="text-green-600">MANAGER</span>
          </h1>
          <p className="text-slate-500 font-medium">Panel de administración de platos</p>
        </div>
        
        <Dialog open={isOpening} onOpenChange={(open) => { setIsOpening(open); if(!open) { setEditingPlato(null); reset(); } }}>
          <DialogTrigger asChild>
            <Button className="rounded-2xl bg-slate-900 hover:bg-green-600 h-14 px-8 transition-all shadow-xl hover:shadow-green-200">
              <Plus className="mr-2" size={20} /> AGREGAR PLATO
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] p-8 border-none shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                {editingPlato ? 'Editar Plato' : 'Nuevo Plato'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-4">
              <div className="space-y-1">
                <Input {...register('nombre')} placeholder="Nombre del plato" className="h-12 rounded-xl bg-slate-50 border-none" />
                {errors.nombre && <p className="text-xs text-red-500 ml-2">{errors.nombre.message}</p>}
              </div>

              <Textarea {...register('descripcion')} placeholder="Descripción..." className="rounded-xl bg-slate-50 border-none min-h-[100px]" />
              
              <div className="grid grid-cols-2 gap-4">
                <Input {...register('precio')} type="number" placeholder="Precio ($)" className="h-12 rounded-xl bg-slate-50 border-none" />
                <Select onValueChange={(val) => setValue('categoria', val as any)} defaultValue={editingPlato?.categoria}>
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none">
                    <SelectValue placeholder="Categoría" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="entradas">Entradas</SelectItem>
                    <SelectItem value="sopas">Sopas</SelectItem>
                    <SelectItem value="platos fuertes">Platos Fuertes</SelectItem>
                    <SelectItem value="postres">Postres</SelectItem>
                    <SelectItem value="bebidas">Bebidas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="border-2 border-dashed border-slate-100 p-6 rounded-[2rem] text-center hover:bg-slate-50 transition-colors group">
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                  <div className="flex flex-col items-center gap-2">
                    <Upload size={28} className="text-slate-300 group-hover:text-green-500 transition-colors" />
                    <span className="text-sm font-bold text-slate-400">
                      {imageFile ? imageFile.name : 'Subir fotografía'}
                    </span>
                  </div>
                </label>
              </div>

              <Button type="submit" disabled={isSaving} className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-700 text-lg font-bold shadow-lg shadow-green-100">
                {isSaving ? <Loader2 className="animate-spin" /> : 'GUARDAR CAMBIOS'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-none">
              <TableHead className="py-5 px-8">PLATO</TableHead>
              <TableHead>CATEGORÍA</TableHead>
              <TableHead>PRECIO</TableHead>
              <TableHead className="text-right px-8">ACCIONES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="animate-spin mx-auto text-slate-300" /></TableCell></TableRow>
            ) : platos.map((plato) => {
              const Icono = CATEGORIA_ICONOS[plato.categoria] || Utensils;
              return (
                <TableRow key={plato.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                  <TableCell className="py-4 px-8">
                    <div className="flex items-center gap-4">
                      <img src={plato.imagen_url} className="w-14 h-14 rounded-2xl object-cover shadow-sm" />
                      <div>
                        <p className="font-bold text-slate-800">{plato.nombre}</p>
                        <p className="text-xs text-slate-400 font-medium line-clamp-1">{plato.descripcion}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-slate-500">
                      <Icono size={14} />
                      <Badge variant="outline" className="capitalize border-slate-200 font-semibold">{plato.categoria}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-black text-slate-700">
                    ${plato.precio.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right px-8 space-x-2">
                    <Button variant="ghost" size="icon" className="hover:bg-blue-50 text-blue-500 rounded-xl" 
                      onClick={() => {
                        setEditingPlato(plato);
                        setValue('nombre', plato.nombre);
                        setValue('precio', plato.precio);
                        setValue('categoria', plato.categoria);
                        setValue('descripcion', plato.descripcion);
                        setIsOpening(true);
                    }}>
                      <Pencil size={18} />
                    </Button>
                    <Button variant="ghost" size="icon" className="hover:bg-red-50 text-red-500 rounded-xl" onClick={() => deletePlato(plato)}>
                      <Trash2 size={18} />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}