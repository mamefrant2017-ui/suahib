import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { Download, FileText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const Reports: React.FC = () => {
  const [reportType, setReportType] = useState('sales');
  
  const generateCSV = (data: any[], filename: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).join(','));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = () => {
    switch(reportType) {
      case 'sales':
        const sales = storage.getSales().map(s => ({
          ID: s.id, Date: s.timestamp, Total: s.totalAmount, Method: s.paymentMethod, By: s.handledBy
        }));
        generateCSV(sales, 'Sales_Report');
        break;
      case 'stock':
        const products = storage.getProducts().map(p => ({
          Name: p.name, SKU: p.sku, Stock: p.quantity, Value: p.quantity * p.buyingPrice
        }));
        generateCSV(products, 'Stock_Valuation');
        break;
      default:
        break;
    }
  };

  // Mock Pie Chart Data for Categories
  const products = storage.getProducts();
  const categories = storage.getCategories();
  const pieData = categories.map(c => ({
    name: c.name,
    value: products.filter(p => p.categoryId === c.id).length
  }));
  const COLORS = ['#059669', '#F59E0B', '#3B82F6', '#6366F1'];

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h1 className="text-2xl font-serif font-bold text-emerald-900">Reports Center</h1>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {/* Report Configuration */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4 text-gray-800">Export Data</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
                <select 
                  className="w-full border rounded-lg p-3"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                >
                  <option value="sales">Sales Summary Report</option>
                  <option value="stock">Current Stock Valuation</option>
                  <option value="movement">Stock Movement History</option>
                </select>
              </div>
              <button 
                onClick={handleDownload}
                className="w-full flex items-center justify-center py-3 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition shadow"
              >
                <Download size={20} className="mr-2" /> Download CSV
              </button>
            </div>
         </div>

         {/* Visuals */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4 text-gray-800">Inventory Distribution</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
         </div>
       </div>

       <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="font-bold text-lg mb-6 text-gray-800 flex items-center">
            <FileText className="mr-2" size={20} /> Available Reports
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {['Daily Sales', 'Monthly Summary', 'Low Stock Alert', 'Profit/Loss Est.', 'Top Selling Items', 'User Activity Logs'].map((item) => (
               <div key={item} className="p-4 border border-gray-200 rounded-lg hover:border-emerald-500 cursor-pointer transition group">
                 <h3 className="font-medium text-gray-700 group-hover:text-emerald-700">{item}</h3>
                 <p className="text-xs text-gray-400 mt-1">Click to view details</p>
               </div>
             ))}
          </div>
       </div>
    </div>
  );
};

export default Reports;