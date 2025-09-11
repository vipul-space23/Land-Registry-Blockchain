// components/auth/MetaMaskLoginCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../../hooks/useWallet';

const MetaMaskLoginCard = ({ title, description, color, role, icon }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { connectWallet, authenticateUser, isMetaMaskInstalled, account } = useWallet();
  const navigate = useNavigate();

  // Role-based navigation mapping
  const getRoleRoute = (role) => {
    const routes = {
      propertyBuyer: '/buyer-dashboard/profile',
      landInspector: '/verifier-dashboard',
      landOwner: '/owner-dashboard/profile',
      governmentRegistry: '/government-registry'
    };
    return routes[role] || '/';
  };

  const handleLogin = async () => {
    setError(null);
    setIsLoading(true);

    try {
      // Step 1: Check if MetaMask is installed
      if (!isMetaMaskInstalled()) {
        setError('MetaMask is not installed. Please install MetaMask extension to continue.');
        setIsLoading(false);
        return;
      }

      // Step 2: Connect wallet if not already connected
      let walletAddress = account;
      if (!walletAddress) {
        walletAddress = await connectWallet();
        if (!walletAddress) {
          setIsLoading(false);
          return; // User rejected connection
        }
      }

      // Step 3: Authenticate with selected role
      const authResult = await authenticateUser(role);
      
      if (authResult.success) {
        // Success! Navigate to appropriate dashboard
        navigate(getRoleRoute(role));
      } else {
        setError(authResult.error || 'Authentication failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const installMetaMask = () => {
    window.open('https://metamask.io/download/', '_blank');
  };

  return (
    <div className={`${color.bg} p-8 rounded-2xl shadow-lg transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:-translate-y-2 group`}>
      {/* Role Icon */}
      <div className="flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
        {icon}
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-gray-800 transition-colors duration-300">
        {title}
      </h3>

      {/* Description */}
      <p className="text-gray-600 mb-6 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
        {description}
      </p>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* MetaMask Status */}
      {account && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <p className="text-green-700 text-sm">
              Connected: {account.substring(0, 6)}...{account.substring(38)}
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {!isMetaMaskInstalled() ? (
        <button
          onClick={installMetaMask}
          className="w-full py-3 px-6 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
        >
          Install MetaMask
        </button>
      ) : (
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className={`w-full py-3 px-6 ${color.buttonBg} hover:${color.buttonHoverBg} text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {account ? 'Authenticating...' : 'Connecting...'}
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2a10 10 0 110 20 10 10 0 010-20z"/>
                <path d="M12 6a6 6 0 00-6 6h2a4 4 0 014-4V6z"/>
              </svg>
              {account ? `Login as ${title}` : 'Connect & Login'}
            </>
          )}
        </button>
      )}

      {/* MetaMask Info */}
      <div className="mt-4 flex items-center justify-center text-xs text-gray-500">
        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Secured by MetaMask
      </div>
    </div>
  );
};

export default MetaMaskLoginCard;