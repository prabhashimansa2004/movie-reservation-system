import { useState } from "react";
import {
  CreditCard,
  Building2,
  UploadCloud,
  FileCheck,
  ShieldCheck,
  AlertTriangle,
  Info,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  FileText,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatLKR } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface CheckoutPaymentProps {
  purchaseKind?: "booking" | "streaming";
  totalAmount: number;
  onPaymentSuccess: (details: {
    method: "card" | "bank_slip";
    slipUrl?: string | undefined;
    transactionReference?: string | undefined;
  }) => Promise<void>;
  bookingSummary?: {
    movieTitle: string;
    showDate: string;
    showTime: string;
    seats: string[];
    hallName: string;
    theatreName: string;
  };
}

export function CheckoutPayment({
  totalAmount,
  purchaseKind = "booking",
  onPaymentSuccess,
  bookingSummary,
}: CheckoutPaymentProps) {
  const [paymentTab, setPaymentTab] = useState<"card" | "bank_slip">("card");

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Bank slip upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [transferRef, setTransferRef] = useState("");

  // Cancellation policy state
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [policyAgreed, setPolicyAgreed] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Format Card Number (adds space every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(" ") || val;
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (val.length >= 3) {
      setCardExpiry(`${val.slice(0, 2)}/${val.slice(2)}`);
    } else {
      setCardExpiry(val);
    }
  };

  // Handle Slip Upload
  const handleFileDrop = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB.");
      return;
    }

    setUploadedFile(file);
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      toast.error("Choose a PNG, JPEG or PDF receipt.");
      setUploadedFile(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(reader.result as string);
    reader.readAsDataURL(file);
    toast.success(`Attached receipt: ${file.name}`);
  };

  const handlePay = async () => {
    if (!policyAgreed) {
      toast.error("Please acknowledge the purchase terms to proceed.");
      return;
    }

    if (paymentTab === "card") {
      if (
        cardNumber.replace(/\s/g, "").length < 16 ||
        !cardExpiry ||
        cardCvv.length < 3 ||
        !cardHolder
      ) {
        toast.error("Please fill in valid card details.");
        return;
      }
    } else {
      if (!uploadedFile || !uploadPreview) {
        toast.error("Please upload your bank deposit/transfer slip.");
        return;
      }
    }

    setProcessing(true);
    try {
      await onPaymentSuccess({
        method: paymentTab,
        slipUrl: paymentTab === "bank_slip" ? (uploadPreview ?? undefined) : undefined,
        transactionReference: transferRef,
      });
    } catch (e: any) {
      toast.error(e.message || "Payment could not be saved.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-xs text-amber-300">
        University payment demonstration. Card payments do not charge money. Bank receipts are saved
        for staff review.
      </p>
      {/* Payment Method Selector */}
      <div className="flex rounded-xl border border-white/10 bg-[#0F172A]/70 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setPaymentTab("card")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300",
            paymentTab === "card"
              ? "bg-gradient-to-r from-primary to-cyan-500 text-slate-950 shadow-glow-cyan font-bold"
              : "text-muted-foreground hover:text-white",
          )}
        >
          <CreditCard className="size-4" />
          Credit / Debit Card
        </button>
        <button
          type="button"
          onClick={() => setPaymentTab("bank_slip")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300",
            paymentTab === "bank_slip"
              ? "bg-gradient-to-r from-accent to-indigo-500 text-white shadow-glow-violet font-bold"
              : "text-muted-foreground hover:text-white",
          )}
        >
          <Building2 className="size-4" />
          Bank Transfer / Slip
        </button>
      </div>

      {/* CARD PAYMENT TAB */}
      {paymentTab === "card" && (
        <div className="space-y-5">
          {/* Glassmorphic Virtual Card Preview */}
          <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/60 p-6 shadow-glow-cyan text-white">
            <div className="flex justify-between items-center mb-6">
              <span className="font-display text-xl tracking-widest text-cyan-300">
                CINEVERSE PAY
              </span>
              <Sparkles className="size-5 text-cyan-400" />
            </div>
            <p className="font-mono text-xl tracking-widest text-cyan-100 min-h-7">
              {cardNumber || "•••• •••• •••• ••••"}
            </p>
            <div className="flex justify-between items-end mt-6 text-xs text-muted-foreground uppercase">
              <div>
                <p className="text-[10px] text-cyan-400">Cardholder</p>
                <p className="font-medium text-white tracking-wider truncate max-w-[180px]">
                  {cardHolder || "YOUR NAME"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-cyan-400">Expires</p>
                <p className="font-mono font-medium text-white">{cardExpiry || "MM/YY"}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="card-number">Card Number</Label>
              <Input
                id="card-number"
                type="text"
                placeholder="4111 2222 3333 4444"
                value={cardNumber}
                onChange={handleCardNumberChange}
                className="bg-slate-950/70 border-slate-700 font-mono tracking-wider h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="card-holder">Cardholder Name</Label>
              <Input
                id="card-holder"
                type="text"
                placeholder="John Doe"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                className="bg-slate-950/70 border-slate-700 h-11 uppercase"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="card-expiry">Expiry Date</Label>
                <Input
                  id="card-expiry"
                  type="text"
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={handleExpiryChange}
                  className="bg-slate-950/70 border-slate-700 font-mono text-center h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="card-cvv">CVV / CVC</Label>
                <Input
                  id="card-cvv"
                  type="password"
                  maxLength={4}
                  placeholder="•••"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                  className="bg-slate-950/70 border-slate-700 font-mono text-center h-11"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BANK TRANSFER / SLIP UPLOAD TAB */}
      {paymentTab === "bank_slip" && (
        <div className="space-y-5">
          {/* Cinema Bank Account Card */}
          <div className="rounded-2xl border border-indigo-500/30 bg-slate-950/80 p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                <Building2 className="size-4 text-indigo-400" /> Example Bank Details — Demo Only
              </h4>
              <span className="text-[11px] font-mono text-indigo-300">Commercial Bank</span>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-muted-foreground">Account Name:</dt>
                <dd className="font-semibold text-foreground">CineVerse Cinemas Pvt Ltd</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Account Number:</dt>
                <dd className="font-mono font-bold text-cyan-400">DEMO — DO NOT TRANSFER</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Branch:</dt>
                <dd className="text-foreground">Colombo City Branch (044)</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">SWIFT Code:</dt>
                <dd className="font-mono text-foreground">CCEYLKX</dd>
              </div>
            </dl>
          </div>

          {/* Slip Dropzone Upload */}
          <div className="space-y-2">
            <Label>Upload Deposit Slip / Transfer Receipt</Label>
            <label
              htmlFor="slip-upload"
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 cursor-pointer transition-all",
                uploadedFile
                  ? "border-emerald-500/50 bg-emerald-950/10"
                  : "border-slate-700 bg-slate-950/50 hover:border-cyan-400/50 hover:bg-slate-900/50",
              )}
            >
              <input
                id="slip-upload"
                type="file"
                accept="image/png,image/jpeg,image/jpg,application/pdf"
                className="hidden"
                onChange={handleFileDrop}
              />
              {uploadedFile ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <CheckCircle2 className="size-8 text-emerald-400" />
                  <p className="text-sm font-semibold text-white">{uploadedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(uploadedFile.size / 1024).toFixed(1)} KB · Click to replace
                  </p>
                  {uploadPreview && uploadPreview !== "pdf" && (
                    <img
                      src={uploadPreview}
                      alt="Slip preview"
                      className="mt-2 max-h-32 rounded-lg border border-slate-700 object-contain"
                    />
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-center">
                  <UploadCloud className="size-8 text-cyan-400" />
                  <p className="text-sm font-medium text-foreground">
                    Click or drag &amp; drop payment receipt
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Supports PNG, JPG, or PDF (Max 5MB)
                  </p>
                </div>
              )}
            </label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ref-no">Transaction / Reference Number (Optional)</Label>
            <Input
              id="ref-no"
              type="text"
              placeholder="e.g. TXN-994821"
              value={transferRef}
              onChange={(e) => setTransferRef(e.target.value)}
              className="bg-slate-950/70 border-slate-700 font-mono h-11"
            />
          </div>
        </div>
      )}

      {/* DYNAMIC CANCELLATION & REFUND POLICY MODAL / CHECKBOX */}
      {purchaseKind === "streaming" ? <label className="flex gap-3 text-sm"><input type="checkbox" checked={policyAgreed} onChange={e => setPolicyAgreed(e.target.checked)} /> I understand this is a demo purchase for streaming and downloading this movie. No real payment is processed; bank receipts require staff approval.</label> : <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-4 space-y-3">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="policy-agree"
            checked={policyAgreed}
            onChange={(e) => setPolicyAgreed(e.target.checked)}
            className="mt-1 size-4 rounded border-cyan-700 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
          />
          <label
            htmlFor="policy-agree"
            className="text-xs text-slate-300 leading-relaxed cursor-pointer select-none"
          >
            I agree to the CineVerse{" "}
            <button
              type="button"
              onClick={() => setPolicyModalOpen(true)}
              className="text-cyan-400 font-semibold underline underline-offset-2 hover:text-cyan-300"
            >
              Cancellation &amp; Refund Policy
            </button>{" "}
            and verify that the booking details are accurate.
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground pt-1 border-t border-white/5">
          <div className="flex items-center gap-1 text-emerald-400">
            <span>&gt;24h: 90% refund</span>
          </div>
          <div className="flex items-center gap-1 text-amber-400">
            <span>4-24h: 50% refund</span>
          </div>
          <div className="flex items-center gap-1 text-red-400">
            <span>&lt;4h: Non-refundable</span>
          </div>
        </div>
      </div>}

      {/* PAY / CONFIRM BUTTON */}
      <Button
        type="button"
        onClick={handlePay}
        disabled={processing || !policyAgreed}
        className="w-full h-12 bg-gradient-to-r from-primary to-cyan-500 text-slate-950 font-bold text-base shadow-glow-cyan gap-2"
      >
        {processing ? (
          "Processing Transaction…"
        ) : (
          <>
            <Lock className="size-4" /> Pay {formatLKR(totalAmount)}{" "}
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>

      {/* CANCELLATION POLICY MODAL */}
      <Dialog open={policyModalOpen} onOpenChange={setPolicyModalOpen}>
        <DialogContent className="bg-slate-950 border-slate-800 text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-cyan-400 font-display text-2xl">
              <ShieldCheck className="size-6 text-primary" /> CineVerse Refund &amp; Cancellation
              Policy
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-4 text-sm text-slate-300 pt-3">
                <p>
                  To protect seat inventory and support fair scheduling, cancellations are refunded
                  dynamically based on showtime proximity:
                </p>

                <div className="space-y-2">
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                      90% Refund
                    </span>
                    <p className="text-xs text-emerald-200">
                      <strong>Cancellations &gt; 24 hours</strong> prior to showtime. A nominal 10%
                      processing fee is retained.
                    </p>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 p-3">
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-400">
                      50% Refund
                    </span>
                    <p className="text-xs text-amber-200">
                      <strong>Cancellations between 4 to 24 hours</strong> prior to showtime. 50% of
                      the ticket value is retained.
                    </p>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-950/20 p-3">
                    <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-bold text-red-400">
                      No Refund
                    </span>
                    <p className="text-xs text-red-200">
                      <strong>Cancellations &lt; 4 hours</strong> prior to showtime or after show
                      commencement are strictly non-refundable.
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  * This university demo records refund calculations in the database. It does not
                  transfer money to a bank account.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => {
                setPolicyAgreed(true);
                setPolicyModalOpen(false);
              }}
              className="bg-primary text-slate-950 font-bold"
            >
              I Understand &amp; Agree
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
