'use client';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormValues } from '../../lib/validations/auth';

export default function LoginForm() {
  const { login, loading, error: authError } = useAuth();

  // Configuramos el formulario con Zod
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    await login(data.email, data.password);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 p-4">
      <div className="w-full max-w-md z-10">
        <form 
          onSubmit={handleSubmit(onSubmit)} 
          className="bg-white p-10 rounded-2xl shadow-xl border border-green-100"
        >
          <h2 className="text-2xl font-bold text-center mb-6">Panel Admin</h2>
          
          {(authError || errors.email || errors.password) && (
            <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
              {authError || errors.email?.message || errors.password?.message}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input 
                {...register('email')}
                type="email"
                className={`w-full mt-1 p-3 border rounded-xl outline-none transition-all ${
                  errors.email ? 'border-red-500 focus:ring-red-200' : 'focus:ring-green-500 border-gray-200'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input 
                {...register('password')}
                type="password"
                className={`w-full mt-1 p-3 border rounded-xl outline-none transition-all ${
                  errors.password ? 'border-red-500 focus:ring-red-200' : 'focus:ring-green-500 border-gray-200'
                }`}
              />
            </div>

            <button 
              disabled={loading}
              className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl disabled:bg-gray-400 transition-all"
            >
              {loading ? 'Cargando...' : 'Entrar al Panel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}