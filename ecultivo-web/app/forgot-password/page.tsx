import AuthContainer from '@/components/Login/AuthContainer';
import ForgotPasswordForm from '@/components/Login/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <AuthContainer 
      title="Recupera tu acceso."
      subtitle="No te preocupes, a todos se nos olvida de vez en cuando."
      showMascot={false}
    >
      <ForgotPasswordForm />
    </AuthContainer>
  );
}
