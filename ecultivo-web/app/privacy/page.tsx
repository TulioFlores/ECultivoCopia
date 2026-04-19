import { LegalLayout, LegalSection } from '@/components/UI/LegalLayout';

export const metadata = {
  title: 'Política de Privacidad | ECultivo',
  description: 'Cómo protegemos y gestionamos tus datos personales en ECultivo.',
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Política de Privacidad" lastUpdated="19 de Abril, 2026">
      <LegalSection title="1. Recopilación de Información">
        <p>
          En ECultivo, recopilamos información necesaria para el funcionamiento de nuestro servicio de monitoreo inteligente:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Datos de Cuenta:</strong> Nombre, correo electrónico y credenciales de acceso.</li>
          <li><strong>Datos de los Sensores:</strong> Humedad, temperatura, luz y otros parámetros ambientales de sus cultivos.</li>
          <li><strong>Datos Técnicos:</strong> Dirección IP, tipo de dispositivo y registros de actividad para seguridad y optimización del servicio.</li>
        </ul>
      </LegalSection>

      <LegalSection title="2. Uso de la Información">
        <p>Utilizamos sus datos exclusivamente para:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Personalizar su experiencia de monitoreo.</li>
          <li>Generar alertas y recomendaciones basadas en sus cultivos.</li>
          <li>Mejorar nuestros algoritmos de predicción y salud vegetal.</li>
          <li>Garantizar la seguridad de su cuenta y prevenir fraudes.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Protección de Datos">
        <p>
          Implementamos medidas de seguridad de grado industrial, incluyendo el uso de HTTPS en todas las transferencias, cifrado de contraseñas mediante hashing y almacenamiento seguro en DigitalOcean con copias de seguridad periódicas.
        </p>
      </LegalSection>

      <LegalSection title="4. Cookies y Tecnologías Similares">
        <p>
          Utilizamos cookies esenciales para gestionar su sesión. Estas cookies son necesarias para mantener su acceso mientras navega por el panel de control y no se utilizan para rastreo publicitario.
        </p>
      </LegalSection>

      <LegalSection title="5. Sus Derechos">
        <p>
          Usted tiene derecho a acceder, rectificar o eliminar sus datos personales en cualquier momento desde su perfil de usuario. También puede solicitar una copia de los datos de sus sensores recopilados por la plataforma.
        </p>
      </LegalSection>

      <LegalSection title="6. Contacto">
        <p>
          Si tiene preguntas sobre cómo gestionamos su privacidad, puede contactar con nuestro equipo de soporte a través del correo oficial de ECultivo o desde nuestro panel de ayuda.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
