import React from 'react';
import Logo from './Logo';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected UI error occurred.' };
  }

  componentDidCatch(error, info) {
    console.error('RushX UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0E1117] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
          <Logo variant="full" size="lg" />
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-6 max-w-sm w-full space-y-3">
            <h2 className="font-black text-xl text-white">Something went wrong</h2>
            <p className="text-xs text-[#8B949E]">{this.state.message}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="w-full py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
