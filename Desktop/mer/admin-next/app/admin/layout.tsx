import ProtectedRoute from '@/lib/components/ProtectedRoute';
import Sidebar from '@/lib/components/Sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requireAdmin>
      <div style={{ 
        backgroundColor: '#f1f5f9',
      }}>
        <Sidebar />
        <div style={{ marginRight: '260px', padding: '24px' }}>
          {children}
        </div>
      </div>
    </ProtectedRoute>
  );
}
