import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { Product, StockTransaction, TransactionType } from '../types';
import { useAuth } from '../context/AuthContext';
import { ArrowDownCircle, ArrowUpCircle, History, AlertCircle } from 'lucide-react';

const StockControl: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'in' | 'out' | 'history'>('in');
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  
  // Form State
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setProducts(storage.getProducts());
    setTransactions(storage.getTransactions());
  }, []);

  const handleTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const type = activeTab === 'in' ? TransactionType.IN : TransactionType.OUT;
      const qty = activeTab === 'in' ? Number(quantity) : -Number(quantity);
      
      storage.adjustStock(selectedProduct, qty, type, reason, user?.name || 'System');
      
      setSuccess(`Stock ${activeTab === 'in' ? 'Added' : 'Removed'} Successfully!`);
      setQuantity(1);
      setReason('');
      setSelectedProduct('');
      
      // Refresh Data
      setProducts(storage.getProducts());
      setTransactions(storage.getTransactions());

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const getProductStock = (id: string) => {
    const p = products.find(prod => prod.id === id);
    return p ? p.quantity : 0;
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-serif font-bold text-emerald-900 mb-6">Stock Control</h1>

      {/* Tabs */}
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActiveTab('in')}
          className={`flex-1 py-4 rounded-xl flex items-center justify-center transition-all ${
            activeTab === 'in' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <ArrowDownCircle className="mr-2" />
          <div className="text-left">
            <span className="block font-bold">Stock In</span>
            <span className="text-xs opacity-80">Add inventory</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('out')}
          className={`flex-1 py-4 rounded-xl flex items-center justify-center transition-all ${
            activeTab === 'out' ? 'bg-amber-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <ArrowUpCircle className="mr-2" />
          <div className="text-left">
            <span className="block font-bold">Stock Out</span>
            <span className="text-xs opacity-80">Remove/Damage/Return</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-4 rounded-xl flex items-center justify-center transition-all ${
            activeTab === 'history' ? 'bg-gray-800 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <History className="mr-2" />
          <div className="text-left">
            <span className="block font-bold">History</span>
            <span className="text-xs opacity-80">View logs</span>
          </div>
        </button>
      </div>

      {/* Forms */}
      {(activeTab === 'in' || activeTab === 'out') && (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-6 text-gray-800">
            {activeTab === 'in' ? 'Receive New Stock' : 'Remove Stock'}
          </h2>
          
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center">
              <AlertCircle size={20} className="mr-2" />
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center">
              <ArrowDownCircle size={20} className="mr-2" />
              {success}
            </div>
          )}

          <form onSubmit={handleTransaction} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Product</label>
                <select 
                  required 
                  className="w-full border border-gray-300 rounded-lg p-3 focus:ring-emerald-500"
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                >
                  <option value="">-- Choose Product --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.quantity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity to {activeTab === 'in' ? 'Add' : 'Remove'}
                </label>
                <input 
                  type="number" 
                  min="1" 
                  required 
                  className="w-full border border-gray-300 rounded-lg p-3 focus:ring-emerald-500"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                />
              </div>
            </div>

            {selectedProduct && activeTab === 'out' && (
              <div className="p-4 bg-amber-50 text-amber-800 rounded-lg text-sm">
                Current Stock: <strong>{getProductStock(selectedProduct)}</strong>. 
                After removal: <strong>{getProductStock(selectedProduct) - quantity}</strong>.
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason / Reference</label>
              <select 
                required 
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-emerald-500"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="">-- Select Reason --</option>
                {activeTab === 'in' ? (
                  <>
                    <option value="New Purchase">New Purchase from Supplier</option>
                    <option value="Return Restock">Customer Return (Restock)</option>
                    <option value="Adjustment">Inventory Adjustment</option>
                  </>
                ) : (
                  <>
                    <option value="Damaged">Damaged / Expired</option>
                    <option value="Internal Use">Internal Use</option>
                    <option value="Return Vendor">Return to Vendor</option>
                    <option value="Correction">Inventory Correction</option>
                  </>
                )}
              </select>
            </div>

            <button 
              type="submit" 
              className={`w-full py-4 rounded-lg font-bold text-white transition-colors shadow-md ${
                activeTab === 'in' 
                  ? 'bg-emerald-600 hover:bg-emerald-700' 
                  : 'bg-amber-500 hover:bg-amber-600'
              }`}
            >
              Confirm Transaction
            </button>
          </form>
        </div>
      )}

      {/* History */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Time</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Change</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Reason</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {new Date(tx.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        tx.type === TransactionType.IN 
                          ? 'bg-green-100 text-green-800' 
                          : tx.type === TransactionType.SALE 
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                      }`}>
                        {tx.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {tx.productName}
                    </td>
                    <td className={`px-6 py-4 text-sm text-right font-mono font-bold ${
                      tx.newQuantity > tx.previousQuantity ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {tx.newQuantity > tx.previousQuantity ? '+' : ''}{tx.newQuantity - tx.previousQuantity}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {tx.reason}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {tx.handledBy}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockControl;