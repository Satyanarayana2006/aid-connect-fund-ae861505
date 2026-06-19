import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, ChevronDown, ChevronUp, FlaskConical, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

const copy = (v: string, label: string) => {
  navigator.clipboard.writeText(v);
  toast.success(`${label} copied`);
};

const Row = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "fail";
}) => (
  <div className="flex items-center justify-between gap-2 py-1.5 text-xs">
    <div className="flex items-center gap-2 min-w-0">
      {tone === "success" && <CheckCircle2 className="w-3.5 h-3.5 text-hope-green shrink-0" />}
      {tone === "fail" && <XCircle className="w-3.5 h-3.5 text-destructive shrink-0" />}
      <span className="text-muted-foreground shrink-0">{label}:</span>
      <code className="font-mono truncate">{value}</code>
    </div>
    <Button
      type="button"
      size="icon"
      variant="ghost"
      className="h-6 w-6 shrink-0"
      onClick={() => copy(value, label)}
    >
      <Copy className="w-3 h-3" />
    </Button>
  </div>
);

export const RazorpayTestPanel = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-dashed border-amber-400/60 bg-amber-50/60 dark:bg-amber-950/20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium"
      >
        <span className="flex items-center gap-2">
          <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
          Test Mode — tap to view test credentials
          <Badge variant="outline" className="text-[10px] h-4 border-amber-500 text-amber-700">
            TEST
          </Badge>
        </span>
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-3 border-t border-amber-400/40 pt-2">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
              UPI (recommended)
            </p>
            <Row label="UPI ID — Success" value="success@razorpay" tone="success" />
            <Row label="UPI ID — Failure" value="failure@razorpay" tone="fail" />
            <p className="text-[11px] text-muted-foreground mt-1">
              Choose <strong>UPI</strong> in checkout → paste the ID → submit. Razorpay
              will trigger a real success/failure callback.
            </p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
              Card (any future expiry, any CVV)
            </p>
            <Row label="Card — Success" value="4111 1111 1111 1111" tone="success" />
            <Row label="Card — Failure" value="5104 0600 0000 0008" tone="fail" />
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
              Net Banking
            </p>
            <p className="text-[11px] text-muted-foreground">
              Pick any bank → on the simulator page choose <strong>Success</strong> or{" "}
              <strong>Failure</strong>.
            </p>
          </div>

          <div className="rounded-md bg-background/60 border p-2 text-[11px] leading-relaxed">
            <p className="font-semibold mb-1">End-to-end tester flow</p>
            <ol className="list-decimal pl-4 space-y-0.5 text-muted-foreground">
              <li>Click <strong>Donate</strong> below — opens Razorpay checkout.</li>
              <li>Pick UPI / Card / Net Banking and use a credential above.</li>
              <li>You'll be redirected to <code>/payment/:id</code>.</li>
              <li>
                Status should read <span className="text-hope-green font-medium">succeeded</span> or{" "}
                <span className="text-destructive font-medium">failed</span>. Closing the
                modal marks it failed.
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};
