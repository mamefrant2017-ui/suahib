import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { Product, SaleItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Trash2, ShoppingCart, CheckCircle, Printer, ArrowRight } from 'lucide-react';

const Sales: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'TRANSFER'>('CASH');
  const [receipt, setReceipt] = useState<string | null>(null);

  useEffect(() => {
    setProducts(storage.getProducts());
  }, [receipt]); // Refresh products if a sale was made

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      if (existing.quantity >= product.quantity) {
        alert("Cannot add more than available stock!");
        return;
      }
      setCart(cart.map(item => item.productId === product.id ? {
        ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price
      } : item));
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        price: product.sellingPrice,
        total: product.sellingPrice
      }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, newQty: number) => {
    if (newQty < 1) return;
    const product = products.find(p => p.id === productId);
    if (!product || newQty > product.quantity) return;

    setCart(cart.map(item => item.productId === productId ? {
      ...item, quantity: newQty, total: newQty * item.price
    } : item));
  };

  const totalAmount = cart.reduce((acc, item) => acc + item.total, 0);

  const handleCheckout = () => {
    try {
      const sale = storage.createSale(cart, paymentMethod, user?.name || 'Staff');
      setReceipt(sale.id);
      setCart([]);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const getCompanyDetails = () => {
    const saved = localStorage.getItem('suahib_settings');
    if (saved) return JSON.parse(saved);
    return {
      name: 'Suahib Islamic Collection',
      contact: '0938636225',
      address: 'Addis Ababa'
    };
  };

  const filteredProducts = products.filter(p => 
    p.quantity > 0 && (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (receipt) {
    const details = getCompanyDetails();
    return (
      <div className="flex flex-col items-center justify-center h-full bg-pink-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center border border-gray-100">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Sale Successful!</h2>
          <p className="text-gray-500 mb-6">Transaction ID: #{receipt}</p>
          
          <div className="bg-gray-50 p-4 rounded-lg mb-6 text-sm text-gray-600 space-y-1">
             <p className="font-serif font-bold text-emerald-900 text-lg">{details.name}</p>
             <p className="font-medium">Contact: {details.contact}</p>
             {details.address && <p className="font-medium text-gray-500">Address: {details.address}</p>}
             <p className="text-xs text-gray-400 mt-2">{new Date().toLocaleString()}</p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={() => window.print()} 
              className="w-full py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 font-medium flex items-center justify-center"
            >
              <Printer size={18} className="mr-2" />
              Print Receipt
            </button>
            <button 
              onClick={() => setReceipt(null)} 
              className="w-full py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium flex items-center justify-center"
            >
              Start New Sale
              <ArrowRight size={18} className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-100px)]">
      {/* Product Selection (Left) */}
      <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Scan Barcode or Search Product..." 
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-pink-50/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <button 
                key={product.id}
                onClick={() => addToCart(product)}
                className="flex flex-col items-start p-3 border border-gray-100 rounded-lg hover:border-emerald-500 hover:shadow-md transition-all text-left bg-white group"
              >
                <div className="w-full aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden">
                   <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <h3 className="font-medium text-gray-800 line-clamp-2 text-sm h-10">{product.name}</h3>
                <div className="flex justify-between w-full mt-2 items-center">
                  <span className="font-bold text-emerald-700">${product.sellingPrice}</span>
                  <span className="text-xs text-gray-500">{product.quantity} in stock</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart (Right) */}
      <div className="w-full lg:w-96 bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col h-full">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <h2 className="font-bold text-lg flex items-center text-gray-800">
            <ShoppingCart size={20} className="mr-2" /> Current Sale
          </h2>
          <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full font-bold">
            {cart.length} Items
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <ShoppingCart size={48} className="mb-2 opacity-50" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-800">{item.productName}</h4>
                  <div className="text-xs text-gray-500">${item.price.toFixed(2)} x </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input 
                    type="number" 
                    min="1"
                    className="w-12 text-center border rounded p-1 text-sm"
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value))}
                  />
                  <span className="font-bold w-16 text-right text-sm">${item.total.toFixed(2)}</span>
                  <button 
                    onClick={() => removeFromCart(item.productId)}
                    className="text-red-400 hover:text-red-600 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between mb-4">
             <span className="text-gray-600">Subtotal</span>
             <span className="font-bold">${totalAmount.toFixed(2)}</span>
          </div>
          
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {['CASH', 'CARD', 'TRANSFER'].map(method => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method as any)}
                  className={`py-2 text-xs font-bold rounded border ${
                    paymentMethod === method 
                      ? 'bg-emerald-700 text-white border-emerald-700' 
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full py-4 bg-emerald-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex justify-between px-6"
          >
            <span>Checkout</span>
            <span>${totalAmount.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sales;