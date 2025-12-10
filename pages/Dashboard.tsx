import React, { useEffect, useState } from 'react';
import { storage } from '../services/storage';
import { Product, Sale, TransactionType } from '../types';
import { 
  DollarSign, ShoppingBag, AlertTriangle, TrendingUp, ArrowDown, ArrowUp 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    totalSales: 0,
    totalRevenue: 0
  });
  const [salesData, setSalesData] = useState<any[]>([]);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  useEffect(() => {
    // Calculate Stats
    const products = storage.getProducts();
    const sales = storage.getSales();

    const lowStock = products.filter(p => p.quantity <= p.minStockLevel).length;
    const totalRevenue = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);

    setStats({
      totalProducts: products.length,
      lowStock,
      totalSales: sales.length,
      totalRevenue
    });

    setRecentSales(sales.slice(0, 5));

    // Prepare Chart Data (Last 7 days mock)
    const chartData = [
      { name: 'Mon', sales: 4000 },
      { name: 'Tue', sales: 3000 },
      { name: 'Wed', sales: 2000 },
      { name: 'Thu', sales: 2780 },
      { name: 'Fri', sales: 1890 },
      { name: 'Sat', sales: 2390 },
      { name: 'Sun', sales: 3490 },
    ];
    setSalesData(chartData);
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-start justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        {trend && (
          <p className={`text-xs mt-2 flex items-center ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? <ArrowUp size={12} className="mr-1"/> : <ArrowDown size={12} className="mr-1"/>}
            <span className="font-medium">{Math.abs(trend)}%</span>
            <span className="text-gray-400 ml-1">vs last month</span>
          </p>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-emerald-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back to Suahib Islamic Collection.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <span className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`$${stats.totalRevenue.toLocaleString()}`} 
          icon={DollarSign} 
          color="bg-emerald-600"
          trend={12.5}
        />
        <StatCard 
          title="Total Sales" 
          value={stats.totalSales} 
          icon={TrendingUp} 
          color="bg-blue-600"
          trend={8.2}
        />
        <StatCard 
          title="Total Products" 
          value={stats.totalProducts} 
          icon={ShoppingBag} 
          color="bg-purple-600"
        />
        <StatCard 
          title="Low Stock Alert" 
          value={stats.lowStock} 
          icon={AlertTriangle} 
          color="bg-amber-500"
          trend={-2.4}
        />
      </div>

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Weekly Sales Overview</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="sales" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Sales</h3>
          <div className="space-y-4">
            {recentSales.length === 0 ? (
              <p className="text-gray-500 text-sm">No recent sales.</p>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mr-3">
                      <DollarSign size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">Sale #{sale.id}</p>
                      <p className="text-xs text-gray-500">{new Date(sale.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">+${sale.totalAmount}</span>
                </div>
              ))
            )}
            <button className="w-full mt-4 py-2 text-sm text-emerald-600 font-medium hover:bg-emerald-50 rounded transition-colors">
              View All Transactions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;