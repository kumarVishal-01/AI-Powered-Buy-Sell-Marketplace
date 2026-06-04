const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="col-span-1 md:col-span-1">
          <h3 className="text-xl font-bold text-white mb-4">MarketPlace</h3>
          <p className="text-sm leading-relaxed">
            The premium destination for buying and selling quality products in your neighborhood. 
            Safe, fast, and reliable.
          </p>
        </div>
        
        <div>
          <h4 className="text-white font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/shop" className="hover:text-primary-400 transition-colors">Browse Products</a></li>
            <li><a href="/register" className="hover:text-primary-400 transition-colors">Start Selling</a></li>
            <li><a href="#" className="hover:text-primary-400 transition-colors">Categories</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-800 text-center text-xs">
        <p>&copy; {new Date().getFullYear()} MarketPlace. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
