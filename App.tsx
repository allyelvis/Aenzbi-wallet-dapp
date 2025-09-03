
import React from 'react';
import * as ReactRouterDom from 'react-router-dom';
import { AppContextProvider } from './context/AppContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Wallet from './pages/Wallet';
import Explorer from './pages/Explorer';
import NftGenerator from './pages/NftGenerator';
import Marketplace from './pages/Marketplace';
import Developer from './pages/Developer';

const App: React.FC = () => {
  return (
    <AppContextProvider>
      <ReactRouterDom.HashRouter>
        <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900 p-6">
              <ReactRouterDom.Routes>
                <ReactRouterDom.Route path="/" element={<ReactRouterDom.Navigate to="/wallet" replace />} />
                <ReactRouterDom.Route path="/wallet" element={<Wallet />} />
                <ReactRouterDom.Route path="/explorer" element={<Explorer />} />
                <ReactRouterDom.Route path="/nft-generator" element={<NftGenerator />} />
                <ReactRouterDom.Route path="/marketplace" element={<Marketplace />} />
                <ReactRouterDom.Route path="/developer" element={<Developer />} />
              </ReactRouterDom.Routes>
            </main>
          </div>
        </div>
      </ReactRouterDom.HashRouter>
    </AppContextProvider>
  );
};

export default App;
