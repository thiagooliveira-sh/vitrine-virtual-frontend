import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { products } from '../services/api';
import ProductForm from '../components/ProductForm';

export default function Admin() {
  const [productList, setProductList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await products.getAll();
      setProductList(response.data);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente excluir este produto?')) return;

    try {
      await products.delete(id);
      loadProducts();
    } catch (error) {
      alert('Erro ao excluir produto');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleSuccess = () => {
    loadProducts();
    handleCloseModal();
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Gerenciar Produtos</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/change-password')}>
            Alterar Senha
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Novo Produto
          </button>
        </div>
      </div>

      <div className="products-grid">
        {productList.map((product) => (
          <div key={product.id} className="product-card">
            {product.imageUrl && (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="product-image"
              />
            )}
            <div className="product-content">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-description">{product.description}</p>
              <div className="product-actions">
                <button className="btn btn-primary" onClick={() => handleEdit(product)}>
                  Editar
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(product.id)}>
                  Excluir
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <ProductForm
          product={editingProduct}
          onClose={handleCloseModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
