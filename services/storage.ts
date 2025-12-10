import { User, Product, Category, StockTransaction, Sale, UserRole, TransactionType, SaleItem } from '../types';

const STORAGE_KEYS = {
  USERS: 'suahib_users',
  PRODUCTS: 'suahib_products',
  CATEGORIES: 'suahib_categories',
  TRANSACTIONS: 'suahib_transactions',
  SALES: 'suahib_sales',
  SESSION: 'suahib_session'
};

// Seed Data
const seedData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const admin: User = { id: '1', name: 'Suahib Admin', email: 'admin@suahib.com', role: UserRole.ADMIN, password: 'password123' };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([admin]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    const cats: Category[] = [
      { id: 'c1', name: 'Thobes', description: 'Men\'s traditional garments' },
      { id: 'c2', name: 'Abayas', description: 'Women\'s flowing outer garments' },
      { id: 'c3', name: 'Perfumes', description: 'Oud and Musk oils' },
      { id: 'c4', name: 'Prayer Mats', description: 'Premium prayer rugs' }
    ];
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    const prods: Product[] = [
      {
        id: 'p1', name: 'Premium White Thobe', categoryId: 'c1', buyingPrice: 20, sellingPrice: 45, quantity: 50, minStockLevel: 10,
        supplier: 'Al-Haramain Exports', description: 'High quality cotton thobe', sku: 'THB-001', image: 'https://picsum.photos/200/200?random=1', dateAdded: new Date().toISOString()
      },
      {
        id: 'p2', name: 'Black Silk Abaya', categoryId: 'c2', buyingPrice: 35, sellingPrice: 80, quantity: 5, minStockLevel: 8,
        supplier: 'Dubai Fashion', description: 'Embroidered silk abaya', sku: 'ABY-002', image: 'https://picsum.photos/200/200?random=2', dateAdded: new Date().toISOString()
      },
      {
        id: 'p3', name: 'Royal Oud 12ml', categoryId: 'c3', buyingPrice: 15, sellingPrice: 50, quantity: 100, minStockLevel: 20,
        supplier: 'Arabian Oud', description: 'Pure aged oud oil', sku: 'OUD-003', image: 'https://picsum.photos/200/200?random=3', dateAdded: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(prods));
  }
};

class StorageService {
  constructor() {
    seedData();
  }

  // Generic Helpers
  private get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private set<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Auth
  login(email: string, password: string): User | null {
    const users = this.get<User>(STORAGE_KEYS.USERS);
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      const { password, ...safeUser } = user;
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
      return safeUser;
    }
    return null;
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  getCurrentUser(): User | null {
    const session = localStorage.getItem(STORAGE_KEYS.SESSION);
    return session ? JSON.parse(session) : null;
  }

  // Products
  getProducts(): Product[] { return this.get<Product>(STORAGE_KEYS.PRODUCTS); }
  
  saveProduct(product: Product): Product {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index >= 0) {
      products[index] = product;
    } else {
      product.id = Math.random().toString(36).substr(2, 9);
      product.dateAdded = new Date().toISOString();
      products.push(product);
    }
    this.set(STORAGE_KEYS.PRODUCTS, products);
    return product;
  }

  deleteProduct(id: string) {
    const products = this.getProducts().filter(p => p.id !== id);
    this.set(STORAGE_KEYS.PRODUCTS, products);
  }

  // Categories
  getCategories(): Category[] { return this.get<Category>(STORAGE_KEYS.CATEGORIES); }
  
  saveCategory(category: Category): Category {
    const cats = this.getCategories();
    if (!category.id) {
      category.id = Math.random().toString(36).substr(2, 9);
      cats.push(category);
    } else {
      const idx = cats.findIndex(c => c.id === category.id);
      if (idx !== -1) cats[idx] = category;
    }
    this.set(STORAGE_KEYS.CATEGORIES, cats);
    return category;
  }

  // Stock Movement
  adjustStock(productId: string, quantityChange: number, type: TransactionType, reason: string, user: string) {
    const products = this.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) throw new Error("Product not found");

    const previousQuantity = product.quantity;
    const newQuantity = previousQuantity + quantityChange;

    if (newQuantity < 0) throw new Error("Insufficient stock");

    product.quantity = newQuantity;
    this.set(STORAGE_KEYS.PRODUCTS, products);

    // Log Transaction
    const transactions = this.get<StockTransaction>(STORAGE_KEYS.TRANSACTIONS);
    const transaction: StockTransaction = {
      id: Math.random().toString(36).substr(2, 9),
      productId,
      productName: product.name,
      type,
      quantity: Math.abs(quantityChange),
      previousQuantity,
      newQuantity,
      reason,
      handledBy: user,
      timestamp: new Date().toISOString()
    };
    transactions.unshift(transaction); // Add to beginning
    this.set(STORAGE_KEYS.TRANSACTIONS, transactions);
  }

  getTransactions(): StockTransaction[] {
    return this.get<StockTransaction>(STORAGE_KEYS.TRANSACTIONS);
  }

  // Sales
  createSale(items: SaleItem[], paymentMethod: 'CASH' | 'CARD' | 'TRANSFER', user: string): Sale {
    const products = this.getProducts();
    let totalAmount = 0;

    // Validate and Deduct Stock first
    items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) throw new Error(`Product ${item.productName} not found`);
      if (product.quantity < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      
      product.quantity -= item.quantity;
      totalAmount += item.total;
    });

    this.set(STORAGE_KEYS.PRODUCTS, products);

    const sale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      items,
      totalAmount,
      timestamp: new Date().toISOString(),
      handledBy: user,
      paymentMethod
    };

    const sales = this.get<Sale>(STORAGE_KEYS.SALES);
    sales.unshift(sale);
    this.set(STORAGE_KEYS.SALES, sales);

    // Also log these as transactions
    const transactions = this.get<StockTransaction>(STORAGE_KEYS.TRANSACTIONS);
    items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        transactions.unshift({
            id: Math.random().toString(36).substr(2, 9),
            productId: item.productId,
            productName: item.productName,
            type: TransactionType.SALE,
            quantity: item.quantity,
            previousQuantity: (product?.quantity || 0) + item.quantity,
            newQuantity: product?.quantity || 0,
            reason: `Sale #${sale.id}`,
            handledBy: user,
            timestamp: new Date().toISOString()
        });
    });
    this.set(STORAGE_KEYS.TRANSACTIONS, transactions);

    return sale;
  }

  getSales(): Sale[] {
    return this.get<Sale>(STORAGE_KEYS.SALES);
  }
}

export const storage = new StorageService();