import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, Eye, Clock, MapPin, Phone } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { SELLER_ORDER_STATUSES, formatINR, formatDate } from '../../utils/format';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function SellerOrdersView() {
  const { state, currentSeller, updateSellerOrderStatus } = useErp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailOrder, setDetailOrder] = useState(null);

  const myOrders = useMemo(() => {
    return state.orders
      .filter((o) => o.sellerId === currentSeller.id)
      .filter((o) => statusFilter === 'All' || o.status === statusFilter);
  }, [state.orders, currentSeller.id, statusFilter]);

  const activeDetail = detailOrder
    ? state.orders.find((o) => o.id === detailOrder.id) || detailOrder
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">Order Management</h1>
        <p className="text-sm text-[#252525]/65">
          Accept orders, update handmade preparation stages, and share live timeline tracking
        </p>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...SELLER_ORDER_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              statusFilter === st
                ? 'bg-[#245B45] text-[#FFF8EB]'
                : 'bg-white border border-[#245B45]/15 text-[#252525]/75'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10 text-[#252525]/75">
              <tr>
                <th className="py-3.5 px-4 font-bold">Order ID</th>
                <th className="py-3.5 px-4 font-bold">Customer</th>
                <th className="py-3.5 px-4 font-bold">Items & Qty</th>
                <th className="py-3.5 px-4 font-bold">Amount</th>
                <th className="py-3.5 px-4 font-bold">Payment</th>
                <th className="py-3.5 px-4 font-bold">Dates</th>
                <th className="py-3.5 px-4 font-bold">Order Status</th>
                <th className="py-3.5 px-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {myOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#252525]/60">
                    No orders match this status.
                  </td>
                </tr>
              ) : (
                myOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F8F6F0]/60">
                    <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{ord.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#252525]">{ord.customerName}</div>
                      <div className="text-[11px] text-[#252525]/60">{ord.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4 max-w-[220px]">
                      {ord.items.map((i) => (
                        <div key={`${i.productId}-${i.variation}`} className="truncate">
                          <strong>{i.quantity}×</strong> {i.productName}{' '}
                          <span className="text-[#252525]/55">({i.variation})</span>
                        </div>
                      ))}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{formatINR(ord.totalAmount)}</td>
                    <td className="py-3.5 px-4"><StatusBadge status={ord.paymentStatus} /></td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#252525]/70">
                      <div>Ordered: {formatDate(ord.orderDate)}</div>
                      <div>Due: {formatDate(ord.expectedDelivery)}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={ord.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {ord.status === 'New Order' && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateSellerOrderStatus(ord.id, 'Accepted', 'Order accepted by seller')}
                              className="px-2.5 py-1 rounded-lg bg-[#245B45] text-white font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateSellerOrderStatus(ord.id, 'Cancelled', 'Order declined by seller')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          </>
                        )}
                        {ord.status === 'Accepted' && (
                          <button
                            type="button"
                            onClick={() => updateSellerOrderStatus(ord.id, 'Processing', 'Handcrafting in progress')}
                            className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer"
                          >
                            Start Preparing
                          </button>
                        )}
                        {ord.status === 'Processing' && (
                          <button
                            type="button"
                            onClick={() => updateSellerOrderStatus(ord.id, 'Ready to Ship', 'Packed & ready for pickup')}
                            className="px-2.5 py-1 rounded-lg bg-purple-600 text-white font-semibold cursor-pointer"
                          >
                            Mark Ready to Ship
                          </button>
                        )}
                        {ord.status === 'Ready to Ship' && (
                          <button
                            type="button"
                            onClick={() => updateSellerOrderStatus(ord.id, 'Shipped', 'Dispatched to customer')}
                            className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
                          >
                            Mark Shipped
                          </button>
                        )}
                        {ord.status === 'Shipped' && (
                          <button
                            type="button"
                            onClick={() => updateSellerOrderStatus(ord.id, 'Delivered', 'Confirmed delivered')}
                            className="px-2.5 py-1 rounded-lg bg-[#245B45] text-white font-semibold cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDetailOrder(ord)}
                          className="px-2.5 py-1 rounded-lg bg-[#F8F6F0] hover:bg-[#245B45]/10 text-[#252525] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" /> Timeline
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Visual Timeline Modal */}
      <Modal
        open={!!activeDetail}
        onClose={() => setDetailOrder(null)}
        title={`Order Details • ${activeDetail?.id || ''}`}
        subtitle={`Placed on ${formatDate(activeDetail?.orderDate)} • ${activeDetail?.paymentStatus || ''}`}
      >
        {activeDetail && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-white border border-[#245B45]/15 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-[#245B45] uppercase text-[10px]">Customer Details</div>
                <div className="text-sm font-bold text-[#252525]">{activeDetail.customerName}</div>
                <div className="flex items-center gap-1.5 text-[#252525]/70">
                  <Phone className="w-3.5 h-3.5" /> {activeDetail.customerPhone}
                </div>
                <div className="flex items-start gap-1.5 text-[#252525]/70">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {activeDetail.shippingAddress}
                </div>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#245B45] uppercase text-[10px]">Order Summary</div>
                {activeDetail.items.map((item) => (
                  <div key={`${item.productId}-${item.variation}`} className="flex justify-between">
                    <span>{item.quantity}× {item.productName} ({item.variation})</span>
                    <strong>{formatINR(item.price * item.quantity)}</strong>
                  </div>
                ))}
                <div className="pt-2 border-t border-stone-100 flex justify-between font-extrabold text-sm text-[#245B45]">
                  <span>Total</span>
                  <span>{formatINR(activeDetail.totalAmount + (activeDetail.deliveryFee || 0))}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-[#252525]/65 mb-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#245B45]" />
                Visual Order Timeline
              </h3>
              <div className="space-y-3 border-l-2 border-[#245B45]/25 ml-2 pl-4">
                {(activeDetail.timeline || []).map((ev, i) => (
                  <div key={i} className="relative">
                    <span className="w-3 h-3 rounded-full bg-[#245B45] ring-4 ring-[#FFF8EB] absolute -left-[23px] top-1" />
                    <div className="flex items-center gap-2">
                      <StatusBadge status={ev.status} />
                      <span className="text-[11px] text-[#252525]/55">{ev.time}</span>
                    </div>
                    <p className="text-xs text-[#252525]/80 mt-1">{ev.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
