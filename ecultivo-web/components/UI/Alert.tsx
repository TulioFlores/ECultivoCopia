'use client';

interface AlertProps {
  message: string;
  type?: 'error' | 'success';
}

export function Alert({ message, type = 'error' }: AlertProps) {
  if (!message) return null;

  const styles = {
    error: "bg-red-500/10 border-red-500/50 text-red-500",
    success: "bg-green-500/10 border-green-500/50 text-green-500"
  };

  return (
    <div className={`p-3 border rounded-md text-sm text-center ${styles[type]}`}>
      {message}
    </div>
  );
}
