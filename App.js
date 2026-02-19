// App.js - Pure Drag & Drop Version (No Buttons)
import React, { useState } from 'react';
import './App.css';

const App = () => {
  // Store inventory
  const [storeItems, setStoreItems] = useState([
    { id: 1, icon: '🍫', name: 'Chocolate', price: 25, category: 'Food', stock: 15 },
    { id: 2, icon: '🌸', name: 'Flower', price: 35, category: 'Floral', stock: 10 },
    { id: 3, icon: '📿', name: 'Necklace', price: 199, category: 'Jewelry', stock: 5 },
    { id: 4, icon: '💍', name: 'Ring', price: 299, category: 'Jewelry', stock: 3 },
    { id: 5, icon: '👠', name: 'Shoes', price: 159, category: 'Fashion', stock: 8 },
    { id: 6, icon: '👜', name: 'Bag', price: 249, category: 'Fashion', stock: 4 },
    { id: 7, icon: '⌚', name: 'Watch', price: 399, category: 'Accessories', stock: 6 },
    { id: 8, icon: '💄', name: 'Lipstick', price: 45, category: 'Beauty', stock: 20 },
    { id: 9, icon: '👓', name: 'Sunglasses', price: 129, category: 'Accessories', stock: 12 },
    { id: 10, icon: '🧴', name: 'Perfume', price: 89, category: 'Beauty', stock: 7 }
  ]);

  const [boxItems, setBoxItems] = useState([]);
  const [design, setDesign] = useState('design-floral');
  const [ribbon, setRibbon] = useState('ribbon-silk');
  const [droppingItem, setDroppingItem] = useState(null);
  const [notification, setNotification] = useState(null);
  
  // Drag and drop states
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragSource, setDragSource] = useState(null);
  const [isDraggingOverBox, setIsDraggingOverBox] = useState(false);
  const [isDraggingOverRemove, setIsDraggingOverRemove] = useState(false);

  // Show notification
  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle drag start from store
  const handleDragStart = (e, item, source) => {
    if (item.stock === 0) {
      e.preventDefault();
      showNotification('❌ Out of stock!', 'error');
      return;
    }

    setDraggedItem(item);
    setDragSource(source);
    
    // Set drag data
    e.dataTransfer.setData('text/plain', JSON.stringify({ item, source }));
    e.dataTransfer.effectAllowed = 'move';
    
    // Add dragging class
    e.target.classList.add('dragging');
    
    // Custom drag preview
    const preview = document.createElement('div');
    preview.className = 'drag-preview';
    preview.innerHTML = `${item.icon} ${item.name} ${source === 'store' ? '📦' : '🗑️'}`;
    document.body.appendChild(preview);
    e.dataTransfer.setDragImage(preview, 0, 0);
    setTimeout(() => document.body.removeChild(preview), 0);
  };

  // Handle drag start from box
  const handleBoxItemDragStart = (e, item) => {
    setDraggedItem(item);
    setDragSource('box');
    
    e.dataTransfer.setData('text/plain', JSON.stringify({ item, source: 'box' }));
    e.dataTransfer.effectAllowed = 'move';
    e.target.classList.add('dragging');
    
    const preview = document.createElement('div');
    preview.className = 'drag-preview';
    preview.innerHTML = `${item.icon} ${item.name} (x${item.quantity}) 🗑️`;
    document.body.appendChild(preview);
    e.dataTransfer.setDragImage(preview, 0, 0);
    setTimeout(() => document.body.removeChild(preview), 0);
  };

  // Handle drag end
  const handleDragEnd = (e) => {
    e.target.classList.remove('dragging');
    setDraggedItem(null);
    setDragSource(null);
    setIsDraggingOverBox(false);
    setIsDraggingOverRemove(false);
  };

  // Handle drag over box (drop zone)
  const handleDragOverBox = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDraggingOverBox(true);
  };

  // Handle drag over remove zone
  const handleDragOverRemove = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDraggingOverRemove(true);
  };

  // Handle drag leave
  const handleDragLeave = (zone) => {
    if (zone === 'box') {
      setIsDraggingOverBox(false);
    } else if (zone === 'remove') {
      setIsDraggingOverRemove(false);
    }
  };

  // Handle drop on box (ADD item)
  const handleDropOnBox = (e) => {
    e.preventDefault();
    setIsDraggingOverBox(false);
    
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    
    if (data.source === 'store') {
      // Adding item from store to box
      const item = data.item;
      
      // Check stock
      const storeItem = storeItems.find(i => i.id === item.id);
      if (storeItem.stock <= 0) {
        showNotification('❌ Out of stock!', 'error');
        return;
      }
      
      // Check box capacity
      if (boxItems.reduce((sum, i) => sum + i.quantity, 0) >= 8) {
        showNotification('📦 Box is full! (Max 8 items)', 'error');
        return;
      }
      
      // Show drop animation
      setDroppingItem(item.icon);
      
      // Update stock
      setStoreItems(prev => prev.map(i => 
        i.id === item.id ? { ...i, stock: i.stock - 1 } : i
      ));
      
      // Add to box
      setTimeout(() => {
        setBoxItems(prev => {
          const existingItem = prev.find(i => i.id === item.id);
          if (existingItem) {
            return prev.map(i => 
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            );
          }
          return [...prev, { ...item, boxId: Date.now(), quantity: 1 }];
        });
        setDroppingItem(null);
        showNotification(`✨ Added ${item.name} to box!`, 'success');
      }, 600);
    }
  };

  // Handle drop on remove zone (REMOVE item)
  const handleDropOnRemove = (e) => {
    e.preventDefault();
    setIsDraggingOverRemove(false);
    
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    
    if (data.source === 'box') {
      // Remove item from box
      const item = data.item;
      
      // Return to store
      setStoreItems(prev => prev.map(i => 
        i.id === item.id ? { ...i, stock: i.stock + 1 } : i
      ));
      
      // Remove from box
      setBoxItems(prev => {
        if (item.quantity > 1) {
          return prev.map(i => 
            i.boxId === item.boxId ? { ...i, quantity: i.quantity - 1 } : i
          );
        }
        return prev.filter(i => i.boxId !== item.boxId);
      });
      
      showNotification(`🗑️ Removed ${item.name} from box`, 'info');
    }
  };

  // Get stock status class
  const getStockClass = (stock) => {
    if (stock <= 3) return 'stock-low';
    if (stock <= 10) return 'stock-medium';
    return 'stock-high';
  };

  // Calculate box total
  const boxTotal = boxItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="container">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="header">
        <h1>✨ Luxury Gift Studio - Drag & Drop Only ✨</h1>
        <div className="selectors-row">
          <div className="design-selector">
            {['floral', 'glam', 'luxury'].map(id => (
              <button 
                key={id} 
                onClick={() => setDesign(`design-${id}`)} 
                className={design === `design-${id}` ? 'active' : ''}
              >
                {id.toUpperCase()} ✦
              </button>
            ))}
          </div>
          <div className="design-selector">
            {['silk', 'velvet', 'cocoa'].map(id => (
              <button 
                key={id} 
                onClick={() => setRibbon(`ribbon-${id}`)} 
                className={ribbon === `ribbon-${id}` ? 'active' : ''}
              >
                {id.toUpperCase()} 🎀
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="main-workspace">
        {/* STORE TABLE - Drag Source Only (No Buttons) */}
        <div className="store-container">
          <h2>✦ Drag from Store ✦</h2>
          <table className="store-table">
            <thead>
              <tr>
                <th></th>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {storeItems.map(item => (
                <tr 
                  key={item.id} 
                  className={`draggable-item ${item.stock === 0 ? 'out-of-stock' : ''}`}
                  draggable={item.stock > 0}
                  onDragStart={(e) => handleDragStart(e, item, 'store')}
                  onDragEnd={handleDragEnd}
                >
                  <td className="item-icon">{item.icon}</td>
                  <td className="item-name">{item.name}</td>
                  <td><span className="category-badge">{item.category}</span></td>
                  <td className="item-price">${item.price}</td>
                  <td className={`item-stock ${getStockClass(item.stock)}`}>
                    {item.stock} {item.stock <= 3 && '🔥'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* SIDE PANEL - Drop Zone (No Buttons) */}
        <div 
          className={`side-panel ${isDraggingOverBox ? 'drop-zone' : ''}`}
          onDragOver={handleDragOverBox}
          onDragLeave={() => handleDragLeave('box')}
          onDrop={handleDropOnBox}
        >
          <h3>🎁 Drop Zone</h3>
          <div className="box-stats">
            <span>Items: {boxItems.reduce((sum, i) => sum + i.quantity, 0)}/8</span>
            <span>Total: ${boxTotal}</span>
          </div>

          <div className="items-list">
            {boxItems.length === 0 ? (
              <div className="empty-box">
                Drop items here
              </div>
            ) : (
              boxItems.map(item => (
                <div 
                  key={item.boxId} 
                  className="item-row"
                  draggable
                  onDragStart={(e) => handleBoxItemDragStart(e, item)}
                  onDragEnd={handleDragEnd}
                >
                  <span className="item-row-icon">{item.icon}</span>
                  <div className="item-row-info">
                    <div className="item-row-name">{item.name}</div>
                    <div className="item-row-price">${item.price}</div>
                  </div>
                  <div className="item-row-quantity">x{item.quantity}</div>
                </div>
              ))
            )}
          </div>

          {/* Remove Drop Zone */}
          <div 
            className={`remove-drop-zone ${isDraggingOverRemove ? 'active' : ''}`}
            onDragOver={handleDragOverRemove}
            onDragLeave={() => handleDragLeave('remove')}
            onDrop={handleDropOnRemove}
          >
            <p>Drop here to remove</p>
            <small>Drag items from the box</small>
          </div>

          {boxItems.length > 0 && (
            <div className="total-value">
              Total Value<br/>
              <span>${boxTotal}</span>
            </div>
          )}
        </div>

        {/* 3D SCENE */}
        <div className="scene-container">
          {droppingItem && <div className="drop-animation">{droppingItem}</div>}

          <div className={`cube ${design} ${ribbon}`}>
            <div className="face front"></div>
            <div className="face back"></div>
            <div className="face right"></div>
            <div className="face left"></div>
            <div className="face top">
              <div className="bow">🎀</div>
            </div>
            <div className="face bottom"></div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="instructions">
        <p>
          <span className="drag-hint">👆 Drag items from store ➔</span>
          <span className="drop-hint">📦 Drop in box to add</span>
          <span>|</span>
          <span className="drag-hint">📦 Drag items from box ➔</span>
          <span className="remove-hint">🗑️ Drop on trash to remove</span>
        </p>
      </div>
    </div>
  );
};

export default App;