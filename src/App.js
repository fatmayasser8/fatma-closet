import React, { useState } from 'react';
// استخدام require لضمان التوافق مع المتصفح والـ Vercel وتجنب أخطاء الـ Webpack
const axios = require('axios/dist/browser/axios.cjs');

function App() {
  // 1. حالات النظام
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); 
  const [products, setProducts] = useState([
    { 
      id: 1, name: "قميص كتان فاخر", price: 950, stock: 8,
      images: {
        "أبيض": "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500",
        "كحلي": "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=500"
      },
      colors: ["#FFFFFF", "#000080"],
      colorNames: ["أبيض", "كحلي"]
    },
    { 
      id: 2, name: "جاكيت جلد أسود", price: 2200, stock: 3,
      images: {
        "أسود": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500"
      },
      colors: ["#000000"],
      colorNames: ["أسود"]
    }
  ]);

  const [cart, setCart] = useState([]);
  const [view, setView] = useState('shop'); 
  const [orders, setOrders] = useState([]);
  const [selectedColor, setSelectedColor] = useState({});
  const [newItem, setNewItem] = useState({ name: '', price: '', img: '' });
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });

  const theme = {
    bg: darkMode ? '#1A1A1A' : '#FDFCFB',
    card: darkMode ? '#2D2D2D' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    nav: darkMode ? '#333333' : '#FFFFFF',
    accent: '#A68966'
  };

  // وظيفة فلترة المنتجات بناءً على البحث
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // وظيفة إتمام الطلب
  const handleCheckout = async (e) => {
    e.preventDefault();
    const orderData = { 
      customerName: customer.name, 
      phoneNumber: customer.phone, 
      address: customer.address,
      productName: cart.map(i => i.name).join(', '),
      price: cart.reduce((s, i) => s + i.price, 0)
    };

    try {
      // تنبيه: سيعمل هذا الجزء عند تشغيل السيرفر المحلي أو رفعه على Render
      const response = await axios.post('http://localhost:5000/api/orders', orderData);
      alert(response.data.message);
      setOrders([...orders, { ...orderData, id: orders.length + 1 }]);
      setView('success');
      setCart([]);
    } catch (error) {
      // لو السيرفر مش شغال، هنحفظ الطلب محلياً عشان الموقع ميهنجش
      console.log("الباك إند غير متصل، تم حفظ الطلب محلياً");
      setOrders([...orders, { ...orderData, id: orders.length + 1 }]);
      setView('success');
      setCart([]);
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const product = {
      id: products.length + 1, name: newItem.name, price: parseInt(newItem.price), stock: 10,
      images: { "أساسي": newItem.img }, colors: ["#CCC"], colorNames: ["أساسي"]
    };
    setProducts([...products, product]);
    alert("تمت إضافة المنتج بنجاح!");
    setNewItem({ name: '', price: '', img: '' });
  };

  return (
    <div style={{ direction: 'rtl', backgroundColor: theme.bg, color: theme.text, minHeight: '100vh', transition: '0.3s', fontFamily: 'Arial, sans-serif' }}>
      
      {/* الهيدر */}
      <nav style={{ ...navStyle, background: theme.nav }}>
        <h2 onClick={() => setView('shop')} style={{ cursor: 'pointer', color: theme.accent, margin: 0 }}>خزانة فاطمة ✨</h2>
        
        <input 
          placeholder="🔍 ابحثي عن منتج..." 
          style={{ ...searchStyle, background: darkMode ? '#444' : '#f9f9f9', color: theme.text }} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => setDarkMode(!darkMode)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button onClick={() => setView('shop')} style={navBtn(theme)}>المتجر</button>
          <button onClick={() => setView('admin')} style={navBtn(theme)}>الإدارة ⚙️</button>
        </div>
      </nav>

      {/* محتوى الصفحة */}
      <div style={{ padding: '20px' }}>
        {view === 'shop' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
              {filteredProducts.map(p => {
                const currentColor = selectedColor[p.id] || p.colorNames[0];
                const currentImg = p.images[currentColor] || Object.values(p.images)[0];
                return (
                  <div key={p.id} style={{ ...cardStyle, background: theme.card }}>
                    <img src={currentImg} style={{ width: '100%', height: '300px', objectFit: 'contain' }} alt="" />
                    <h3>{p.name}</h3>
                    <p style={{ color: theme.accent, fontWeight: 'bold' }}>{p.price} ج.م</p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', margin: '10px 0' }}>
                      {p.colors.map((c, i) => (
                        <div key={i} onClick={() => setSelectedColor({...selectedColor, [p.id]: p.colorNames[i]})}
                          style={{ width: '22px', height: '22px', borderRadius: '50%', background: c, cursor: 'pointer', border: currentColor === p.colorNames[i] ? `2px solid ${theme.accent}` : '1px solid #ddd' }}
                        ></div>
                      ))}
                    </div>
                    <button onClick={() => setCart([...cart, {...p, pickedColor: currentColor}])} style={buyBtn}>إضافة للسلة 🛒</button>
                  </div>
                );
              })}
            </div>
            {cart.length > 0 && (
              <div onClick={() => setView('cart')} style={floatingBtn}>إتمام الطلب ({cart.length}) 🛒</div>
            )}
          </div>
        )}

        {view === 'admin' && (
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
               <div style={{ background: theme.card, padding: '20px', borderRadius: '15px' }}>
                 <h3>📦 الطلبات المستلمة ({orders.length})</h3>
                 {orders.map(o => (
                   <div key={o.id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                     <p><b>{o.customerName}</b> - {o.productName}</p>
                   </div>
                 ))}
               </div>
               <div style={{ background: theme.card, padding: '20px', borderRadius: '15px' }}>
                 <h3>➕ إضافة منتج</h3>
                 <form onSubmit={handleAddProduct}>
                   <input placeholder="الاسم" style={inputS(theme)} value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} required />
                   <input placeholder="السعر" style={inputS(theme)} type="number" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} required />
                   <input placeholder="رابط الصورة" style={inputS(theme)} value={newItem.img} onChange={e => setNewItem({...newItem, img: e.target.value})} required />
                   <button type="submit" style={{ ...buyBtn, background: theme.accent }}>نشر</button>
                 </form>
               </div>
             </div>
          </div>
        )}

        {view === 'cart' && (
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ background: theme.card, padding: '30px', borderRadius: '20px' }}>
              <h2>🛒 تأكيد طلبك</h2>
              <form onSubmit={handleCheckout}>
                <input placeholder="اسمك" style={inputS(theme)} required onChange={e => setCustomer({...customer, name: e.target.value})} />
                <input placeholder="رقم الموبايل" style={inputS(theme)} required onChange={e => setCustomer({...customer, phone: e.target.value})} />
                <input placeholder="العنوان" style={inputS(theme)} required onChange={e => setCustomer({...customer, address: e.target.value})} />
                <button type="submit" style={{...buyBtn, padding: '15px'}}>إرسال الطلب الآن 🚚</button>
              </form>
            </div>
          </div>
        )}

        {view === 'success' && (
          <div style={{textAlign: 'center', marginTop: '100px'}}>
            <h1 style={{fontSize: '50px'}}>✅</h1>
            <h2>تم استلام طلبك بنجاح!</h2>
            <p>سنتصل بك قريباً لتأكيد الموعد.</p>
            <button onClick={() => setView('shop')} style={{...navBtn(theme), padding: '10px 30px'}}>العودة للمتجر</button>
          </div>
        )}
      </div>
    </div>
  );
}

// التنسيقات
const navStyle = { padding: '15px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 1000 };
const searchStyle = { padding: '10px 20px', borderRadius: '25px', border: '1px solid #ddd', width: '30%', outline: 'none' };
const navBtn = (t) => ({ background: 'none', border: `1px solid ${t.accent}`, color: t.text, padding: '5px 15px', borderRadius: '5px', cursor: 'pointer' });
const cardStyle = { padding: '20px', borderRadius: '15px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: '0.3s' };
const buyBtn = { width: '100%', padding: '10px', background: '#222', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold' };
const inputS = (t) => ({ width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #ddd', background: t.card, color: t.text, boxSizing: 'border-box' });
const floatingBtn = { position: 'fixed', bottom: '30px', left: '30px', background: '#A68966', color: '#fff', padding: '15px 30px', borderRadius: '50px', cursor: 'pointer', fontWeight: 'bold', zIndex: 1000, boxShadow: '0 4px 15px rgba(0,0,0,0.2)' };

export default App;