import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendWelcomeEmail = async (email: string, name: string) => {
  try {
    const { data, error } = await resend.emails.send({
      from: 'ECultivo <onboarding@ecultivo.xyz>', // Usando dominio por defecto de Resend
      to: [email],
      subject: '¡Bienvenido a ECultivo! 🌱',
      html: `
        <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2E7D32;">¡Hola ${name}!</h2>
          <p>Gracias por unirte a <strong>ECultivo</strong>, la plataforma para el cuidado inteligente de tus plantas.</p>
          <p>Tu cuenta ha sido creada exitosamente. Ya puedes empezar a monitorear tus cultivos y recibir alertas en tiempo real.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://ecultivo.app/login" style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Ingresar a mi cuenta</a>
          </div>
          <p style="font-size: 0.9em; color: #666;">Si no creaste esta cuenta, puedes ignorar este correo.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 0.8em; color: #999; text-align: center;">© 2024 ECultivo Team</p>
        </div>
      `,
    });

    if (error) {
      console.error('Error enviando email:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error('Excepción al enviar email:', err);
    return { success: false, error: err };
  }
};

export const sendPasswordResetEmail = async (email: string, name: string, token: string) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    
    const { data, error } = await resend.emails.send({
      from: 'ECultivo <security@ecultivo.xyz>',
      to: [email],
      subject: 'Restablece tu contraseña de ECultivo 🔐',
      html: `
        <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2E7D32;">Hola ${name}</h2>
          <p>Has solicitado restablecer tu contraseña en <strong>ECultivo</strong>.</p>
          <p>Para continuar con el proceso, haz clic en el siguiente botón. Este enlace expirará en 1 hora.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Restablecer mi contraseña</a>
          </div>
          <p>Si no solicitaste este cambio, puedes ignorar este correo de forma segura.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 0.8em; color: #999; text-align: center;">© 2024 ECultivo Team</p>
        </div>
      `,
    });

    if (error) {
      console.error('Error enviando email de reset:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error('Excepción al enviar email de reset:', err);
    return { success: false, error: err };
  }
};
