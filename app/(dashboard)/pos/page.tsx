"use client";

import React, { useState } from "react";
import { useApp, Product, Customer } from "@/context/AppContext";
import {
  ShoppingCart,
  UserPlus,
  Trash2,
  DollarSign,
  CreditCard,
  Send,
  Plus,
  Minus,
  Search,
  Receipt,
  User,
  Coffee,
  CheckCircle2,
  Printer
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";

export default function POSPage() {
  const {
    products,
    cart,
    cartCustomer,
    setCartCustomer,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    customers,
    addCustomer,
    completePOSCheckout,
    settings
  } = useApp();

  // Tab state for mobile responsiveness (products view vs cart view)
  const [activeTab, setActiveTab] = useState<"products" | "cart">("products");

  // Filtering products
  const [selectedCategory, setSelectedCategory] = useState<"all" | "banana_bread" | "cakes" | "pastries" | "drinks">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Customer Modal state
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [custNotes, setCustNotes] = useState("");

  // Search Customer state
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [showCustDropdown, setShowCustDropdown] = useState(false);

  // Payment Calculation states
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "pos" | "transfer">("cash");
  const [amountReceived, setAmountReceived] = useState<string>("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<any>(null);

  // Filtered product listing
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = Math.round((subtotal * settings.taxRate) / 100);
  const total = subtotal + tax;

  const changeDue = Math.max(0, (parseFloat(amountReceived) || 0) - total);

  // Customer Addition
  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone) return;

    try {
      const newCust = await addCustomer({
        name: custName,
        phone: custPhone,
        address: custAddress,
        notes: custNotes
      });

      setCartCustomer(newCust);
      setNewCustomerOpen(false);
      
      // Clear forms
      setCustName("");
      setCustPhone("");
      setCustAddress("");
      setCustNotes("");
    } catch (err) {
      console.error(err);
    }
  };

  // Search Customer dropdown matches
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
    c.phone.includes(customerSearchQuery)
  );

  // Checkout Completion Trigger
  const handleCheckoutSubmit = async () => {
    if (cart.length === 0) return;
    
    const parsedAmt = paymentMethod === "cash" ? parseFloat(amountReceived) || 0 : total;
    
    if (paymentMethod === "cash" && parsedAmt < total) {
      alert("Error: Insufficient cash received!");
      return;
    }

    const completedInvoice = await completePOSCheckout(paymentMethod, parsedAmt);
    if (completedInvoice) {
      setLastReceipt(completedInvoice);
      setReceiptOpen(true);
      setAmountReceived("");
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)]">
      
      {/* Mobile navigation tab buttons */}
      <div className="flex md:hidden rounded-xl bg-muted p-1 border border-border">
        <button
          onClick={() => setActiveTab("products")}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
            activeTab === "products" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
          }`}
        >
          Catalog ({filteredProducts.length})
        </button>
        <button
          onClick={() => setActiveTab("cart")}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
            activeTab === "cart" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          Checkout ({cart.length})
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Side: Product Selection Grid (Collapsible/Hidden on mobile if cart tab active) */}
        <div className={`md:col-span-7 xl:col-span-8 flex flex-col space-y-4 overflow-hidden h-full ${
          activeTab === "products" ? "flex" : "hidden md:flex"
        }`}>
          {/* Categories Selector list */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar shrink-0">
            {(["all", "banana_bread", "cakes", "pastries", "drinks"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap capitalize border transition-all ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat === "all" ? "All Items" : cat.replace("_", " ")}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative shrink-0">
            <Search className="absolute inset-y-0 left-0.5 ml-3.5 my-auto h-4.5 w-4.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search catalog by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border bg-card py-3 pl-11 pr-4 text-sm font-medium outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* Product Cards Grid */}
          <div className="flex-1 overflow-y-auto grid gap-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 pr-1 pb-4">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                <Coffee className="h-10 w-10 text-muted-foreground mb-4 animate-bounce" />
                <h3 className="font-semibold text-foreground">No matches found</h3>
                <p className="text-xs text-muted-foreground mt-1">Try updating your filters or search keywords.</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
                >
                  <div className="space-y-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-2xl group-hover:rotate-6 transition-transform shadow-xs">
                      {product.image}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-foreground leading-tight group-hover:text-primary transition-colors">
                        {product.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground leading-relaxed mt-1 line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-border/40 pt-3 mt-3">
                    <span className="text-sm font-extrabold text-foreground">
                      ₦{product.price.toLocaleString()}
                    </span>
                    <button className="rounded-lg bg-primary/10 p-1.5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                      <Plus className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Shopping Cart & Checkout Drawer (Hidden on mobile if products tab active) */}
        <div className={`md:col-span-5 xl:col-span-4 flex flex-col bg-card border border-border rounded-2xl overflow-hidden h-full ${
          activeTab === "cart" ? "flex" : "hidden md:flex"
        }`}>
          {/* Cart Header & Customer picker */}
          <div className="p-5 border-b border-border/80 bg-muted/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-foreground flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                Receipt Cart
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-danger hover:underline font-bold"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Customer Finder Input */}
            <div className="relative">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <User className="absolute inset-y-0 left-0.5 ml-3 my-auto h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder={cartCustomer ? `Linked: ${cartCustomer.name}` : "Walk-in Customer..."}
                    value={customerSearchQuery}
                    onChange={(e) => {
                      setCustomerSearchQuery(e.target.value);
                      setShowCustDropdown(true);
                    }}
                    onFocus={() => setShowCustDropdown(true)}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-8 text-xs font-semibold outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                  {cartCustomer && (
                    <button
                      onClick={() => {
                        setCartCustomer(null);
                        setCustomerSearchQuery("");
                      }}
                      className="absolute right-3.5 inset-y-0 my-auto text-xs text-muted-foreground hover:text-danger font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setNewCustomerOpen(true)}
                  className="rounded-xl border border-border hover:bg-muted text-muted-foreground p-2.5 hover:text-foreground transition-colors"
                  title="Create new CRM profile"
                >
                  <UserPlus className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Customer Search Dropdown suggestions */}
              {showCustDropdown && customerSearchQuery && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowCustDropdown(false)} />
                  <div className="absolute left-0 mt-1.5 z-20 w-full rounded-xl border border-border bg-card p-1 shadow-lg glass-panel max-h-48 overflow-y-auto">
                    {filteredCustomers.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-muted-foreground">No customer profiles found.</div>
                    ) : (
                      filteredCustomers.map(c => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setCartCustomer(c);
                            setCustomerSearchQuery("");
                            setShowCustDropdown(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-muted transition-colors"
                        >
                          <div>
                            <div className="font-bold text-foreground">{c.name}</div>
                            <div className="text-[10px] text-muted-foreground">{c.phone}</div>
                          </div>
                          <span className="text-[10px] bg-muted px-2 py-0.5 rounded-md font-bold">₦{c.totalSpend.toLocaleString()}</span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <div className="rounded-full bg-muted p-3.5 text-muted-foreground mb-3">
                  <ShoppingCart className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-semibold text-foreground">Cart is empty</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">Click catalog items to add them here.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 border-b border-border/40 pb-3">
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-foreground truncate">{item.product.name}</h5>
                    <span className="text-[10px] text-muted-foreground mt-0.5 block">
                      ₦{item.product.price.toLocaleString()} each
                    </span>
                  </div>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 border border-border rounded-lg bg-background p-1">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="rounded-md p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-extrabold w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="rounded-md p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="text-xs font-extrabold text-foreground min-w-[50px] text-right">
                    ₦{(item.product.price * item.quantity).toLocaleString()}
                  </span>
                  
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-muted-foreground hover:text-danger p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Cart Pricing summary & checkout buttons */}
          <div className="border-t border-border/80 bg-muted/20 p-5 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between font-semibold text-muted-foreground">
                <span>Subtotal</span>
                <span>₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold text-muted-foreground">
                <span>VAT ({settings.taxRate}%)</span>
                <span>₦{tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-extrabold text-foreground text-sm border-t border-border/40 pt-1.5 mt-1.5">
                <span>Total Due</span>
                <span>₦{total.toLocaleString()}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2">
              {(["cash", "pos", "transfer"] as const).map((method) => {
                const Icon = method === "cash" ? DollarSign : method === "pos" ? CreditCard : Send;
                return (
                  <button
                    key={method}
                    onClick={() => {
                      setPaymentMethod(method);
                      if (method !== "cash") setAmountReceived("");
                    }}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-center transition-all ${
                      paymentMethod === method
                        ? "bg-secondary text-secondary-foreground border-secondary shadow-xs font-bold"
                        : "bg-background border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 mb-1" />
                    <span className="text-[10px] uppercase font-bold tracking-wide">{method}</span>
                  </button>
                );
              })}
            </div>

            {/* Cash Tender input helper */}
            {paymentMethod === "cash" && (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Amount Received (₦)
                </label>
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="number"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    placeholder="e.g. 5000"
                    className="col-span-8 rounded-xl border border-border bg-background py-2 px-3 text-xs font-semibold outline-hidden focus:border-primary"
                  />
                  <button
                    onClick={() => setAmountReceived(total.toString())}
                    className="col-span-4 rounded-xl border border-border bg-muted py-2 text-center text-xs font-bold hover:bg-muted/80 text-foreground"
                  >
                    Exact
                  </button>
                </div>
                {parseFloat(amountReceived) >= total && (
                  <div className="flex justify-between items-center bg-success/10 rounded-lg p-2 border border-success/20 text-xs font-bold text-success">
                    <span>Change Due:</span>
                    <span>₦{changeDue.toLocaleString()}</span>
                  </div>
                )}
              </div>
            )}

            {/* Complete Sale Action */}
            <button
              onClick={handleCheckoutSubmit}
              disabled={cart.length === 0}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-secondary to-primary py-3.5 px-4 text-xs font-bold text-white shadow-md hover:shadow-lg transition-all disabled:opacity-50 hover:brightness-110"
            >
              <Receipt className="h-4.5 w-4.5" />
              COMPLETE CHECKOUT
            </button>
          </div>
        </div>

      </div>

      {/* CRM New Customer Dialog Modal */}
      <Dialog
        isOpen={newCustomerOpen}
        onClose={() => setNewCustomerOpen(false)}
        title="Create Customer Profile"
        size="sm"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Name</label>
            <input
              type="text"
              required
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              placeholder="e.g. Chioma Adeleke"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={custPhone}
              onChange={(e) => setCustPhone(e.target.value)}
              placeholder="e.g. 08031234567"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Address</label>
            <input
              type="text"
              value={custAddress}
              onChange={(e) => setCustAddress(e.target.value)}
              placeholder="e.g. 14, Estate View, Mowe"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Preference Notes</label>
            <textarea
              value={custNotes}
              onChange={(e) => setCustNotes(e.target.value)}
              placeholder="e.g. Wants bread without butter, nuts, etc."
              rows={2}
              className="w-full rounded-xl border border-border bg-background py-2 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-3 px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
          >
            SAVE PROFILE
          </button>
        </form>
      </Dialog>

      {/* Invoice Receipt Modal Dialog */}
      <Dialog
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        title="Checkout Invoice Receipt"
        size="sm"
      >
        {lastReceipt && (
          <div className="space-y-6">
            {/* Top Success Badge */}
            <div className="flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-10 w-10 text-success mb-2 animate-bounce" />
              <h4 className="font-extrabold text-foreground">Sale Completed Successfully</h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">Invoice #{lastReceipt.id}</p>
            </div>

            {/* Thermal Invoice Print Layout */}
            <div className="border border-border/80 bg-slate-50 dark:bg-zinc-950 p-6 rounded-2xl font-mono text-xs text-foreground space-y-4 max-w-sm mx-auto shadow-inner relative overflow-hidden">
              {/* Receipt Visual top notches */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-muted via-border to-muted" />

              <div className="text-center space-y-1">
                <h5 className="font-black text-sm uppercase tracking-wide">{settings.businessName}</h5>
                <p className="text-[10px] text-muted-foreground">{settings.address}</p>
                <p className="text-[10px] text-muted-foreground">Tel: {settings.phone}</p>
              </div>

              <div className="border-y border-dashed border-border/85 py-2.5 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span>DATE: {new Date(lastReceipt.date).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>INV NO: {lastReceipt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>CASHIER: {lastReceipt.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER: {lastReceipt.customerName}</span>
                </div>
              </div>

              {/* Items grid list */}
              <div className="space-y-2 border-b border-dashed border-border/85 pb-2.5 text-[10px]">
                <div className="grid grid-cols-12 font-bold text-muted-foreground border-b border-border/30 pb-1">
                  <span className="col-span-6">ITEM</span>
                  <span className="col-span-2 text-center">QTY</span>
                  <span className="col-span-4 text-right">TOTAL</span>
                </div>
                {lastReceipt.items.map((it: any, i: number) => (
                  <div key={i} className="grid grid-cols-12 py-0.5">
                    <span className="col-span-6 truncate font-medium">{it.name}</span>
                    <span className="col-span-2 text-center">{it.quantity}</span>
                    <span className="col-span-4 text-right font-semibold">₦{it.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Aggregates */}
              <div className="space-y-1.5 font-bold text-[10px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>SUBTOTAL:</span>
                  <span>₦{lastReceipt.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>VAT ({settings.taxRate}%):</span>
                  <span>₦{lastReceipt.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-border/40 pt-1 text-foreground">
                  <span>GRAND TOTAL:</span>
                  <span>₦{lastReceipt.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground pt-1.5 border-t border-dashed border-border/60">
                  <span>PAY METHOD:</span>
                  <span className="uppercase">{lastReceipt.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>TENDERED:</span>
                  <span>₦{lastReceipt.amountReceived.toLocaleString()}</span>
                </div>
                {lastReceipt.paymentMethod === "cash" && (
                  <div className="flex justify-between text-success">
                    <span>CHANGE DUE:</span>
                    <span>₦{lastReceipt.change.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="text-center text-[9px] text-muted-foreground pt-4 border-t border-border/20">
                *** THANK YOU FOR YOUR PATRONAGE! ***
              </div>
            </div>

            {/* Print Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handlePrintReceipt}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-muted py-3 text-xs font-semibold hover:bg-muted/80 text-foreground transition-colors border border-border/50"
              >
                <Printer className="h-4 w-4" />
                PRINT THERMAL
              </button>
              <button
                onClick={() => setReceiptOpen(false)}
                className="flex-1 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all"
              >
                CLOSE WINDOW
              </button>
            </div>
          </div>
        )}
      </Dialog>
      
    </div>
  );
}
