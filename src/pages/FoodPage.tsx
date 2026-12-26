import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Popcorn, Ticket, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FoodItem } from '../types/cinema';

export const FoodPage: React.FC = () => {
  const { foodItems, foodCart, addToFoodCart, updateFoodQty, clearFoodCart, getFoodName, t } =
    useApp();
  const [category, setCategory] = useState<'all' | FoodItem['category']>('all');

  const categories: { id: 'all' | FoodItem['category']; label: string }[] = [
    { id: 'all', label: 'All Menu' },
    { id: 'popcorn', label: 'Popcorn' },
    { id: 'drinks', label: 'Soft Drinks' },
    { id: 'snacks', label: 'Snacks' },
    { id: 'combos', label: 'Combo Offers' },
  ];

  const filtered =
    category === 'all' ? foodItems : foodItems.filter((i) => i.category === category);

  const total = foodCart.reduce((sum, f) => sum + f.item.priceKgs * f.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="mb-8">
        <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F5F0EB]">
          Broadway Concession & Bar
        </h1>
        <p className="text-sm text-[#89848A] mt-2">
          Pre-order artisan popcorn, chilled drinks, and combos. Your order connects directly to your ticket booking.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`px-4 py-2 rounded text-xs font-medium transition-colors border ${
              category === c.id
                ? 'bg-[#641E32] border-[#C5A16A]/40 text-[#F5F0EB]'
                : 'bg-[#191619] border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Menu Grid */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const inCart = foodCart.find((c) => c.item.id === item.id);
            return (
              <div
                key={item.id}
                className="bg-[#191619] border border-[#2E282F] rounded-md overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#111013] relative overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={getFoodName(item)}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold bg-[#111013]/85 text-[#C5A16A] rounded border border-[#C5A16A]/30">
                    {item.priceKgs} {t('currency')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#C5A16A]">
                      {item.size}
                    </span>
                    <h3 className="font-editorial text-2xl text-[#F5F0EB] mt-0.5">
                      {getFoodName(item)}
                    </h3>
                    <p className="text-xs text-[#89848A] mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {inCart ? (
                    <div className="flex items-center justify-between bg-[#111013] border border-[#641E32] rounded p-2">
                      <button
                        onClick={() => updateFoodQty(item.id, inCart.quantity - 1)}
                        className="p-1.5 rounded bg-[#191619] text-[#F5F0EB] hover:bg-[#2E282F]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-semibold text-[#F5F0EB]">
                        {inCart.quantity} in order
                      </span>
                      <button
                        onClick={() => updateFoodQty(item.id, inCart.quantity + 1)}
                        className="p-1.5 rounded bg-[#641E32] text-[#F5F0EB] hover:bg-[#7E2740]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToFoodCart(item)}
                      className="w-full py-2.5 rounded bg-[#641E32]/25 hover:bg-[#641E32] border border-[#641E32] text-xs font-medium text-[#F5F0EB] transition-colors"
                    >
                      Add to Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Sidebar */}
        <div className="lg:col-span-4 bg-[#191619] border border-[#641E32]/60 rounded-lg p-6 space-y-5 sticky top-24">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-2xl text-[#F5F0EB] flex items-center gap-2">
              <Popcorn className="w-5 h-5 text-[#C5A16A]" />
              Snack Order
            </h3>
            {foodCart.length > 0 && (
              <button
                onClick={clearFoodCart}
                className="text-xs text-[#89848A] hover:text-red-400 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          {foodCart.length === 0 ? (
            <p className="text-sm text-[#89848A] py-6 text-center">
              Your concession basket is empty. Add popcorn or combos to attach to your cinema booking.
            </p>
          ) : (
            <div className="space-y-3 divide-y divide-[#2E282F]">
              {foodCart.map((c) => (
                <div key={c.item.id} className="pt-3 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="text-[#F5F0EB] truncate">{getFoodName(c.item)}</p>
                    <p className="text-xs text-[#89848A]">
                      {c.quantity} × {c.item.priceKgs} {t('currency')}
                    </p>
                  </div>
                  <span className="text-[#C5A16A] font-semibold shrink-0">
                    {c.quantity * c.item.priceKgs} {t('currency')}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-[#2E282F] flex items-center justify-between">
            <span className="text-sm text-[#89848A]">Food Total</span>
            <span className="text-xl font-semibold text-[#F5F0EB]">
              {total} {t('currency')}
            </span>
          </div>

          <Link
            to="/booking"
            className="w-full py-3 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-[#C5A16A]/30"
          >
            <Ticket className="w-4 h-4 text-[#C5A16A]" />
            Attach to Seat Booking
          </Link>
        </div>
      </div>
    </div>
  );
};
