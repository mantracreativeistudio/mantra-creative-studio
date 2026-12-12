import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kesalahan saat memuat aplikasi.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Terjadi kendala saat menghubungkan ke layanan database. Silakan muat ulang halaman atau coba beberapa saat lagi.';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyMessage =
          'Kuota harian database sementara tercapai dan akan diperbarui otomatis besok.';
      } else if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'Akses ditolak oleh aturan keamanan database. Pastikan Anda masuk dengan akun administrator yang terverifikasi.';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F8FD] dark:bg-[#051324] text-[#061B31] dark:text-[#F0F7FF] px-6">
          <div className="max-w-lg w-full border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] rounded-2xl p-8">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400 mb-4">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-xl font-semibold">Kendala Sistem</h2>
            </div>
            <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Coba Muat Ulang</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
