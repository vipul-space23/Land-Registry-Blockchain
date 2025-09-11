import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Import the WalletProvider
import { WalletProvider } from './hooks/useWallet';

// Import the BuyerContext provider
import { BuyerProvider } from './context/BuyerContext';

// Import the AuthProvider
import { AuthProvider } from './context/AuthContext';

// General Layout Components
import Header from './components/Header';

// Main Dashboard & Public Pages
import MainDashboard from './pages/Dashboard/MainDashboard';
import LandGalleryPage from './pages/marketplace/LandGalleryPage';
import AboutUsPage from './pages/AboutUsPage';
import FAQPage from './pages/FAQPage';
import ContactUsPage from './pages/ContactUsPage';

// Government Registry Pages
import GovernmentRegistryPage from './pages/government/GovernmentRegistryPage';

// Buyer Pages
import BuyerDashboard from './pages/Buyer/BuyerDashboard';
import BuyerVerification from './pages/Buyer/BuyerVerification';
import MarketplaceBrowse from './pages/Buyer/MarketplaceBrowse';
import PropertyDetails from './pages/Buyer/PropertyDetails';
import PurchaseHistory from './pages/Buyer/PurchaseHistory';
import BuyerProfile from './pages/Buyer/BuyerProfile';
import BuyerProperties from './pages/Buyer/BuyerProperties';

// Auth Components
import MetaMaskLoginCard from './components/auth/MetaMaskLoginCard';
import ProtectedRoute from './pages/auth/ProtectedRoute';

const LandDetailsPage = () => <div className="py-24 text-center">Land Details Page Coming Soon!</div>;

// Land Inspector (Verifier) Pages
import VerifierDashboardPage from './pages/verifier/VerifierDashboardPage';
import VerifyUsersPage from './pages/auth/VerifyUsersPage';
import VerifyLandsPage from './pages/verifier/VerifyLandsPage';
import TransferOwnershipPage from './pages/owner/TransferOwnershipPage';
import TaskDetailsPage from './pages/TaskDetailsPage';

// Land Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerProfile from './pages/owner/OwnerProfile';
import AddLandPage from './pages/owner/AddLandPage';
import MyLandsPage from './pages/owner/MyLandsPage';
import ReceivedRequestsPage from './pages/verifier/ReceivedRequestsPage';
import SentRequestsPage from './pages/verifier/SentRequestsPage';
// imports
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import AuthPage from './pages/auth/AuthPage'; // optional: single combined



function App() {
  return (
    <WalletProvider>
      <BuyerProvider>
        <AuthProvider> {/* ✅ Added AuthProvider here */}
          <div className="bg-gray-100 text-gray-800 min-h-screen flex flex-col">
            <Header /> 
            
            <div className="flex-grow">
              <Routes>

              {/* inside <Routes> */}
               <Route path="/auth" element={<LoginPage />} />
              <Route path="/register" element={<SignupPage />} />
               <Route path="/auth/full" element={<AuthPage />} />
                <Route path="/" element={<MainDashboard />} /> 
                
                {/* Public Routes from Header */}
                <Route path="/about-us" element={<AboutUsPage />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/contact-us" element={<ContactUsPage />} />

                <Route path="/marketplace" element={<LandGalleryPage />} />
                <Route path="/land/:id" element={<LandDetailsPage />} />
                
                {/* Government Registry Route - Protected */}
                <Route 
                  path="/government-registry" 
                  element={
                    <ProtectedRoute requiredRole="governmentRegistry">
                      <GovernmentRegistryPage />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Protected Buyer Dashboard Routes */}
                <Route 
                  path="/buyer-dashboard" 
                  element={
                    <ProtectedRoute requiredRole="propertyBuyer">
                      <BuyerDashboard />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<BuyerProfile />} />
                  <Route path="profile" element={<BuyerProfile />} />
                  <Route path="verification" element={<BuyerVerification />} />
                  <Route path="browse" element={<MarketplaceBrowse />} />
                  <Route path="property/:id" element={<PropertyDetails />} />
                  <Route path="purchase-history" element={<PurchaseHistory />} />
                  <Route path="properties" element={<BuyerProperties />} />
                </Route>
                
                {/* Protected Land Owner Dashboard Routes */}
                <Route 
                  path="/owner-dashboard" 
                  element={
                    <ProtectedRoute requiredRole="landOwner">
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<OwnerProfile />} />
                  <Route path="profile" element={<OwnerProfile />} />
                  <Route path="add-land" element={<AddLandPage />} />
                  <Route path="my-lands" element={<MyLandsPage />} />
                  <Route path="received-requests" element={<ReceivedRequestsPage />} />
                  <Route path="sent-requests" element={<SentRequestsPage />} />
                </Route>

                {/* Protected Land Inspector (Verifier) Routes */}
                <Route 
                  path="/verifier-dashboard" 
                  element={
                    <ProtectedRoute requiredRole="landInspector">
                      <VerifierDashboardPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/verifier/users" 
                  element={
                    <ProtectedRoute requiredRole="landInspector">
                      <VerifyUsersPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/verifier/lands" 
                  element={
                    <ProtectedRoute requiredRole="landInspector">
                      <VerifyLandsPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/verifier/transfers" 
                  element={
                    <ProtectedRoute requiredRole="landInspector">
                      <TransferOwnershipPage />
                    </ProtectedRoute>
                  } 
                />
                
                <Route 
                  path="/task/:taskId" 
                  element={
                    <ProtectedRoute requiredRole={["landInspector", "landOwner", "propertyBuyer"]}>
                      <TaskDetailsPage />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </div>
            
          </div>
        </AuthProvider>
      </BuyerProvider>
    </WalletProvider>
  );
}

export default App;
