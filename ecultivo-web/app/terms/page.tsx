import { LegalLayout, LegalSection } from '@/components/UI/LegalLayout';

export const metadata = {
  title: 'Términos de Servicio | ECultivo',
  description: 'Condiciones de uso y términos legales de la plataforma ECultivo.',
};

export default function TermsPage() {
  return (
    <LegalLayout title="Términos de Servicio" lastUpdated="19 de Abril, 2026">
      <LegalSection title="1. Aceptación de los Términos">
        <p>
          Al acceder y utilizar la plataforma ECultivo, usted acepta estar sujeto a estos Términos de Servicio. Si no está de acuerdo con alguno de estos términos, le solicitamos que no utilice nuestro servicio.
        </p>
      </LegalSection>

      <LegalSection title="2. Descripción del Servicio">
        <p>
          ECultivo proporciona herramientas de monitoreo inteligente para cultivos mediante sensores IoT. El servicio incluye el acceso al panel de control, análisis de datos en tiempo real y notificaciones sobre el estado de sus plantas.
        </p>
      </LegalSection>

      <LegalSection title="3. Responsabilidades del Usuario">
        <p>Como usuario de ECultivo, usted se compromete a:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Proporcionar información verídica y actualizada al registrarse.</li>
          <li>Mantener la seguridad y confidencialidad de su cuenta y contraseña.</li>
          <li>Utilizar el hardware y software de manera responsable y conforme a las leyes aplicables.</li>
          <li>No intentar interferir con el funcionamiento correcto de los servidores o la red.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Propiedad Intelectual">
        <p>
          Todo el contenido disponible en la plataforma, incluyendo código, diseños, logotipos y algoritmos de análisis de datos, es propiedad exclusiva de ECultivo o sus licenciantes y está protegido por leyes de propiedad intelectual.
        </p>
      </LegalSection>

      <LegalSection title="5. Limitación de Responsabilidad">
        <p>
          ECultivo proporciona herramientas de monitoreo, pero no garantiza la supervivencia absoluta de los cultivos. Los factores ambientales externos fuera de nuestro control pueden afectar los resultados. No somos responsables por pérdidas económicas derivadas de fallos en el equipo o interpretación de datos.
        </p>
      </LegalSection>

      <LegalSection title="6. Modificaciones">
        <p>
          Nos reservamos el derecho de modificar estos términos en cualquier momento. El uso continuado de la plataforma después de dichos cambios constituye la aceptación de los nuevos términos.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
