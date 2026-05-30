import { Suspense } from 'react';
import AuthContainer from '@/components/Login/AuthContainer';
import ResetPasswordForm from '@/components/Login/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <AuthContainer 
      title="Crea una contraseña más fuerte."
      subtitle="La seguridad de tus cultivos es nuestra prioridad."
      showMascot={false}
    >
      <Suspense fallback={<div>Cargando...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthContainer>
  );
}
