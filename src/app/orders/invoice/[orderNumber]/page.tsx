"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";

type InvoiceOrder = {
  orderNumber: string;
  createdAt: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  address: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    id: string;
    quantity: number;
    price: number;
    variant: string | null;
    product: {
      title: string;
      brand: { name: string };
    };
  }[];
};

export default function InvoicePage() {
  const params = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<InvoiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/orders/invoice?orderNumber=${encodeURIComponent(params.orderNumber)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invoice not found");
        setOrder(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load invoice");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params.orderNumber]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading invoice...</div>;
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <p className="text-red-600 font-semibold mb-3">{error || "Invoice not found"}</p>
        <Link href="/orders" className="text-pink-600 text-sm hover:underline">Back to My Orders</Link>
      </div>
    );
  }

  // Assuming inclusive 12% GST for fashion/retail demo invoice
  const taxableValue = Math.round((order.totalAmount / 1.12) * 100) / 100;
  const totalGst = Math.round((order.totalAmount - taxableValue) * 100) / 100;
  const cgst = Math.round((totalGst / 2) * 100) / 100;
  const sgst = Math.round((totalGst - cgst) * 100) / 100;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 print:bg-white print:py-0">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4 print:hidden">
          <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-pink-600">
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold px-4 py-2 rounded-md shadow"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm print:border-0 print:shadow-none">
          <div className="flex items-start justify-between border-b pb-5 mb-6">
            <div>
              <h1 className="text-2xl font-extrabold text-pink-600">
                Sajni<span className="text-gray-900">Mart</span>
              </h1>
              <p className="text-xs text-gray-500 mt-1">Tax Invoice / Bill of Supply</p>
              <p className="text-xs text-gray-500">support@sajnimart.com</p>
            </div>
            <div className="text-right text-sm">
              <p className="font-bold text-gray-900">Invoice #{order.orderNumber}</p>
              <p className="text-xs text-gray-500">
                Date: {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </p>
              <p className="text-xs text-gray-500">
                Payment: {order.paymentMethod} ({order.paymentStatus})
              </p>
            </div>
          </div>

          <div className="mb-6 text-sm">
            <p className="text-xs font-bold text-gray-500 uppercase mb-1">Billing & Shipping Address</p>
            <p className="font-semibold text-gray-900">{order.address.fullName}</p>
            <p className="text-gray-700">{order.address.line1}</p>
            <p className="text-gray-700">
              {order.address.city}, {order.address.state} - {order.address.pincode}
            </p>
            <p className="text-gray-700">Phone: {order.address.phone}</p>
          </div>

          <table className="w-full text-sm border border-gray-200 mb-6">
            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="text-left px-3 py-2 border-b">Item</th>
                <th className="text-center px-3 py-2 border-b">Qty</th>
                <th className="text-right px-3 py-2 border-b">Rate</th>
                <th className="text-right px-3 py-2 border-b">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-b last:border-b-0">
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-gray-900">{item.product.title}</p>
                    <p className="text-xs text-gray-500">
                      {item.product.brand.name} {item.variant ? `• ${item.variant}` : ""}
                    </p>
                  </td>
                  <td className="text-center px-3 py-2.5">{item.quantity}</td>
                  <td className="text-right px-3 py-2.5">₹{item.price}</td>
                  <td className="text-right px-3 py-2.5 font-medium">
                    ₹{item.price * item.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-72 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount</span>
                  <span>-₹{order.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Taxable Value</span>
                <span>₹{taxableValue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>CGST (6%)</span>
                <span>₹{cgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>SGST (6%)</span>
                <span>₹{sgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-gray-900 border-t pt-2 mt-2">
                <span>Grand Total</span>
                <span>₹{order.totalAmount}</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 text-center mt-8 border-t pt-4">
            This is a computer-generated invoice for SajniMart. No signature required.
          </p>
        </div>
      </div>
    </div>
  );
}