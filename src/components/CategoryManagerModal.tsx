import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Tag, Plus, Trash2, X, AlertCircle, Package } from 'lucide-react';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({ isOpen, onClose }) => {
  const { categories, addCategory, removeCategory, products, currentSeller } = useStore();
  const [newCategoryName, setNewCategoryName] = useState('');

  const isAdmin = currentSeller?.role === 'administrador';

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    const success = addCategory(newCategoryName);
    if (success) {
      setNewCategoryName('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-150">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-red-600/20 rounded-xl text-red-500 border border-red-500/30">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Gestão de Categorias de Produtos</h3>
              <p className="text-xs text-slate-400">Adicione e remova categorias do catálogo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Adicionar Nova Categoria */}
        {isAdmin && (
          <form onSubmit={handleAddSubmit} className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Nova Categoria de Produto
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ex: Cosméticos, Material de Escritório, Perfumaria..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 font-medium outline-none focus:ring-2 focus:ring-red-600"
              />
              <button
                type="submit"
                disabled={!newCategoryName.trim()}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shrink-0 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </form>
        )}

        {/* Lista de Categorias Existentes */}
        <div className="p-4 sm:p-5 max-h-[350px] overflow-y-auto space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            <span>Categoria ({categories.length})</span>
            <span>Produtos Associados</span>
          </div>

          {categories.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              Nenhuma categoria cadastrada.
            </div>
          ) : (
            categories.map((cat) => {
              const productCount = products.filter((p) => p.category === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl transition-all hover:border-slate-300 dark:hover:border-slate-600"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                        cat.badgeColor || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {cat.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <Package className="w-3.5 h-3.5" />
                      <span>{productCount} {productCount === 1 ? 'produto' : 'produtos'}</span>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => removeCategory(cat.id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          productCount > 0
                            ? 'text-slate-300 dark:text-slate-600 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                            : 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-700'
                        }`}
                        title={
                          productCount > 0
                            ? `Não é possível remover (${productCount} produtos vinculados)`
                            : `Eliminar categoria "${cat.name}"`
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-slate-400" />
            <span>Categorias vinculadas a produtos não podem ser excluídas.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold rounded-xl transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
